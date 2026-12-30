# skills

Skills for AI coding assistants. They are packaged as a
[Claude Code](https://code.claude.com/docs/en/skills) plugin marketplace, and
each one is also a plain `SKILL.md` folder that ChatGPT and Grok can use.

| Skill | What it does |
| --- | --- |
| [ui-smell-check](skills/ui-smell-check/SKILL.md) | Keeps any UI, from a mockup to a finished app, from looking or reading AI-generated. Includes a scanner for UI source files that needs only Node. |
| [bot-template](skills/bot-template/SKILL.md) | Turns a request for a bot, routine, or automation into a filled template, and waits for approval before anything is created. |
| [first-principles](skills/first-principles/SKILL.md) | Analyzes a problem with you and brainstorms options from checked facts. It does not design a bot. |
| [launch-security-check](skills/launch-security-check/SKILL.md) | Audits an app's own code for the holes strangers try first, before a launch or release. Reads and reports only. |
| [youtube-hook-writer](skills/youtube-hook-writer/SKILL.md) | Writes the opening (first 30 seconds) of any YouTube video script, long-form or Short. It asks for the real story first and does not invent missing details. |
| [visit-notes](skills/visit-notes/SKILL.md) | Turns a spoken or typed debrief of a client or prospect meeting into structured notes. Logs them to Close CRM, Outlook Calendar, and Outlook Drafts when those apps are connected, and never sends the recap. |
| [running-late](skills/running-late/SKILL.md) | When the user is running late, checks the next calendar event, works out an ETA, and drafts a short heads-up. Never sends it. |
| [fix-it](skills/fix-it/SKILL.md) | Walks through a repair for a broken appliance, tool, vehicle, or piece of equipment. Reads the exact make and model, starts with a safety check, and goes one step at a time. |
| [web-design-taste](skills/web-design-taste/SKILL.md) | Makes a website, landing page, website mockup, or app UI look made for this specific business instead of generic AI output. |
| [listkit-campaign-builder](skills/listkit-campaign-builder/SKILL.md) | Builds, tests, launches, and refills one evergreen ListKit cold email campaign. Each weekday it researches sourced A leads, writes per-lead variables, checks the import file, and adds those leads after the sending window. |

## Bot templates

Finished bot templates, written with the bot-template skill. Each one is a
set of instructions you review and then set up yourself. Nothing in this
folder creates or runs a bot.

| Bot template | What it does |
| --- | --- |
| [Ghost](bots/ghost/template.md) | Finds people-search and data-broker listings of you, prepares each site's free opt-out, and submits only the batches you approve. |
| [Bot Builder](bots/bot-builder/template.md) | Turns a task you want off your plate into a template for one job, and waits for you to approve it before anything is created. |
| [Animator](bots/animator/template.md) | Turns an idea into a short multi-scene animated video with motion graphics and music, and leaves posting and uploading to you. |
| [Chief of Staff](bots/chief-of-staff/template.md) | Routes each request to the one specialist who should do it, tracks it until it is done, and updates you without a ping for every small change. |
| [Radar](bots/radar/template.md) | Reports what people really say about a question, with quotes and links, and does not post or invent a quote, a username, or a number. |
| [Copy Humanizer](bots/copy-humanizer/template.md) | Rewrites a draft so it sounds like you, shows every change, and leaves sending and posting to you. |

## Install in Claude Code

Add this repo once, then install a skill by name:

```
/plugin marketplace add KadeB28/skills
/plugin install ui-smell-check@kade-skills
/plugin install bot-template@kade-skills
/plugin install first-principles@kade-skills
/plugin install launch-security-check@kade-skills
/plugin install visit-notes@kade-skills
/plugin install running-late@kade-skills
/plugin install fix-it@kade-skills
/plugin install web-design-taste@kade-skills
/plugin install listkit-campaign-builder@kade-skills
```

Claude uses a skill when it fits the work. To run one yourself, type
`/ui-smell-check:ui-smell-check`, `/bot-template:bot-template`,
`/first-principles:first-principles`,
`/launch-security-check:launch-security-check`,
`/visit-notes:visit-notes`, `/running-late:running-late`,
`/fix-it:fix-it`, `/web-design-taste:web-design-taste`,
or `/listkit-campaign-builder:listkit-campaign-builder`.

To get the latest version, run these in a terminal and restart Claude Code:

```
claude plugin marketplace update kade-skills
claude plugin update ui-smell-check@kade-skills
claude plugin update bot-template@kade-skills
claude plugin update first-principles@kade-skills
claude plugin update launch-security-check@kade-skills
claude plugin update visit-notes@kade-skills
claude plugin update running-late@kade-skills
claude plugin update fix-it@kade-skills
claude plugin update web-design-taste@kade-skills
claude plugin update listkit-campaign-builder@kade-skills
```

## Install in ChatGPT

**Desktop app or Codex.** Ask the built-in installer:

```
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/ui-smell-check
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/bot-template
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/first-principles
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/launch-security-check
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/visit-notes
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/running-late
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/fix-it
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/web-design-taste
$skill-installer install https://github.com/KadeB28/skills/tree/main/skills/listkit-campaign-builder
```

**Web.** [Uploading skills](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)
needs a Business, Enterprise, Healthcare or Edu plan, and your workspace must
allow it. Download this repo, then go to Plugins, Skills, Add, Upload from your
computer, and choose the skill from the `skills` folder.

## Install in Grok

**Grok Build.** Download this repo and copy a skill folder, such as
`skills/ui-smell-check`, `skills/bot-template`, `skills/first-principles`,
`skills/launch-security-check`, `skills/visit-notes`, `skills/running-late`,
`skills/fix-it`, `skills/web-design-taste`, or `skills/listkit-campaign-builder`, into `~/.grok/skills/` for every project, or `.grok/skills/` inside one
project.

**Grok app and website.** You can
[create a skill from a file](https://x.ai/news/grok-skills). Start with the
skill's `SKILL.md`.

## Outside Claude Code

- These steps follow each product's own documentation. The skills have been
  tested in Claude Code only.
- The `ui-smell-check` scanner needs Node. Where Node is missing, the skill checks
  by eye instead.
- To update, replace the installed folder with the new one.

## Add a bot template

1. Create `bots/<name>/template.md`, filled in the shape of
   [skills/bot-template/template.md](skills/bot-template/template.md).
2. Add a row to the Bot templates table above.

## Add a skill

1. Create `skills/<name>/SKILL.md`, with any files it needs beside it.
2. Add an entry to `plugins` in `.claude-plugin/marketplace.json`, with `name`
   and `"source": "./skills/<name>"`.
3. Add a row to the table above.
4. Run `claude plugin validate . --strict`.

Leave `version` out of the entry. Each pushed commit then counts as an update.

## Licence

[MIT](LICENSE). Credit for adapted work is in each skill.
