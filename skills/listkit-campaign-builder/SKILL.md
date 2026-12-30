---
name: listkit-campaign-builder
description: >-
  Use this when asked to pull a ListKit lead list, research leads and write
  custom AI messaging for them, build, test or launch a cold email campaign in
  ListKit (next.listkit.io), refill or edit a live campaign, or check campaign
  reply status. The one playbook for every bot that runs cold email.
---
# ListKit campaign builder (evergreen campaign, custom AI messaging)

One playbook for any offer. The bot's own instructions supply the offer, audience, free CTA, brand name, banned words, location rules, daily target, sending window, trackers to dedupe against, launch permission, and who handles replies. This skill supplies the method and the checks.

The model: ONE evergreen campaign whose every step is only variables. Each weekday the bot researches new leads, writes every custom variable per lead, builds that day's import CSV, and adds it to the same campaign. Copy changes happen in the daily file, not in the campaign.

ListKit has no connector. Work happens in the signed-in browser at https://next.listkit.io, one browser session at a time. Logins are the user's; never ask for passwords in chat.

## Inputs the bot's instructions must supply
Ask for any blank that is still missing before the first import. Do not invent a brand, offer, place rule, or sending window.
- **Offer:** what the business sells, in one plain sentence, plus the concrete deliverable name used in Step 1.
- **Audience:** industry, company size, titles, countries.
- **Free CTA:** the one free thing offered in every email.
- **Brand name:** the full name that must appear when the brand is named, plus any short form that is not allowed.
- **Banned words:** extra words or phrases this brand never uses, on top of the script defaults.
- **Location rules:** places or details the owner never wants mentioned, and places that may be mentioned only for matching recipients (for example a city name only on rows in that city or state).
- **Daily target:** default 25 new contacts a day.
- **Sending window:** weekdays and hours in a named time zone. Default: Mon-Fri 8:00 AM to 5:00 PM in the prospects' time zone.
- **A/B policy:** default A leads only.
- **Dedupe lists:** ledger files, other lanes, and the CRM the owner uses.
- **Test-send recipient, reply handling, launch permission, research cutoff, and holiday skip policy.**

Pass brand, banned words, and location rules into `check-import.py` with CLI flags or a small JSON config (see Part 2, step 7).

## Hard rules
- Cold email goes only through ListKit inboxes. Never send or draft cold email from a personal Outlook or Gmail account, or from any address that is not a Ready ListKit inbox.
- At least 5 touchpoints (Step 1 plus 4 threaded follow-ups). Keep 5-step sequences.
- Every personalized claim is real, comes from research on that lead, and has its source and date saved. Never invent rankings, competitors, reviews, numbers, quotes or case studies. No real data means the lead is dropped, unless the bot's instructions allow generic B leads (default: A leads only).
- Same-industry proof or no proof at all: never write generic lines like "we've helped companies like yours." Put a real same-industry result in the P.S. or leave proof out completely (fine when leading with a free "show you" offer).
- No exact price in any email. Price only comes up in replies.
- Every custom value passes the voice checklist in Part 2, step 6. No em or en dashes. Write the brand name in full when it is named. Never mention places or details the owner marked as never-mention. Follow any mention-only location rules the owner supplied.
- Search claims use a fixed date or no date. Never write relative phrases such as "last week", "this week", "yesterday", or "today" in a search or ranking claim.
- Usage: text before screenshots (connectors, CSV exports, text page reads). When a keyword tool lacks data, open the browser and run the Google search directly, reading the results as text. Screenshot only to confirm a UI state text can't show, or when asked. Stop after the same error twice and report it.
- Launch, and the daily import, only as far as the bot's own instructions allow.
- **After-hours import routine rule (mandatory):** Never bundle daytime research and after-hours ListKit import into a single daytime routine. Because ListKit requires pausing an active campaign to import new leads and you must never pause during the sending window, a daytime routine finishes research while the window is open and nothing ever wakes up after the window closes to import the staged CSV. Never rely on a run sleeping or waiting from the afternoon into the evening. Every evergreen ListKit bot MUST be set up from day one with either: (1) two separate weekday routines (one daytime research/staging routine + one dedicated after-hours import routine scheduled about 30 minutes after the sending window closes, staggered at least 20 to 30 minutes from other ListKit bots so browser runs do not collide), OR (2) one single after-hours routine scheduled about 30 minutes after the sending window closes (staggered from other ListKit bots) that runs research, validation, pause, import, and resume in one run.

