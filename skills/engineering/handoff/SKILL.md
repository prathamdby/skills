---
name: handoff
description: >
  Handoff. Save context for a later session, or continue work from a saved handoff.
---

# Handoff

Save compact, verified session context for a later run, or resume work from an existing handoff.

## Storage

Save new handoffs outside the skill directory at `~/.handoffs/handoff-<YYYY-MM-DD-HHmmss>.md` by default, or at a path the user specifies. On resume, open any explicit path the user provides, including older files stored in legacy folders such as `~/.agents/skills/handoff/handoffs/`.

## Creating a handoff

Write a concise, pointer-based document that lets the next session continue the work:

- Include the repository path, branch, task goal, ordered open tasks, durable decisions, blockers, and pointers to relevant files, commits, or pull requests.
- Point to paths and commit SHAs instead of pasting full diffs, logs, or transcripts. Mark superseded plans or decisions clearly.
- Redact all tokens, passwords, private keys, cookies, credentials, authenticated URLs, secret environment values, and personal data before writing. Replace sensitive values with clear redaction placeholders and never weaken redaction to keep a command copyable.
- Report the absolute saved path and what was captured.

## Resuming a handoff

- Read the handoff file and verify every referenced file path, branch, working tree status, commit, pull request, and skill before acting on it.
- Note anything that moved, changed, or is now obsolete.
- Follow any live focus the user provides, pick up the highest-priority unblocked task, and continue the work instead of stopping at a summary.
- Do not create a new handoff unless the user asks.
