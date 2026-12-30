#!/usr/bin/env python3
"""Script check (coherence + P.S. checks) for a ListKit daily import file. Exit 1 if any error.
Usage: python3 check-import.py import.csv [--research research.csv] [--ledger ledger.csv ...] [--maxwords 90] [--a-only] [--today YYYY-MM-DD]
       [--config check-import.json] [--brand NAME] [--brand-short NAME] [--banned REGEX] [--never-mention TERM]
       [--mention-only TERM:STATE] [--deliverable REGEX]
A ledger is any CSV with an email, domain or website column.
Config JSON keys (all optional): brand, brand_short, banned, replace_banned, never_mention, mention_only, maxwords, a_only, deliverable.
mention_only entries are {"term": "...", "states": ["ST"]} or "TERM:STATE" strings."""
import csv, re, sys, argparse, datetime, json, os

DEFAULT_BANNED = [
    r"\bdelve", r"\bintricate", r"\brealm\b", r"\btapestry", r"\btestament\b", r"\bnavigat", r"\bleverag", r"\brobust",
    r"\bseamless", r"\belevat", r"\bunlock", r"\bempower", r"game.?changer", r"\bpivotal", r"\bcrucial", r"\bvital\b",
    r"fast.paced", r"worth noting", r"end of the day", r"\bquietly", r"load.bearing", r"keep coming back", r"\bstreamlin",
    r"hope (this|you're|you are|all is)", r"finds you well", r"here's the thing", r"bottom line", r"\bultimately", r"dive in",
    r"in conclusion", r"circl(e|ing) back", r"touch base", r"just checking in", r"next level", r"cutting.edge", r"\bsynerg",
    r"online presence", r"digital footprint", r"\bsupercharge", r"\bskyrocket", r"\brevolutioni", r"\btransformative",
]
RELATIVE_DATE = re.compile(
    r"\b(last|this|past)\s+(week|month|weekend)\b|\byesterday\b|\btoday\b|\bearlier this (week|month)\b",
    re.I,
)

ap = argparse.ArgumentParser()
ap.add_argument("import_csv")
ap.add_argument("--research")
ap.add_argument("--ledger", action="append", default=[])
ap.add_argument("--maxwords", type=int, default=None)
ap.add_argument("--a-only", action="store_true", help="reject B leads")
ap.add_argument("--today", default=str(datetime.date.today()))
ap.add_argument("--deliverable", action="append", default=[], help="extra regex for this bot's deliverable nouns (Step 1 must name one)")
ap.add_argument("--config", help="JSON file with brand, banned words, and location rules")
ap.add_argument("--brand", help="full brand name; short forms are rejected when --brand-short is also set")
ap.add_argument("--brand-short", help="short brand form that must not appear without the full brand")
ap.add_argument("--banned", action="append", default=[], help="extra banned regex (repeatable)")
ap.add_argument("--never-mention", action="append", default=[], dest="never_mention", help="term that must never appear (repeatable)")
ap.add_argument("--mention-only", action="append", default=[], dest="mention_only", help="TERM:STATE; TERM may appear only on rows in STATE (repeatable)")
a = ap.parse_args()

cfg = {}
if a.config:
    with open(a.config, encoding="utf-8") as f:
        cfg = json.load(f)
elif os.path.isfile("check-import.json"):
    with open("check-import.json", encoding="utf-8") as f:
        cfg = json.load(f)

def cfg_list(key):
    v = cfg.get(key) or []
    if isinstance(v, str):
        return [v]
    return list(v)

brand = a.brand or cfg.get("brand") or ""
brand_short = a.brand_short or cfg.get("brand_short") or ""
maxwords = a.maxwords if a.maxwords is not None else int(cfg.get("maxwords") or 90)
a_only = a.a_only or bool(cfg.get("a_only"))
deliverable_extra = list(a.deliverable) + cfg_list("deliverable")
never_mention = [t for t in (list(a.never_mention) + cfg_list("never_mention")) if t and str(t).strip()]
banned = list(DEFAULT_BANNED)
if cfg.get("replace_banned"):
    banned = []