## Coherence and First-Launch Gate (mandatory)
Added after a test email asked the reader to see "it" without ever naming what the sender builds, and its PS rendered with no "P.S." label. These three rules sit on top of the script check and never get skipped.
1. **Name the deliverable before any pronoun or CTA.** Every Step 1, and every follow-up that refers to what the brand builds, names the concrete thing the brand builds or offers (for example "custom online inventory page", "new website and local SEO", "12-week data warehouse build") before it says "it", "this", "a working version" or asks the CTA. Never "see it", "try it", "test it", "see the idea", "see how it works", "send it over" or "with your own <things>" in Step 1.
2. **5-second stranger test (before every import).** After the script passes with 0 errors, read at least 3 complete rendered emails (subject + greeting + body + P.S.) end to end as a cold stranger who has never heard of the brand. Every "it", "this" and "that" points to an explicit noun right before it, the offer is obvious in one read, and there is no orphaned P.S. line and no doubled "P.S. P.S.". Any miss: fix the rows, re-run the script, re-read.
3. **First-launch human review gate.** Before publishing any brand-new ListKit campaign for the first time, or after changing the core offer or template, send the owner 3 full rendered Step 1 emails (from real leads or the test send) and wait for their OK before clicking Publish. Send them through the channel the bot's own instructions name for reaching the owner. The bot's own launch permission never overrides this gate. Daily refills into an already-approved evergreen campaign stay autonomous once they pass the script and the 5-second stranger test.

## Formatting (mandatory)
Added after a real test email landed with a doubled sign-off (`Thanks,` followed by `--` and `Best,`):
1. **No sign-off in the campaign body shell.** Every Ready ListKit inbox signature already starts with `Best,` followed by the sender name, title, brand, and the opt-out line. Never put `Thanks,` or any other sign-off in the 5 step bodies.
2. **ListKit plain-text note:** ListKit has no "Send as plain text" toggle in Campaign Setup (it sends plain-text MIME through Gmail with about 68 to 70 character line wraps and a `--` divider above the inbox signature). Removing `Thanks,` from all 5 step bodies is the only ListKit-side fix needed. Leave the default ListKit wrapping and signature behavior as-is. Keep one body column per email. Do not split bodies into short line columns.
3. **Verify formatting in the real test email.** Confirm in the test-send mailbox that there is ONE sign-off only (`Best,`) and no leftover `Thanks,` or raw `{{ }}` variables.

