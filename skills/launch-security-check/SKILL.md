---
name: launch-security-check
description: Audit an app's own code for the holes strangers try first. Use before a launch or a production release, after adding auth, payments, uploads, or AI features, or when asked whether an app is safe.
---

# Launch security check

Think like a signed-up **stranger**: they have a real account, they are admin of
their own workspace, and they send requests by hand. Hidden buttons, disabled
fields, and client checks do not slow them down. If the app has no signup, the
stranger has no account at all.

Read-only. Do not start the app or run its scripts unless the user agrees. Report
first; change code only when asked.

## Steps

1. **Map the app.** List every server entry point: pages that load data, API
   routes, server actions, webhooks, scheduled jobs, internal endpoints. Note the
   auth wrapper, the roles, who grants each role, and what personal data the app
   holds. Done when the list is complete, not sampled. If there is no server code,
   say so: most checks are then not applicable.
2. **Trace all 14 checks** below from the request to the database. A search
   finds candidates; only reading the handler settles one.
3. **Go deeper** with [DEEP-CHECKS.md](DEEP-CHECKS.md) when the app serves more
   than one company, takes money, uses AI, or is already live. Done when those
   checks have a status too.
4. **Try to disprove each finding.** Look for the guard you missed: a wrapper, a
   later check, and above all a database rule that changes what the code can see.
   Then make sure that guard really runs for this request. Reading the route alone
   makes findings sound worse than they are. Say what survives, and who exactly is
   exposed.
5. **Probe only what the user owns, only harmlessly, and only after they say
   yes:** plain GET requests for a few paths. Never attack, load test, or write to
   a live system. With nobody to ask, skip this and say so.
6. **Report** in the format below. Done when every check you ran has a status.

## The 14 checks

**Who are you**
1. **Admin routes.** The server checks the role on every page and endpoint, jobs
   included. A check in a shared layout or menu does not count: some frameworks
   will send the page without it, or send its data along with the redirect to
   login. Then ask *admin of what?* A workspace admin is a customer. Plan changes,
   credits, and cross-customer data need the app owner's own role.
2. **Someone else's ID.** Every read, write, and delete by id is tied to the
   caller's account in the same query or by a check before it. Include child
   records, files, exports, and background jobs.
3. **Role at signup.** Role, plan, and account id never come from the request
   body. Check invites, joining, profile edits, and whole-body updates. Can an
   admin of one account change a field shared by all of a person's accounts?
4. **Login and code guessing.** Limits on login, one-time codes, password reset,
   and invite codes, per account and per address, and shared across servers.

**Money**
5. **Price.** The server looks up the price. The request only names the item.
6. **Quantity.** Whole, positive, capped, and counted by the server if it can be.
7. **Payment confirmation.** The webhook verifies the signature on the raw body
   and fails closed with no secret. A success page never grants access. Repeat
   events are harmless. Look for any other route that sets a paid plan.
8. **Coupons.** Limits per customer are enforced where the discount is applied,
   and two requests at once cannot both win.

**Input**
9. **SQL.** Values are bound parameters. For raw SQL, trace every piece joined
   into the string, column names and sort order included.
10. **Scripts in user text.** Find every raw HTML sink and trace its input to a
    sanitizer. Include names in emails, markdown, SVG, and JSON inside script tags.
11. **Uploads.** Type checked from the file's contents, size capped, name
    generated, served so the browser will not run it, and access checked on
    download.
12. **AI instructions.** Assume any document, web page, or message can carry
    instructions. Tools run with the user's own permissions, risky actions need
    a confirmation the server enforces, and no tool can quietly send data out.

**Leaks**
13. **Keys.** None in browser code, public environment variables, the repo, or
    its history. Search in a way that lists file names only, and report the file
    and type of key, never its value.
14. **Exposed files.** `/.env`, `/.git`, source maps, backups, and debug pages
    are not served.

## Report

Lead with the answer: safe to launch (or to stay up, if it is live), or not, and
the worst thing found.

Give each check one status: **Hole** (path confirmed in code), **Weak** (guarded,
but thin), **Good** (name the guard), **Not applicable**, or **Not checked** (say
why, such as a setting in a vendor's dashboard). Never turn "not checked" into
"good". Group the good and the not applicable ones, and report a hole that
touches several checks once.

For each hole or weak spot: `file:line`, what a stranger does in one sentence,
what they get, and the smallest fix plus the test that would have caught it. Order
by damage. If it is already live, say how to tell whether anyone has used it.

The report is a map for an attacker. Give it to the user directly, and keep it
out of the repo, public issues, and commit messages until the holes are closed.

The 14 checks build on a checklist shared on social media, author unknown.
