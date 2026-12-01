---
name: commit
description: >
  Commit. Save the current git changes as a commit.
---

# Commit

Save the targeted git changes as a clean commit whose message comes from the diff alone.

## Scope

Default to staged changes. If the user asks to commit unstaged work, stage only the intended tracked files and leave untracked or unrelated files untouched. If the chosen scope is empty, stop and report what other changes exist without switching scopes silently.

## Commit message

Read the diff you are committing and write the message from those hunks alone. Do not pull wording from conversation history, pull request threads, branch names, or unstated motives.

- Default to Conventional Commits formatted as `type: description`, using `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`, or `perf`. Keep the subject concise, around 50 characters, imperative, lowercase after the type, and without a trailing period.
- When the user asks for a simple message, write one imperative sentence-case line without a type prefix.
- Add a brief body only when the diff contains important details the subject leaves out. Explain what changed and why the diff needs it rather than walking through the code line by line.
- Never write review narration such as "address review feedback", "per comments", or "review follow-up". Never invent ticket IDs or claims the diff does not prove.

## Hooks and trailers

- Run git hooks normally by default. Skip hooks only when the user explicitly asks and host policy permits it.
- Do not add `Co-authored-by`, `Signed-off-by`, `Made-with`, or tool marketing footers unless the user explicitly asks for them.

## Commit and verify

Pass commit messages safely so quotes, backticks, dollar signs, and newlines stay intact. After committing, inspect `git log -1 --format=%B` and `git show --stat` to verify the committed files and message match what you intended and that unrelated work stayed untouched.

If a local hook injected an unrequested trailer or tool footer into the new unpublished commit, amend it once to remove the unwanted line and verify `HEAD` again. Never amend a commit that is already on a remote, and never push from this skill. Report the commit SHA, subject, scope, and any remaining uncommitted files.