## Working folder
`listkit/<campaign-slug>/` under the bot or project folder named in the instructions (the browser can't upload from ~/Downloads):
- setup.md: campaign id and name, inboxes, delays, test results, setup checklist
- ledger.csv: every lead ListKit actually loaded (email, domain, company, date_imported, grade). Append only after an import is confirmed, and only for addresses that loaded. Other bots dedupe against it.
- log.md: one line per day (see Part 2, step 10)
- <YYYY-MM-DD>/research.csv and import.csv: that day's files (templates: research-template.csv, import-template.csv)
- check-import.py (beside this skill): the script check. Run it, don't redo it by hand.

# PART 1. One-time setup (one evergreen campaign)

## 1. Plan
Offer, audience, the one free CTA (for example a free mockup or a dummy site to click around), what research proves the pain, the daily target, brand name, location rules, sending window, and the name "<Offer> - Evergreen". Check the bot's instructions allow it to launch.

## 2. The campaign shell
Every step is variables only. Do NOT type "Thanks," or any sign-off in the editor, because ListKit inbox signatures already start with "Best,".
- Step 1 subject: {{email1_subject}}. A short, plain subject per lead (for example the trade and city). Subject lines are lowercase-friendly and under 7 words.
- Step 1 body, then each follow-up (no subject, threaded under Step 1):

      {{first_name}},

      {{emailN_body}}

      {{emailN_ps}}

- P.S. convention: the ListKit shell line is the bare {{emailN_ps}} with nothing typed before it, so ListKit adds no prefix. Every emailN_ps value in the CSV starts with exactly "P.S. " (once), for example "P.S. Your counter opens at 7:30." Never type "P.S." into the campaign shell (that makes "P.S. P.S."). The script rejects a PS without the prefix, a doubled prefix, or a bare "P.S." with no line after it.
- N runs 1 to 5. Delays: Step 2 +3 days, Step 3 +4, Step 4 +5, Step 5 +6.
- What each custom body does: 1 the researched observation, why it costs them, the free CTA (under 90 words). 2 the proof (competitor, number) and what the free CTA would show. 3 a second real gap or a real case study from the same industry (or no proof at all; never generic "companies like yours"). 4 a different angle (cost of doing nothing, a quick tip). 5 breakup, one line, easy yes or no. One ask per email, always the free CTA, never a price.
- Each body is one paragraph by default (the CSV rule is no line breaks in cells). To use two paragraphs, test one row with a line break first and use it only if it renders.
- Built-in variables: {{first_name}}, {{company_name}} (NOT {{company}}). Custom columns become variables with the column's name. Insert them from the editor's variable list and use the exact names it shows.
- No unsubscribe line in the body. Check the inbox signatures first. They should carry an opt-out line and a postal address (US commercial email rules). If neither is in the signature or footer, report it before publishing; add a body line only if the owner says so.
- Spintax like {Hey|Hi} works but isn't needed. Unknown until tested: whether ListKit's auto-spintax rewrites custom values. Check it in the test.

## 3. Build it
- Campaigns: https://next.listkit.io/campaign > Create campaign. Creating needs a CSV, so build the first real day's import (Part 2, steps 2 to 7) and use it. Don't publish yet.
- Details: Upload CSV. Keep "import unsubscribed / blacklisted" off. Turn on "exclude leads already in another campaign". Map Email, First Name, Last Name, Company Name, and every custom column as a custom field with the same name. Confirm the lead count matches import.csv.
- Create Sequence: build the 5 steps from the shell above (no "Thanks," line), set delays.
- Campaign Setup: only inboxes showing Ready. Note each inbox's Daily Limit and Campaign Used (shared campaigns share the limit; new inboxes ramp 1, 5, 9 ... 25 a day over about 7 sending days; the account may cap near 1,000 a day). Estimate sends per day at full ramp (daily target x 5) and confirm the inboxes cover it. Time zone = the prospects' zone. Sending days and hours = the window in the bot's instructions. Company-Level Auto-Pause on, AI Lead Categorization on, both Out of Office options on (10 days).
- Inbox signature: ListKit appends each inbox's signature after the body. Because the inbox signature already starts with "Best,", the step body ends at `{{emailN_ps}}` with NO extra sign-off. Check in the preview and the test that: there is one sign-off only (no "Thanks," before "Best,"), the name, title and brand are right for the offer (inboxes may sit on another brand's lookalike domain), and any unsubscribe text isn't doubled. If the signature is wrong, stop and report which inbox. Don't edit inboxes yourself.

