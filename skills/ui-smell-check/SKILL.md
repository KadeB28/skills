---
name: ui-smell-check
description: Keep any UI from looking or reading AI-generated. Covers web, mobile and desktop apps, sites, mockups, prototypes and screenshots. Use when designing, building or changing a screen, component, mockup or UI copy, or when asked whether a design feels like AI.
---

# UI smell check

Every element must be **motivated**: it tells the person where they are, what
changed, or what to do next. If it is there because the screen "looked plain",
delete it. In a game, a story or a brand page, atmosphere can be the job: keep it
until it hides a rule or an action.

## Steps

1. **Name the job.** In one sentence: who opens this screen, and what do they
   leave having done? Everything below is judged against that sentence. If
   nothing says who it is for, state your best guess and go on.
2. **Build or read the screen** against the smells below.
3. **List the candidates.** Use the branch that fits what you have.
   - **Source files** (a web, mobile or desktop app, or an HTML mockup): run
     `node "${CLAUDE_SKILL_DIR}/scan.cjs" <files or folders>`. The script sits
     beside this file: if that path still shows a variable name, put this file's
     own folder there. With no paths it reads the UI files changed since the
     repository's default branch; `--base <ref>` compares with another. It reads
     text patterns, so it misses things, and hits are candidates, not verdicts.
     On-screen text often lives elsewhere too: name the script and translation
     files that fill the screen, since folder scans leave them out.
   - **A picture or a canvas** (screenshot, Figma, slide, whiteboard), or no way
     to run the script: list every visible string, label, badge, icon, card and
     effect yourself.

   Done when every candidate is fixed, reported, or has a one-line reason to stay.
4. **Read every string aloud as the person using it**, including empty, error,
   loading, and disabled states. In a mockup, name the states it leaves out. Done
   when no string needs knowledge of how the product is built.
5. **Look at it** rendered, at the smallest size it must work at (a phone,
   if nobody says) and in every theme it has. Find one more thing to delete. Say
   which sizes, themes, states and motion you could not see.

## Smells

**Leaked internals.** Usually the worst one, because people act on it. Copy
describes the person's task, never the system or the brief it was designed from,
and an error says what they can do. If you do not know what they can do, ask.
- Bad: "Redis connection refused. Check CACHE_URL in the worker."
- Good: "We could not load your orders. Try again in a minute."
- Bad: "Export disabled until the nightly sync job completes."
- Good: "Yesterday's sales are still coming in. You can export after 6 am."
- Admin screens count too: an admin runs their team, not your servers. Words the
  audience uses in its own work may stay, such as "webhook" in a developer tool.

**Kicker that says nothing.** A small uppercase label above a heading stays only
when it adds a fact the title and navigation do not, such as the project a task
belongs to. "Dashboard" above a dashboard's name goes. One per page at most,
never on cards or sections.

**Copy that repeats the control.** No hint that restates its button, no subtitle
that restates its title. A button label is a verb and an object, never an
instruction ("Select items to import"). Put the reason it is disabled beside it.

**Badge for a normal state.** Badge the exception (failed, overdue, waiting on
you). Motion only while work is in flight, and it stops when the work stops.

**Invented proof.** No made-up metrics, testimonials, logos or live activity. In
a mockup, use believable sample content from the product's own world.

**Cards in cards.** Separate with space or a rule first. A card is for an object
the person can open or act on. Sections of a page are not cards.

**Emoji and sparkles as icons.** Use one icon set, the project's own if it has
one, only when the icon adds meaning. If an icon is the only label, use a word
unless everyone already knows it. AI actions are named for the result ("Draft
a reply"), with no sparkle.

**Hype.** No elevate, streamline, empower, unlock, seamless, or "not just X".
Say what it does.

**A default look.** Purple gradients, glows and glass blur are one costume. Cream
paper, an editorial serif, mono labels and a terracotta accent are now another:
the "tasteful AI" look. Neither is a design decision unless someone made it.

## Whose design it is

**It has a design system** (tokens, components, brand rules, or screens that
already agree with each other): find it before judging and work inside it. If its
brand is one of the looks above, keep the tokens and add no more costume: no
extra serif sizes, mono labels, numbering ("01"), `//`, or ornamental rules.

**You are designing it and it has none yet:** take type, color and density
from the subject, the person and where they use it, and say why in one line. If
the same look would suit any other product, choose again.

**You cannot tell:** name the look and ask whether it was chosen.

In every case, working screens (tables, forms, queues) read as tools. What makes a
screen belong to its product is real content, not decoration.

## Project terms

The scanner knows general engineering words only. To add a project's own
internal names, put them in `.ui-smell-terms` in the folder you run it from, one
per line. `*` matches the rest of a word (`ACME_*`), and `#` starts a comment.

## Reporting a review

Open with the job sentence. If the screen cannot do that job, say so first. Then
list findings, worst first by what they cost the person: where it is
(`file:line`, or the place on the screen), the smell, and the exact replacement
text or the deletion. Close with the candidates you kept and why, the states that
are missing, and what you could not check.

Report, do not restyle. Changes to layout, cards or brand are the owner's call,
so put those as questions.

Adapted from birep's public domain
["LLM UI Smells" gist](https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb).
