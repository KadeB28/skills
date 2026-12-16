---
name: ui-smell-check
description: Keep screens from looking or reading AI-generated. Use when building or changing any page, component, or UI copy, or when asked whether a screen feels like AI.
---

# UI smell check

Every element must be **motivated**: it tells the person where they are, what
changed, or what to do next. If it is there because the screen "looked plain",
delete it.

## Steps

1. **Name the job.** In one sentence: who opens this screen, and what do they
   leave having done? Everything below is judged against that sentence.
2. **Build or read the screen** against the smells below.
3. **Scan the touched files.** From the project root:
   `node "${CLAUDE_SKILL_DIR}/scan.cjs"`
   With no arguments it reads the `.tsx` and `.jsx` files changed since the
   default branch. Pass files or folders to choose, or `--base <ref>` to compare
   with another branch. It needs the project's own `typescript` package. It does
   not read Vue, Svelte, HTML or CSS files, and its class checks know Tailwind
   names only: check the rest by eye. Hits are candidates, not verdicts. Done
   when every hit is fixed or has a one-line reason to stay.
4. **Read every string aloud as the person using it**, including empty, error,
   loading, and disabled states. The scan cannot judge meaning. Done when no
   string needs knowledge of how the product is built.
5. **Look at it** at phone width, and in every theme the project has. Delete one
   more thing.

## Smells

**Leaked internals.** The worst one, because people act on it. Copy describes
the person's task, never the system, and an error says what they can do.
- Bad: "Redis connection refused. Check CACHE_URL in the worker."
- Good: "We could not load your orders. Try again in a minute."
- Bad: "Export disabled until the nightly sync job completes."
- Good: "Yesterday's sales are still coming in. You can export after 6 am."
- Admin screens count too: an admin runs their team, not your servers. Terms
  they must use elsewhere (webhook, API key) may stay.

**Kicker that says nothing.** A small uppercase label above a heading stays only
when it adds a fact the title and navigation do not, such as the project a task
belongs to. "Dashboard" above a dashboard's name goes. One per page at most,
never on cards or sections.

**Copy that repeats the control.** No hint that restates its button, no subtitle
that restates its title. A button label is a verb and an object, never an
instruction ("Select items to import"). Put the reason it is disabled beside it.

**Badge for a normal state.** Badge the exception (failed, overdue, waiting on
you). Motion only while work is in flight, and it stops when the work stops.

**Cards in cards.** Separate with space or a rule first. A card is for an object
the person can open or act on. Sections of a page are not cards.

**Emoji and sparkles as icons.** Use the icon set the project already has, only
when the icon adds meaning. AI actions are named for the result ("Draft a
reply"), with no sparkle.

**Hype.** No elevate, streamline, empower, unlock, seamless, or "not just X".
Say what it does.

**A default look.** Purple gradients, glows and glass blur are one costume. Cream
paper, an editorial serif, mono labels and a terracotta accent are now another:
the "tasteful AI" look. Neither is a design decision unless this project made it.

## Respect the design system

Find the project's tokens, components and written design rules before judging,
and work inside them. If its brand is one of the looks above, keep the tokens
and add no more costume: no extra serif sizes, mono labels, numbering ("01"),
`//`, or ornamental rules. Working screens (tables, forms, queues) should read as
tools. What makes a screen belong to its product is real content, not decoration.

## Project terms

The scanner knows general engineering words only. To add a project's own
internal names, put them in `.ui-smell-terms` at its root, one per line. `*`
matches the rest of a word (`ACME_*`), and `#` starts a comment.

## Reporting a review

List findings worst first: `file:line`, the smell, and the exact replacement
text or the deletion. Say which hits you kept and why. When reviewing, do not
restyle: a change of layout or brand is the owner's call, so ask.

Adapted from birep's public domain
["LLM UI Smells" gist](https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb).