## 4. Test
- Preview Email on every step for at least 3 leads: two A leads, the longest values, and a B lead if the bot allows B leads. No raw {{ }}, no gaps, no broken sentences, no "Thanks," sign-off in the body, and the greeting plus body plus P.S. read cleanly into the signature.
- Test send (one time, at setup only): send to the address the bot's instructions name, as a recipient only. If the builder has a send-test option, send every step there. If not, run a throwaway 1-lead test campaign with the owner's address on the same inboxes and same shell, confirm Step 1 arrives with the signature and a sane sender name, then delete the test campaign. Record the method in setup.md.
- Deliverability check: read the recipient's mailbox with its mail connector (text, no browser) if the bot has one. Look in the Inbox first. If the test isn't there within 15 minutes, check the Junk or Spam folder. If it landed there, move it to the Inbox (Outlook: Junk Email folder, the connector's version of "Not junk"; Gmail: "Not spam") and ask the owner to click "Not junk" once on it in the mail app so the filter learns the sender. Also confirm one sign-off only (`Best,`) and no raw `{{ }}`. Record inbox or junk, the sending inbox and the time in setup.md, and report it to the owner in one line. If it never arrives, don't publish; report it. Never reply to, forward or send anything from the owner's mailbox.

## 5. Setup must-pass checklist (all yes, or don't publish)
- [ ] 5+ steps, delays set, Step 1 subject is a variable, every step is exactly the variables-only shell (no "Thanks," line)
- [ ] Every custom column mapped and filled on every row of the first import
- [ ] Signature and formatting check passed (one sign-off only, right brand, no doubled unsubscribe)
- [ ] Previews clean (A, longest, and B if allowed); one-time test send received, and inbox vs junk recorded and reported (moved out of Junk if it landed there)
- [ ] Script check passed on the first import file; every claim maps to a sourced, dated row in research.csv
- [ ] Only Ready ListKit inboxes; no personal mailbox used as a sender
- [ ] No price, no em or en dashes, voice check passed on a 10-row sample
- [ ] Deduped against the bot's trackers, the owner's CRM, the ledger and earlier campaigns
- [ ] 5-second stranger test passed on 3 full rendered emails (Coherence and First-Launch Gate, rule 2)
- [ ] Owner OK'd 3 full rendered Step 1 emails for this new campaign or changed offer (gate rule 3)
- [ ] After-hours import routine verified: either a dedicated weekday import routine scheduled about 30 minutes after the sending window closes (staggered 20 to 30 min from other ListKit bots), OR one all-in-one routine scheduled after the window closes. Never a single daytime routine that tries to both research and import.
- [ ] The bot's instructions allow it to launch on its own (else hand over now)
If a check fails, fix and re-run it. If the same check fails twice, stop and report the failing rows.

## 6. Publish
Only after gate rule 3 (the owner's OK on 3 rendered Step 1 emails). Review and Publish > publish (no start date; it sends in the next window). Reload until Active. Write the campaign id, launch time (with time zone), lead count and inboxes in setup.md and the bot's instructions or tracker. Add the first file's loaded leads to ledger.csv.

# PART 2. The daily loop (weekdays)
Research in the daytime and import after the sending window closes using TWO separate routines (daytime research/staging + dedicated after-hours import), OR run both inside ONE after-hours routine scheduled after the window closes. Never put both inside one daytime routine. Stagger after-hours import times across ListKit bots so only one uses the browser at a time.

If the bot's instructions skip a weekday (a holiday, for example), still write one log.md line that day: date, SKIPPED, and the reason. A missing line looks like a missed import.

## 1. Target
The daily target and the A/B policy come from the bot's instructions. Defaults: 25 new contacts a day, A leads only (real, sourced search proof on every lead), no B leads. If the instructions allow B leads, they set the cap and the report shows the A/B split.

Track how many clean backlog candidates remain. When fewer than about 2 days of target remain, pull a fresh ListKit order before the backlog runs out. Over-source by more than 30 to 60% when the A-lead yield is low. Automated credit-spending exports can be held for approval; the owner can give standing approval to use existing credits. Never buy credits.

## 2. Source leads
- ListKit Leads page https://next.listkit.io/leads: company filters (industry, employee range, country), people filters (title, seniority), max 1 contact per company. A saved pull is an Order under /order-history (names are lowercased); download the CSV. 1 credit per contact: check the balance and cost before confirming, never buy credits, and stop and report if credits can't cover tomorrow's target.
- Leads can also come from the bot's own prospect research. They go through the same steps.
- Over-source by 30 to 60%: dedupe, email checks and research will cut it. Keep surplus qualified leads in a backlog file for the next day.

## 3. Clean and dedupe (before any research spend)
- Keep target countries plus blank country; clean company names (strip LLC, Inc., dba) and first names (proper case, no initials).
- Dedupe by domain and email, and by company name plus city, against: ledger.csv, every tracker the bot's instructions name (other lanes, other bots' lists), the owner's CRM (search domain and company with that CRM's connector), and earlier campaigns. One lane per company. A lead that fits another lane better is handed over per the bot's instructions and dropped here. Do the local files with a script, the CRM by connector.

## 4. Verify emails
Keep only ListKit's best Business Email Quality grade. Drop blank, role-only (info@, sales@) unless the offer targets tiny owner-run shops, anything risky or invalid, and any past bounce. For emails found outside ListKit, use an address published on the business's own site or listing and run an MX check by script.

