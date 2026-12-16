---
name: bot-template
description: Designs a bot, routine, or automation by interviewing the user and filling a template. Use when someone wants a bot, routine, or automation that does something, for example "I want a bot that...", "make me a routine that...", or "automate this". Covers Grok Bot, Grok Build, ChatGPT, and Claude. Use it before anything is created, enabled, or published.
---

# Bot template

Turn "I want a bot, routine, or automation that does X" into a filled
template. Ask only what you cannot already fill. Show the finished template.
Then stop until the user approves it.

Write in plain language. Do not use an em dash.

## Files

Read `template.md` in this skill's folder before you ask anything. In Claude
Code that folder is `${CLAUDE_SKILL_DIR}`. If that variable is still a
literal name, use the folder that holds this file.

`examples/ghost.md` is a finished example, a privacy opt-out bot rewritten
from a prompt card. Read it when you need to see the shape of a filled
template. Copy it only when the user asks for that job.

## Steps

1. Read `template.md`.
2. Fill a copy from what the user already said. Apply the defaults below
   when they are safe, and mark each of those lines `(proposed)`.
3. If a required section is still empty, ask the next batch. When they
   answer, return to step 2.
4. When every required section is filled, show the whole template under the
   blank form's headings. Delete the form's `Guidance:` lines. End with one
   line: reply with changes, or approve the template.
5. Stop. Creating a bot, saving or enabling a routine, connecting an
   account, sending, paying, submitting, or publishing waits until they
   approve the finished template in a later message.

Done when the user has the full template and nothing has been created.

## How to ask

Ask in small batches, four questions at most, and fewer when one answer
unlocks the rest. Skip a question when they already answered it, or when a
default below covers it.

Put the default in the question when you do have to ask, so a yes is enough.
"Which hours should the reminder cover? I would use weekdays 9 to 5."

A request with no job ("I want a bot") needs the job before anything else.
A user who already handed you a full spec gets the filled template, plus
only the gaps you cannot close. That is often no questions at all.

Between batches, one or two lines on what you locked is enough. Save the
full template for the end.

"Make me a bot that..." starts this interview. It is not approval. Approval
is an explicit yes to the finished template.

A thin request can finish in one batch. "I want a bot that reminds me to
stand up every hour" already has the job. Propose the name, the hours
(weekdays 9 to 5), a single paused routine, and a one-line output. Ask which
hours if you are unsure, then show the template.

## Defaults you may propose

State these inside the template. Do not spend a question on them unless the
job contradicts them or a wrong guess would cause a real action.

- The bot serves the person you are talking with.
- Voice: calm, specific, and short.
- Keep the starter lines in Anti-jobs and Safety. Add limits that belong to
  this job. Drop a starter line only after the user explicitly takes that
  risk, and record that they did.
- An approval can cover one item or a batch you showed them. Silence is not
  a yes.
- The bot does not invent facts, counts, or listings. Each claimed result
  names a source the user can open, and when it was found.
- A new routine starts paused. Mark it enabled only when they said to enable
  it, to turn it on, or to create it already running. A schedule on its own
  ("every Sunday") sets when it would run. It does not turn the routine on.
  When you mark one enabled, add the reason in the template.
- For every routine, say how the user turns it on. Use a short phrase they
  can reply with, and name the real control from Platform adaptation.
- Add a connector only when a work step needs that system.
- Propose a name and a title from the job. They confirm those when they
  review the template.
- Output: the important items first, then a count of what is left.
- The first run asks only for facts later work cannot do without. It asks
  them once, stores them, and does not ask again.
- Later runs start from that stored setup and offer the main next actions.
- If they named no schedule and no event, Routines is `None.`
- If the work has no list of items over time, Tracking is `This bot does not
  track items.`
- If there is a list, propose a small status set and the columns. Do not ask
  them to design the tracker.
- Fill Platform adaptation for all four platforms. Ask which platform to act
  on only after they approve, and only when Start needs one.

## Standing instructions and the first run

Standing instructions apply on every run: voice, data handling, approval
gates, tracking, output, and the other ongoing rules. Safety and Output are
standing rules too. They have their own sections so the first run does not
absorb them.

The first run is one-time setup: the questions, the files created once, and
a short tour of the commands. Later runs must not repeat it.

Work steps are what a normal run does, such as scan, act, and track.
One-time setup stays in First run. Schedules and event triggers stay in
Routines.

Each routine records the trigger or schedule, what it does, what happens
when nothing changed, whether it starts paused or enabled, and how the user
turns it on.

## Required sections

Fill every one of these before you show the completed template. `None.` and
`This bot does not track items.` count as filled where the blank form allows
them.

Name, title, one-line job, Bot, Anti-jobs, Standing instructions, First run,
Later runs, Work steps, Routines, Safety, Output, Start, Platform adaptation.

## Start

Start is a plan until they approve. It says what you will do after approval,
and nothing more.

After they approve, do that and stop. A paused routine stays paused.
Creating the bot, when Start includes it, uses the platform they name. If
they name none, hand them the paste-ready instructions and the four platform
blocks, and wait.

## Platform adaptation

The rest of the template stays free of product names. This section is the
map. Write a short block for each platform, using the facts below. They were
checked on 16 December 2026. If a control is not where this says, say what
you could not confirm. Do not invent a screen, a toggle, or a feature.

### Grok Bot

- **Name.** The Bot's name. The label (Title on the phone) can carry the
  title from the template.
