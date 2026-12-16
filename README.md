# skills

Skills for AI coding assistants. They are packaged as a
[Claude Code](https://code.claude.com/docs/en/skills) plugin marketplace, and
each one is also a plain `SKILL.md` folder that ChatGPT and Grok can use.

| Skill | What it does |
| --- | --- |
| [ui-smell-check](skills/ui-smell-check/SKILL.md) | Keeps any UI, from a mockup to a finished app, from looking or reading AI-generated. Includes a scanner for UI source files that needs only Node. |

## Install in Claude Code

Add this repo once, then install a skill by name:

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

## Install in ChatGPT

**Desktop app or Codex.** Ask the built-in installer:

```
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/ui-smell-check
```

**Web.** [Uploading skills](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)
needs a Business, Enterprise, Healthcare or Edu plan, and your workspace must
allow it. Download this repo, then go to Plugins, Skills, Add, Upload from your
computer, and choose the skill from the `skills` folder.

## Install in Grok

**Grok Build.** Download this repo and copy `skills/ui-smell-check` into
`~/.grok/skills/` for every project, or `.grok/skills/` inside one project.

**Grok app and website.** You can
[create a skill from a file](https://x.ai/news/grok-skills). Start with the
skill's `SKILL.md`.

## Outside Claude Code

- These steps follow each product's own documentation. The skills have been
  tested in Claude Code only.
- The `ui-smell-check` scanner needs Node. Where Node is missing, the skill checks
  by eye instead.
- To update, replace the installed folder with the new one.

## Add a skill

1. Create `skills/<name>/SKILL.md`, with any files it needs beside it.
2. Add an entry to `plugins` in `.claude-plugin/marketplace.json`, with `name`
   and `"source": "./skills/<name>"`.
3. Add a row to the table above.
4. Run `claude plugin validate . --strict`.

Leave `version` out of the entry. Each pushed commit then counts as an update.

## Licence

[MIT](LICENSE). Credit for adapted work is in each skill.