## 5. Research until the target is met
- Work in batches of 10. Save every fact to research.csv with source and date. Unsourced facts stay blank.
- SEO and website offers: pick the exact query a buyer would type ("<service> <city>"), record it as run. Prefer a keyword connector when one is available (check report cost first): keyword volume, the prospect's positions, and who ranks #1. When that tool has no data for the query or the domain, open the browser and run the Google search directly: read the results page as text (screenshot only if the text read fails), and record query_source as "google live search (browser)" with the date. Record the database or source, date, prospect position (number or "not in top 100"), #1 business and domain, volume, and one site problem from a text read. Write "I searched..." only if that exact query was checked for that lead. Data older than 30 days is re-checked. In the email copy, name the date of the search or leave the date out. Do not write "last week" or "this week".
- Other offers: the same rule with the offer's own proof (job posts, reviews, tech stack, filings).
- Grade each lead: A = a real, specific, sourced fact. B = only generic facts (trade, state), used only if the bot allows B leads, otherwise dropped. C = nothing usable or a bad fit, dropped.
- Keep researching until the target is met. The bot's instructions set the latest cutoff (default 10:00 PM in the sending time zone). If the target still isn't met by the cutoff, import what qualified and report the shortfall and why.

## 6. Write every custom variable per lead
- Per lead: email1_subject, then body and ps for each of the 5 emails. A leads: built from that lead's research row, each claim traceable to a sourced cell. B leads (only if the bot allows them): a generic but natural body that fits the same slot, no claimed search or number, with 3 to 4 rotated variants per step.
- Every cell in a used column needs a value, including every PS. ListKit has no fallback syntax and an empty variable leaves a gap. Every PS value starts with exactly "P.S. " (see the P.S. convention in Part 1 step 2).
- Step 1 names the concrete deliverable before any "it", "this" or CTA (gate rule 1).
- First day, and whenever the prompt or examples change: draft 10 first, check them line by line against research.csv and the voice checklist below, fix, then scale.
- Voice: write like the owner talking across the counter. Short sentences, contractions, plain words, one ask per email. check-import.py catches dashes, banned AI-tell words, stacked ", ...ing" tails and "not X, it's Y"; it can't hear tone, so read the Step 1 bodies and a 10-row sample aloud every day. Avoid openers like "I hope this finds you well" and "I came across your business", and lines like "just checking in" or "circling back". Honor any extra banned words in the bot's instructions.

## 7. Build the import and run the script check
- Start from import-template.csv. Required: email. Include first_name, last_name, company_name, website, city, state, lead_grade, and every custom column. UTF-8, one header row, no formulas, no line breaks in cells, straight quotes, quote any cell with a comma. Today's new leads only. Keep one body column per email.
- Run: `python3 check-import.py import.csv --research research.csv --ledger ledger.csv [--ledger other.csv] [--a-only] [--config check-import.json]` (use --a-only unless the bot allows B leads). Pass the owner's brand, banned words, and location rules with `--brand`, `--brand-short`, `--banned`, `--never-mention`, `--mention-only TERM:STATE`, or the same keys in the JSON config. It checks blank cells, leftover placeholders, dashes, banned AI-tell words, stacked ", ...ing" tails, "not X, it's Y" (warning), emoji, never-mention terms, mention-only location rules, relative dates in search claims, dollar amounts, sign-offs, word counts, duplicates, a short brand form when a full brand is configured, B leads with search claims, and that A leads match research. It also rejects vague offer references in Step 1 ("see it", "try it", "test it", "see the idea", "see how it works", "send it over", "with your own <things>"), a Step 1 that never names a concrete deliverable, a "see it / send one over" pronoun before the deliverable is named, and any PS that doesn't start with exactly "P.S. " (or doubles it). It warns when Steps 2 to 4 use one of those phrases without naming the deliverable in that step. A bot whose deliverable words aren't in the built-in list passes them with `--deliverable '<regex>'` (repeatable). Fix every error and re-run. Then run the 5-second stranger test (gate rule 2) on 3 full rendered emails. Log both results in log.md. Same error twice, stop and report.
- The import step must never rewrite staged copy. If a row is wrong, fix it in the staging files, re-run the script, and import the corrected file. Do not edit bodies during pause, upload, or resume.