- **Description.** A Team Bot has a description under About, edited by the
  owner or a Manager. A personal Bot has no description field and no Bot
  settings page. Put the one-line job in the first message and ask the Bot
  to remember it.
- **Standing instructions.** Same first message: the job, the limits, and
  the approval gates, then ask the Bot to remember those rules. Lasting
  rules live in the Bot's memory. Keep contact details, logins, and card
  numbers out of memory. The docs put logins, cards, and contact info in
  Vault. Prefer the file named in the template for facts this bot must
  reuse, and remember the rules rather than the personal data.
- **Skills.** After a process works, ask the Bot to save it as a skill
  (when to use it, inputs, steps, how to check the result, the output, and
  what needs approval). Packaged skills come from Connect apps. A private
  skill still has to be enabled for this Bot.
- **Routines.** Ask the Bot that should own the routine. A new routine is
  active and waits for its next scheduled time. The docs do not show a way
  to create one already paused. For a paused routine, leave it uncreated
  until the user turns it on, or create it and switch it off before relying
  on it. The switch is on the Bot's details, under Routines (each row shows
  when it runs, or Paused). On the phone, the control is Active on the Bot's
  profile. Say which of those the user flips.
- **Connectors.** Connect apps, for an app the work steps name. If the app
  is not in the catalog, the Bot can connect that app's MCP server. Name
  only the apps the template needs.

### Grok Build

- **Instructions.** `AGENTS.md` in the project (root or a subdirectory), or
  a project rule in `.cursor/rules`. User rules apply across the user's
  projects. Put standing instructions, safety, and output there.
- **Skills.** A procedure that should load only when it is relevant goes in
  a `SKILL.md` folder. The Agents Window reads project skills from
  `.agents/skills/` and `.cursor/skills/`, and user skills from
  `~/.agents/skills/` and `~/.cursor/skills/`. The terminal reads project
  skills from `.grok/skills/`, and user skills from `~/.grok/skills/` and
  `~/.agents/skills/`. `~/.agents/skills/` is the directory both surfaces
  read. Grok Build also loads Claude and Codex skill folders
  (`.claude/skills/`, `~/.claude/skills/`, `.codex/skills/`, and
  `~/.codex/skills/`). This repo's install notes use the terminal paths
  `.grok/skills/` and `~/.grok/skills/`.
- **Scheduled work.** An Automation runs a cloud agent on a cron schedule or
  on an event. Documented event sources include GitHub, GitLab, Bitbucket
  Cloud, Slack, webhooks, and Linear. Create one in the Agents Window, under
  Automations on the web, or with `/automate`. A schedule can run with no
  repository when the work does not need code. The documented last step is
  Save and activate. The docs do not show a separate create-as-paused step.
  For a routine that starts paused, do not save and activate it. Leave the
  prompt in the template, and say the user turns it on by creating that
  Automation. Team admins can turn a shared automation off. Do not promise a
  personal pause switch.
- **Session loop.** `/loop` repeats a prompt while the session is open. It
  fires immediately and ends when the user stops it or the session ends. It
  is not a durable paused routine. Do not start one during the interview.

### ChatGPT

- **Instructions.** Custom GPTs had a standard retirement on 11 December
  2026. Some accounts are deferred and may still have the editor. Prefer a
  project: standing instructions go in Project settings. On an account that
  still has the GPT editor, the same text goes in the GPT's Instructions.
  Migration of a GPT copies its instructions into a skill inside a plugin.
- **Scheduled tasks.** They are available on eligible plans, from Scheduled
  in the sidebar or by asking in the chat. Pause and resume from the task.
  They do not run on a custom GPT. A task created inside a project cannot
  read files uploaded to that project, so put the rules that run needs in
  the task prompt or in a skill. Free plans can repeat a task at most once a
  day. Eligible paid plans can repeat up to once an hour. Event-triggered
  tasks for Gmail, Slack, or GitHub exist on Plus, Pro, Business,
  Enterprise, and Edu, in Work. Map a routine onto one only when its trigger
  is an event those apps support. Leave a paused routine off Scheduled until
  the user turns it on.

### Claude

- **Project instructions.** A claude.ai or Cowork project has an Instructions
  field on every session in that project. A Claude Code project has project
  instructions too. Claude Code's docs cap its project instructions at 16,000
  characters, so keep long procedures in a skill. Repository facts can live
  in `CLAUDE.md`.
- **Skill.** A procedure that should load on demand is a `SKILL.md`.
  Personal skills live at `~/.claude/skills/<name>/SKILL.md`. Project skills
  live at `.claude/skills/<name>/SKILL.md`.
- **Scheduled tasks.** Paid plans can schedule from Scheduled in the
  sidebar, or from a sentence in a Cowork or claude.ai chat ("every Monday
  at 9 AM, ..."). A task can be attached to a project. Claude Code cloud
  scheduled tasks, still labeled routines on some screens, are created at
  `claude.ai/code/routines` or with `/schedule`, with a schedule, an API
  call, or a GitHub event. As of these docs, the Claude Code cloud form is
  in research preview. `/loop` repeats a prompt in the open session only.
- **Approvals.** A task Claude creates can start in Auto when the
  organization allows it, which runs tools without asking. For work that
  submits, sends, pays, or shares personal data, tell the user to set the
  task to Manual where that control exists (the older label is Manually
  approve). Name a connector only when a work step needs it.

## Showing the template

Use the headings in `template.md`, in that order. Mark every default you
chose with `(proposed)` so the review is honest. Invite changes, then
approval. Do not append a second copy of the template in a different shape.
