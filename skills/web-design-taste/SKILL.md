---
name: web-design-taste
description: >-
  Use this when designing, building, restyling, or reviewing a website, landing
  page, website mockup, or app UI, so it looks made for this specific business
  instead of generic AI output.
---

# Web Design Taste

Make the page look chosen for this business, its trade, and its customers. Rules below are defaults: a brief, brand guide, or existing design system that pins a look wins, and within it you add no extra decoration.

## 1. Direction before pixels

1. Write one line: who opens this, where (truck, phone in a driveway, office desk, evening at home), and what they should do next.
2. Pick the mode. **Persuade** (sites, landing pages, mockups): let one subject or typographic idea dominate and commit to a point of view. **Operate** (apps, dashboards, dispatch boards): precision and restraint; familiar patterns are a feature.
3. Find the anchor: the real thing this business has. Its truck, crew, job site, finished work, product, storefront, tools, or the screen the owner uses. Build the first viewport around that picture or object, not around a headline floating over a gradient.
4. Choose type, color, and density from the subject's world and the use scene. If the same look would suit any other business, choose again. Test: could a stranger guess the aesthetic from the category alone? If yes, rework it.
5. Pick light or dark from the use scene (who, where, what light), never from the category.

## 2. Anti-slop tells to remove

Two costumes show up by default. Neither is a decision unless someone made it:
- **Tech default:** Inter for everything, purple-to-blue gradients, glows, glass blur, a rounded-square icon tile above every heading.
- **"Tasteful AI" default:** cream page, thin or high-contrast editorial serif, an italic accent word, terracotta accent, uppercase mono labels, hairlines.

Also remove unless the brief earns it:
- Eyebrow or kicker labels above headings, and section numbers (01 / 02 / 03).
- Grids of same-size icon + heading + text cards used as page structure; rows of three identical cards; cards nested inside cards. Separate with space or a rule first. A card is for one object a person can open or act on.
- The hero-metric block (big number, small label, supporting stats) and rows of big figures with no source.
- Gradient text, side-stripe borders on rounded boxes, hard offset shadows outside a neobrutalist brief, decorative sparklines or progress rings.
- Emoji or unicode glyphs as icons; rainbow icon tiles (one color, one set, one stroke width).
- Stripe, dot, or grid backgrounds that do not come from the subject's world.
- Sketch-style SVG scenes or filler illustration. Real photo, real work, or nothing.
- The same small fade-up on every section, the same centered heading and paragraph opening every section, "Learn more" on every card.
- Reflex fonts with no reason: Inter as display, Space Grotesk, DM Sans, Plus Jakarta Sans, Outfit, Playfair Display, Fraunces, Instrument Sans.

## 3. Layout and hierarchy

- The first viewport states the offer, who it is for or where (service area), and the next step (call, quote, book) within about three seconds.
- Squint test: blurred, the primary element, secondary element, and main groups should still read in order.
- Group by proximity before adding containers. Keep groups tight inside and give generous space between them. Put more space above a heading than below.
- Use one spacing scale (4 px base). No one-off values.
- Vary section form down the page: full-width image, split, list, grid, reading column. Do not run three splits or three card rows in a row. A background color change alone is not a layout change.
- Recompose for phones instead of shrinking. Check 390 px and 1440 px, long names, and missing images.
- On small-business sites keep the phone number and primary action visible, ideally tap-to-call on mobile.

## 4. Typography

- One or two families. Make roles differ clearly by size, weight, and tone together, not size alone. Adjacent sizes that are too close do different jobs badly.
- Body text 16 px or larger, line length about 45 to 75 characters.
- Display type: change scale hard between a hero line and body text; keep display under about 6 rem; tracking no tighter than -0.04em (-0.02 to -0.03em usually reads better).
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- `font-variant-numeric: tabular-nums` on prices, stats, tables, timers, and any number that updates.
- `-webkit-font-smoothing: antialiased` on the body for crisper text.
- Use real typographic characters: ellipsis, curly quotes, and non-breaking spaces in "10 MB" or a brand name.

## 5. Color and surfaces

- Build roles, not swatches: canvas, surfaces, primary and secondary text, action, focus, borders, status. Use OKLCH for new palettes.
- One accent, reserved for the primary action. Let a strong color own a whole region rather than scattering small accents.
- Take hues from the subject's materials, vehicles, uniforms, or light, or from the client's real brand colors.
- Contrast: body and placeholder text at least 4.5:1, large text and controls at least 3:1. On colored surfaces, tint secondary text from that hue or the foreground, never plain gray. Never signal status by color alone.
- Declare elevation once: a border or a shadow, not a 1 px border under a wide soft shadow. Shadows have an offset and soft blur; zero-offset colored halos are decoration.
- A soft layered shadow can replace a border and adapts to any background: `0 0 0 1px rgba(0,0,0,.06), 0 1px 2px -1px rgba(0,0,0,.06), 0 2px 4px rgba(0,0,0,.04)`.
- Give photos a 1 px inset outline at 10% opacity (`outline: 1px solid rgba(0,0,0,.1); outline-offset: -1px`; white in dark mode).

## 6. Shape, alignment, and detail

- Concentric radius: outer radius = inner radius + padding between them.
- Card radii about 12 to 16 px; pills only for small controls. Do not round everything.
- Align optically where geometry looks off: less padding on the icon side of an icon-and-text button; nudge play triangles and similar shapes.
- Use the client's real logo and real photos of their work when available. Stock photos of unrelated people read as fake.

## 7. Content honesty

- Never invent reviews, star ratings, customer counts, years in business, licenses, awards, logos, or prices. Use what the client supplied, or label sample content as sample in mockups.
- Write in the customer's words for the trade. Buttons name the action and object ("Get a free estimate", "Book a service call"), not "Submit" or "Learn more".
- No hype words: elevate, streamline, empower, unlock, seamless.
- Errors say what went wrong and what to do next.

## 8. Interaction, motion, and access

- Visible `:focus-visible` styles; never remove outlines without a replacement.
- Every interactive element gets hover, focus, active, and disabled states; apps also get loading, empty, error, and success states.
- Touch targets about 44 px. Icon-only buttons get an `aria-label`; inputs get labels; images get `alt` and explicit width and height.
- Motion: one authored moment beats scattered effects. Animate `transform` and `opacity`; use transitions for interactions so they can be interrupted. Exits are subtler than entrances. Honor `prefers-reduced-motion`. Never `transition: all`.
- Never disable zoom (`user-scalable=no`).

## 9. Five-point check before shipping or screenshotting

1. **Fit:** Could this page belong to a different business after swapping the logo and name? If yes, the direction is generic.
2. **Three seconds:** At phone width, can a stranger tell what is offered, where, and what to tap next?
3. **Tells:** Scan section 2 and remove every unearned tell found.
4. **Craft:** Check contrast, spacing rhythm, heading wraps, concentric radii, alignment, and image crops at 390 px and 1440 px.
5. **Truth:** Every claim, number, review, and photo is real or clearly labeled as sample, and the primary action works.

Then look at the render once more, at quarter size to judge grouping and at full size for type and crops, and delete one more thing that is only there because the page "looked plain".

## Reference

Distilled from Impeccable (pbakaus/impeccable), Taste Skill (Leonxlnx/taste-skill), Jakub Krehel's "Details that make interfaces feel better", and Vercel Web Interface Guidelines. For animated icons in websites, apps, or mockups, use the saved Icons in Motion reference when one is available.