## 8. Import after the window closes
Import once the target is met (or the cutoff is reached), and never before the window has closed (about 30 minutes after the close time). It may run as late as the bot's cutoff. If it would slip past the next window's opening, skip it and carry the file to tomorrow.
- The after-hours routine imports every staged file not yet in the ledger, oldest first, so a missed day gets picked up automatically.
- If a staged file is still unimported the next morning, log BLOCKED and tell the owner.
- ListKit's docs say leads can't be added to a running campaign. Pausing outside the window, then Upload CSV, Import leads, then Resume has worked.
- Campaign list: record contacts, sent, bounced, replied. Row "⋯" > Pause > confirm. Reload to confirm Paused (pause can fail silently).
- Open the campaign name > Details. Upload CSV (the staged import.csv only), map columns as in setup (same names), Save, click "Import leads".
- Do not open Create Sequence or Campaign Setup. If ANY dialog offers to restart, re-send, reset progress or re-enroll, cancel and stop. Never trigger one.
- Resume: row "⋯" > Resume. Reload until the status reads Active.
- If the import errors twice, resume the campaign unchanged so existing leads keep sending, keep the file for tomorrow, and report.

## 9. Confirm
Reload the campaign list. Confirm status Active and that contacts rose by about today's loaded count. Report staged count and loaded count separately: ListKit can drop addresses it has seen bounce before, so a full staged batch can still land short. The editor may show "0 Leads imported"; the list is the truth after a reload or two. Stats (sent, bounced, replied) must not have dropped. If the count rose by less, note how many were skipped as duplicates, invalid, or earlier bounces. If it didn't rise, report it.

## 10. Log
Append to ledger.csv only the leads ListKit actually loaded. Append one line to log.md: date, A count (and B if allowed), research finish time, staged count, imported (loaded) count, contacts before and after, status, script check result, shortfall reason. A skipped weekday still gets a line (SKIPPED plus the reason). Update the bot's tracker. No other output unless something failed.

# After launch
- Weekdays: one named routine or bot reads Sent, Bounced, Replied, Positive from the campaign list and Master Inbox as text (pages can take 20s+) and logs those reply stats in log.md the same day. Master Inbox and AI labels show reply types. Do not leave reply tracking unassigned.
- **Track contacts per interested lead:** Judge campaign health on contacts per interested lead (typical healthy range: 300 to 500), not raw reply rate (which includes OOO and unsubscribes). If a campaign sits at 2,000+ contacts per interested lead after 1,000+ sends with healthy deliverability and a clean list, swap the offer before tweaking wording.
- Bounce rate over 3% or a spike: pause outside the window, find the source list, clean it, resume. Check bounces by source order too, since leads come from different pulls.
- Log positives in the owner's CRM with the right lead source (for example Cold Email). Meetings become opportunities.
- One standard short report per day in the bot's format: staged, imported, sends, replies by type, positives, bounces, contacts per interested lead, anything stuck.

## Replies
Each bot's own instructions decide who replies. Some bots only notify the owner and draft nothing. When a bot does answer, follow the owner's reply guide, or this default:
- Interested: offer a call with 2 specific times.
- "Send me info": send a case study, then offer a time to talk.
- "How much?": pricing context (what drives the range), no exact number, offer 7 to 9 minutes on a call.
- Wrong person: CC whoever they named and repeat the same offer.
- Unsubscribe or angry: stop, no reply, mark it.

## Editing a live campaign (rare, must pause first)
Because the shell is only variables, copy edits belong in the daily CSV. Edit the sequence only for delays or inbox changes.
- Edit outside the sending window. Pause (keeps progress and stats), reload to confirm. Campaign name > Create Sequence, click into each box before typing. No Save button: click "Next: Set Up Campaign" (shows "Changes are saved"). Don't go to Review and Publish.
- Reload and reopen Create Sequence to confirm every step saved (saves sometimes keep only the last step).
- Resume, reload until Active, verify stats unchanged. If a dialog offers to restart, re-send or reset progress, cancel and stop.
- If the shell breaks, duplicate the campaign and upload only leads not yet sent, rather than patching a live one.
