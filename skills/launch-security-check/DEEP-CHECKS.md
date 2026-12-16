# Deep checks

The second pass, for apps with more to lose. Same statuses and report format as
[SKILL.md](SKILL.md).

## Separate customers

With only one company, skip 16 and still run the rest.

15. **Every door, same lock.** Streaming and chat endpoints, API tokens,
    connectors (MCP), mobile APIs, exports, and webhooks often skip the shared
    auth wrapper. List each door and compare its rules with the main app's. Two
    copies of a permission rule need a test that runs the same cases through both.
16. **Database rules as a second wall.** Row-level rules exist on every customer
    table, the app connects as a role that obeys them (not the owner), and a
    missing context returns nothing instead of everything. Raw SQL, background
    jobs, and transactions can slip past them: check each one.
17. **Side leaks.** Titles, counts, search, autocomplete, "related" links,
    notifications, and file links show only what the person may open. A hidden
    item and a missing item give the same answer.
18. **Drafts, archives, and guests.** A direct link to a draft, archived, or
    pending item is refused. Guests and outside users start with no access, and
    "public" inside the app does not include them by accident.
19. **Shared storage.** Caches, browser storage, and file paths are keyed by
    customer and person. Never keep two customers' changing data in one file.

## Accounts

20. **Admin actions that become takeovers.** Can an admin create or rotate a
    token for someone else, change their email, or disable an account that also
    belongs to another company?
21. **Invites and one-time links.** Random, stored hashed, expiring, revocable,
    and locked to the verified email. An empty email must not pass the lock.
    Joining needs the person's own acceptance.
22. **Leaving.** Removing someone ends their sessions, tokens, schedules, and
    agents. Deletion that was promised really runs: find the job and its last run.
23. **Two at once.** Send the same redeem, approve, or pay request twice
    together. The check and the write must be one step.

## Reaching out, and being reached

24. **Server-side fetching.** Any feature that opens a web address blocks private
    and internal addresses, after DNS lookup and again on every redirect.
25. **Forged requests.** Writes check the request came from your own site.
    Cross-site access is never open to everyone with cookies.
26. **Scheduled and internal endpoints.** Each checks a signature or secret, and
    refuses when that secret is not set. They are reachable from the internet
    unless proven otherwise.
27. **Limits that really limit.** Shared across servers, not per process. Know
    what happens when the limit service is down. A visitor must not be able to
    fake their address with a header.
28. **Bombs.** Cap unpacked size for zip-based files (docx, xlsx, pptx), and cap
    lengths, list sizes, and page sizes on every input.

## Money you can lose overnight

29. **AI and vendor spend.** A cap that stops calls, an alert before it, and a
    hard limit in the vendor's own dashboard. Count every AI path, not just chat.

## Keeping it safe

30. **Secrets in the wrong place.** Not in web addresses, logs, error reports, or
    error messages. Stored customer keys are encrypted. Know how to rotate each
    one: a host can be breached without you.
31. **What errors and headers say.** Users see a plain message, never a stack
    trace or SQL. Script policy, no framing, HTTPS only, and no type guessing.
32. **Dependencies.** Run the audit and read its exit code. Piping it through a
    filter hides a failure. Check that patches are deployed, not just merged. The
    audit needs a network: without one, this is not checked.
33. **Guards that stay.** Each rule above that matters has a test that fails the
    build when a new route breaks it. Customer separation is also tested on a
    real database, because mocks agree with whatever the code says.
34. **Recovery.** Backups exist for the database and for files, and someone has
    restored one.
