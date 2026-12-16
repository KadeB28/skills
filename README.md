# skills

Skills for [Claude Code](https://code.claude.com/docs/en/skills), packaged as a
plugin marketplace so you can install only the ones you want.

| Skill | What it does |
| --- | --- |
| [ui-smell-check](skills/ui-smell-check/SKILL.md) | Keeps any UI, from a mockup to a finished app, from looking or reading AI-generated. Includes a scanner for UI source files that needs only Node. |

## Install

In Claude Code, add this repo once, then install a skill by name:

```
/plugin marketplace add KadeB28/skills
/plugin install ui-smell-check@kade-skills
```

Claude uses the skill when it fits the work. To run it yourself, type
`/ui-smell-check:ui-smell-check`.

To get the latest version, run these in a terminal and restart Claude Code:

```
claude plugin marketplace update kade-skills
claude plugin update ui-smell-check@kade-skills
```

## Add a skill

1. Create `skills/<name>/SKILL.md`, with any files it needs beside it.
2. Add an entry to `plugins` in `.claude-plugin/marketplace.json`, with `name`
   and `"source": "./skills/<name>"`.
3. Add a row to the table above.
4. Run `claude plugin validate . --strict`.

Leave `version` out of the entry. Each pushed commit then counts as an update.

## Licence

[MIT](LICENSE). Credit for adapted work is in each skill.
