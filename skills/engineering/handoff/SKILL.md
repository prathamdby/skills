---
name: handoff
description: >
  Save a compact, secret-redacted handoff file for a future coding session,
  or validate and resume work from an existing handoff file. Use whenever the
  user asks to wrap up a session, save progress before clearing or switching
  threads, write a handoff note, or pick up where a prior session left off.
  Do not use to simplify or summarize the last reply in the current thread
  (use restate).
---

Save compact, verified, redacted session context for a later session, or resume work from an existing handoff. Resolve every path (including relative paths) to an absolute path.

Default create writes to `~/.handoffs/handoff-<YYYY-MM-DD-HHmmss>.md` (outside both the repo and the skill directory so handoffs survive skill updates). If I say "save to `<path>`", create it at that resolved absolute path instead. Create `~/.handoffs/` if missing for default creates, and confirm the parent directory exists and is writable before writing.

If I say "resume `<path>`", open any explicit path I give you, including legacy folders like `~/.agents/skills/handoff/handoffs/...`. Stop if create and resume are both requested, if a path value is missing, if a resume target does not exist (naming the missing path), or if required `Context` or `Open tasks` sections are malformed. Any live focus I give on resume overrides the saved focus.

Protect privacy strictly on every create and while reading referenced artifacts on resume. Redact tokens, cookies, keys, passwords, connection credentials, private or authenticated URLs, emails and PII, certificates, and all environment values using these exact placeholders: `[REDACTED: token]`, `[REDACTED: password]`, `[REDACTED: private-key]`, `[REDACTED: pii]`, `[REDACTED: url]`, and `NAME=[REDACTED]` for every environment value.

Keep variable names, command shapes, exit codes, and artifact pointers, and never weaken redaction just to make a command copyable. Never paste full diffs, plans, logs, or transcripts. Point to absolute source paths instead.

When creating a handoff, select only actionable current facts rather than an inventory: include the active plan, relevant commits and pull request, dirty files, required config, durable decisions, blockers, and any active workflow state (such as a saved `prath-mode` chain). Mark superseded plans or decisions clearly and leave out completed or stale tasks.

Keep the handoff under 12 KB, with at most 8 open tasks, 12 artifacts, and 1 to 5 bullets per section (omitting empty optional sections). Title it `# Handoff: <short title>`. Include required sections `Context` (absolute repo path, branch, task, scope or mode) and `Open tasks` (ordered unblocked work with dependencies).

Include optional sections only when relevant: `Next session focus` (only if user-supplied), `Progress` (verified results, not activity), `Decisions` (durable reasons, skipping obvious or speculative ones), `Blockers`, `Working tree`, `Suggested skills` (every listed skill must exist under the installed root, noting missing ones instead of telling the next agent to run a nonexistent leaf), and `Artifacts` (type, path or URL, and currentness).

Scan the draft twice for sensitive values, check bounds and required sections, write atomically through a sibling temporary file, and scan the final written file a third time. Report the saved path, captured scope, and the exact instruction `resume the handoff at <absolute-path>`.

When resuming a handoff, verify every referenced file path, branch and dirty working-tree layer, commit, pull request state, and suggested skill before trusting it, classifying each as current, moved, missing, or superseded. For a saved `prath-mode` chain, verify every remaining leaf exists before running its first step.

Pick the highest-priority unblocked task under any live focus, recover only that task's artifact context, and continue straight into the work until success, a real blocker, or a confirmation gate waiting on me. If no unblocked task remains, stop and tell me why with evidence instead of repeating a summary. If interrupted, revalidate artifacts touched since your last check.

Report drift and work outcomes cleanly, and never create a new handoff unless I ask.

Write both the saved handoff and your create or resume reports in plain, direct, result-focused prose describing results rather than investigation steps, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Keep sentences short and active (under 25 words, instructions under 20) with named actors, one word per action, one name per thing, "only" and "not" next to what they change, no noun strings longer than three words, clear single-noun pronouns, and "you" only in instructions to a person.

Avoid filler, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, review-session framing, harness footers, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits. Required sections, bounds, redaction placeholders, superseded marks, and the exact resume phrase win on conflict.
