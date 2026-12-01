---
name: deslop
description: >
  Deslop. Remove slop from a diff and leave the behavior unchanged.
---

# Deslop

Remove unnecessary complexity and clutter from a git diff while keeping behavior identical.

## Scope

Default to staged changes using `git diff --cached`. When the user asks for unstaged changes, use `git diff`. When the user names a base branch, use `git diff <base>...HEAD`.

If the selected scope is empty, stop and mention where other changes exist without switching scopes on your own.

## What to clean

Read each changed file and nearby code in the same module so your cleanup matches local conventions. Remove clutter introduced in the selected diff:

- Comments or doc blocks that restate the code, dead code, commented-out blocks, or stale boilerplate.
- Redundant null checks, duplicate validation, unhelpful type assertions, or try-catch blocks that swallow errors or clash with local error handling.
- Single-use wrappers, needless indirection, one-use variables that add no clarity, or patterns foreign to surrounding files.
- Deep nesting, repeated computation, or clever one-liners that a straightforward local pattern makes easier to read.

## Guardrails

- Prefer clear, explicit code over compact code.
- Drop any cleanup you are not certain preserves exact behavior, timing, error handling, side effects, public interfaces, and validation.
- Keep a safety check unless types, verified callers, or tests prove it is redundant.
- Keep edits within the purpose of the selected diff.

## Staging and verification

- Protect unrelated staged and unstaged work. Never create commits.
- When cleaning staged changes, restage only the files you intentionally edited. If a target file has mixed staged and unstaged hunks that you cannot separate cleanly, stop and tell the user before editing it.
- Run the narrowest tests that cover executable, type, control-flow, error-handling, or API edits. Report which files you cleaned, what changed, and which tests or diff checks verified the result.