banned.extend(cfg_list("banned"))
banned.extend(a.banned)

def parse_mention_only(items):
    rules = []
    for item in items:
        if isinstance(item, dict):
            term = (item.get("term") or "").strip()
            states = item.get("states") or item.get("state") or []
            if isinstance(states, str):
                states = [states]
            states = [s.strip().upper() for s in states if str(s).strip()]
            if term and states:
                rules.append((term, set(states)))
            continue
        s = str(item).strip()
        if ":" not in s:
            continue
        term, state = s.split(":", 1)
        term, state = term.strip(), state.strip().upper()
        if term and state:
            rules.append((term, {state}))
    return rules

mention_only = parse_mention_only(list(a.mention_only) + cfg_list("mention_only"))

CUSTOM = ["email1_subject"] + [f"email{n}_{k}" for n in range(1, 6) for k in ("body", "ps")]
BASE = ["email", "first_name", "company_name", "state", "lead_grade"]
errs, warns = [], []
TAIL = re.compile(r",\s+(making|ensuring|allowing|helping|highlighting|leaving|giving|letting|meaning|showing|driving|costing|sending|pushing|keeping|putting|bringing|creating|resulting|enabling|boosting)\b", re.I)
NOTXY = re.compile(r"\b(it's|it is|this is|this isn't|that's) not( just)? [^.]{1,60}[.,;] (it's|it is|this is)\b|\bisn't (just )?about [^.]{1,60}\. it's\b", re.I)

def E(i, m): errs.append(f"row {i}: {m}")
def W(i, m): warns.append(f"row {i}: {m}")
def dom(s):
    s = (s or "").strip().lower()
    s = re.sub(r"^https?://", "", s).split("/")[0]
    s = s.split("@")[-1]
    return re.sub(r"^www\.", "", s)

with open(a.import_csv, newline="", encoding="utf-8") as f:
    rd = csv.DictReader(f); rows = list(rd); cols = rd.fieldnames or []
miss = [c for c in BASE + CUSTOM if c not in cols]
if miss:
    print("ERROR missing columns:", ", ".join(miss)); sys.exit(1)
research = {}
if a.research:
    with open(a.research, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            research[r["email"].strip().lower()] = r
led_e, led_d = set(), set()
for p in a.ledger:
    with open(p, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r.get("email"): led_e.add(r["email"].strip().lower()); led_d.add(dom(r["email"]))
            for k in ("domain", "website"):
                if r.get(k): led_d.add(dom(r[k]))
seen_e, seen_d = set(), set()
for i, r in enumerate(rows, start=2):
    em = r["email"].strip().lower()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", em): E(i, f"bad email {em!r}")
    if em in seen_e: E(i, "duplicate email in file")
    seen_e.add(em)
    d = dom(r.get("website") or em)
    if d in seen_d: E(i, f"duplicate domain in file {d}")
    seen_d.add(d)
    if em in led_e or d in led_d or dom(em) in led_d: E(i, f"already in a ledger: {em}")
    g = r["lead_grade"].strip().upper()
    if g not in ("A", "B"): E(i, f"lead_grade must be A or B (C is dropped), got {g!r}")
    if a_only and g != "A": E(i, "B lead in an A-only import")
    for c in BASE + CUSTOM:
        if not (r.get(c) or "").strip(): E(i, f"blank {c}")
    texts = {c: (r.get(c) or "") for c in CUSTOM}
    row_state = (r.get("state") or "").strip().upper()
    for c, t in texts.items():
        if "{{" in t or "}}" in t or "[" in t or "]" in t or "<" in t or ">" in t or "PATTERN ONLY" in t: E(i, f"placeholder left in {c}")
        if "\u2014" in t or "\u2013" in t: E(i, f"em or en dash in {c}")
        for term in never_mention:
            if re.search(re.escape(term), t, re.I): E(i, f"never-mention term {term!r} in {c}")
        for term, states in mention_only:
            if re.search(re.escape(term), t, re.I) and row_state not in states:
                allowed = ",".join(sorted(states))
                E(i, f"{term!r} on a row whose state is not in {allowed} in {c}")
        if RELATIVE_DATE.search(t): E(i, f"relative date in {c}; use a fixed date or no date")
        if "$" in t or re.search(r"\b\d[\d,]*\s*(dollars|usd|k a month|/mo)\b", t, re.I): E(i, f"price in {c}")
        if brand_short:
            short_re = re.compile(re.escape(brand_short), re.I)
            if short_re.search(t):
                if not brand or not re.search(re.escape(brand), t, re.I):
                    E(i, f"brand short form {brand_short!r} without the full brand name in {c}")
        if re.search(r"^\s*(thanks|best|regards|sincerely|cheers)\b[,!]?\s*$|%signature%|unsubscribe", t, re.I | re.M): E(i, f"sign-off or unsubscribe text in {c}")
        if "\n" in t or "\r" in t: E(i, f"line break in {c}")
        if c.endswith("_body") and len(t.split()) > maxwords: W(i, f"{c} is {len(t.split())} words")
        if "!" in t: W(i, f"exclamation mark in {c}")
        lt = t.lower().replace("seamless gutter", "")
        for nm in (r.get("company_name"), (research.get(em) or {}).get("top1_name"), (research.get(em) or {}).get("query_run")):
            if nm and nm.strip(): lt = lt.replace(nm.strip().lower(), "")
        for w in banned:
            if re.search(w, lt): E(i, f"AI-tell word or phrase {w!r} in {c}")
        if len(TAIL.findall(t)) > 1: E(i, f"more than one ', ...ing' tail in {c}")
        if NOTXY.search(t): W(i, f"'not X, it's Y' framing in {c}")
        if re.search(r"https?://|www\.", t, re.I): W(i, f"URL in {c}")
        if re.search(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", t): E(i, f"emoji in {c}")
    allt = " ".join(texts.values())
    if g == "B" and re.search(r"i searched|#1|ranked|\bnumber one\b|per month|searches a month", allt, re.I): E(i, "B lead makes a search or number claim")
    if a.research and g == "A":
        rs = research.get(em)
        if not rs: E(i, "A lead has no research row"); continue
        for k in ("query_run", "query_source", "data_date", "prospect_position", "top1_name"):
            if not (rs.get(k) or "").strip(): E(i, f"research row blank {k}")
        try:
            age = (datetime.date.fromisoformat(a.today) - datetime.date.fromisoformat(rs["data_date"].strip())).days
            if age > 30: E(i, f"research data is {age} days old")
        except Exception: E(i, "research data_date not YYYY-MM-DD")
        t1 = (rs.get("top1_name") or "").strip().lower()
        if t1 and t1 not in allt.lower(): E(i, f"A lead copy never names the researched #1 ({rs.get('top1_name')})")

# Coherence and clarity checks. A test email once asked the reader to see "it"
# without ever naming what the sender builds, and rendered its PS with no "P.S." label.
# P.S. convention: the ListKit shell line is the bare variable {{emailN_ps}} with NO typed prefix, so every
# emailN_ps value in the CSV must itself start with exactly "P.S. " (once). Never type "P.S." into the shell.
VAGUE = [r"\bsee it\b", r"\bshow you it\b", r"\bshow it to you\b", r"\btry it\b", r"\btest it\b", r"\bsee (the|this|my) idea\b",
    r"\bshow you (the|this|my) idea\b", r"\bsee how it works\b", r"\bsend it over\b", r"\bcheck it out\b", r"\btake a look at it\b",
    r"\bsee (this|that) in action\b", r"\bwith your own (eyes|hands|\w+s)\b(?![^.?!]*\b(page|form|portal|tool|calculator|site|mockup)s?\b)"]
PRONOUN_OBJ = re.compile(r"\b(see|try|test|picture|look at|check out)\s+(it|this|that)\b|\bshow you\s+(it|this|that)\b|\bsend (you )?(it|this|one) over\b|\bsend you (it|this|one)\b", re.I)
YOUR_THING = re.compile(r"\byour\b[^.?!]{0,40}?\b(pages?|forms?|website|site|section|calculator|portal)\b", re.I)
def _plain(t, extra):
    t = re.sub(r'"[^"]*"|\u201c[^\u201d]*\u201d', " ", t or "")
    for x in extra:
        if x and x.strip(): t = re.sub(re.escape(x.strip()), " ", t, flags=re.I)
    return YOUR_THING.sub(" ", t)
def _first(pats, t):
    hits = [m.start() for p in pats for m in [re.search(p, t, re.I)] if m]
    return min(hits) if hits else None
def check_ps(i, c, t):
    s = (t or "").strip()
    if not s: return
    if re.match(r"(p\.?\s?s\.?[:\s]*){2,}", s, re.I): E(i, f"{c} has a doubled 'P.S. P.S.' prefix (the shell adds none; the CSV adds it once)"); return
    if not s.startswith("P.S. "): E(i, f"{c} must start with exactly 'P.S. ' (the ListKit shell is the bare {{{{emailN_ps}}}} and adds no prefix, so without it the line renders as an orphan)")
    if len(re.findall(r"\bP\.\s?S\.", s, re.I)) > 1: E(i, f"{c} contains 'P.S.' more than once")
    if len(s.split()) < 4: E(i, f"{c} is an orphaned P.S. with almost no line after the prefix")
DELIV = [r"\bmock-?ups?\b", r"\bdemo (web)?sites?\b", r"\b(new|better|free|custom|modern|mobile.friendly) (web)?sites?\b", r"\bwebsites? (redesign|rebuild|build|refresh)\b",
    r"\bweb ?design\b", r"\blocal seo\b", r"\bseo\b", r"\bgoogle business profile\b", r"\blanding pages?\b", r"\bdata warehouses?\b", r"\bdashboards?\b",
    r"\bpower bi\b", r"\b(1|one).page (breakdown|plan|sketch|map|diagram)\b", r"\bbreakdown\b", r"\barchitecture (sketch|diagram|plan|map)\b", r"\baudit\b",
    r"\bintegrations?\b", r"\bdata pipelines?\b", r"\breporting\b", r"\bweb tools?\b", r"\bcustom tools?\b", r"\bportals?\b", r"\bcalculators?\b", r"\bestimators?\b",
    r"\b(online|custom|web|digital|self.?serve|quote|order|request|booking|reservation|appointment|scheduling|inventory|stock|application|payment|customer|member)\s+(?:[\w'&-]+\s+){0,4}?(pages?|forms?|portals?|calculators?|estimators?|tools?|checkouts?|lookups?|apps?)\b",
    r"\bstock checks?\b", r"\bonline quotes?\b", r"\bdigital applications?\b"] + deliverable_extra
for i, r in enumerate(rows, start=2):
    em = r["email"].strip().lower(); rs = research.get(em) or {}
    extra = [rs.get("gap_quote"), rs.get("query_run"), rs.get("top1_name"), r.get("company_name")]
    for n in range(1, 6):
        c = f"email{n}_body"
        low = _plain(r.get(c) or "", extra).lower()
        dm = _first(DELIV, low)
        if n == 1:
            for v in VAGUE:
                m = re.search(v, low)
                if m: E(i, f"vague/undefined offer reference {m.group(0)!r} in {c}: name the concrete thing the brand builds instead")
            if dm is None: E(i, f"{c} never names a concrete deliverable (what the brand builds or offers). Fails the 5-second stranger test")
            else:
                pm = PRONOUN_OBJ.search(low)
                if pm and pm.start() < dm: E(i, f"{c} says {pm.group(0)!r} before it names the deliverable")
        elif n in (2, 3, 4) and dm is None:
            vm = [re.search(v, low).group(0) for v in VAGUE if re.search(v, low)] + [m.group(0) for m in [PRONOUN_OBJ.search(low)] if m]
            if vm: W(i, f"{c} uses {vm[0]!r} but names no concrete deliverable in this step; make sure a cold reader knows what it means")
    for n in range(1, 6): check_ps(i, f"email{n}_ps", r.get(f"email{n}_ps"))
for m in errs: print("ERROR", m)
for m in warns: print("WARN ", m)
print(f"{len(rows)} rows, {len(errs)} errors, {len(warns)} warnings")
sys.exit(1 if errs else 0)
