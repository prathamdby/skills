---
name: fix-pr
description: >
  Fix. Change code for review comments or failing checks on a pull request.
---

# Fix PR

Investigate pull request feedback and failing CI checks, verify justified fixes in code, and reply with evidence.

## Defaults and sibling skills

Default to the current branch's open pull request with pushing and replies enabled. Respect user overrides such as a specific PR number or URL, keeping changes local without pushing, or skipping replies.

Read `../gh/SKILL.md` before any GitHub inspection or reply, and read `../commit/SKILL.md` before committing fixes.

## Workflow

1. **Sync cleanly.** Confirm the pull request is open and the working tree is clean. Fetch, check out the pull request head branch, and fast-forward to the remote head commit. Never force reset, force push, or silently resolve merge conflicts.
2. **Gather feedback and CI.** Run `gh`'s `pr-threads.ts --json --open --complete` and `ci-failures.ts` pinned to the head commit SHA. Require `moreReviews`, `moreComments`, `moreConvo`, and `moreThreadComments` to all be false before editing or replying. If any flag stays true or a page fails, finish collection or stop instead of acting on partial feedback. Always check paginated REST pull request comments at `repos/<owner>/<repo>/pulls/<N>/comments` on every run so no review threads are missed, and check required checks and annotations for the head commit. Note pending checks without assuming they will pass.
3. **Verify before editing.** Trace every review comment and CI failure in the source code and reproduce issues where practical. Decide for each item whether to fix it, reject it with evidence, ask for clarification, or note that it is already fixed. Apply only justified fixes and run the narrowest tests that prove they work.
4. **Commit and push.** If you changed code, commit the unstaged fixes through `../commit/SKILL.md` with unstaged scope and a diff-grounded message rather than review narration. Push normally when push is enabled and confirm the remote head updated. If push is disabled, leave fixes local and do not claim they are pushed.
5. **Reply and summarize.** When replies are enabled, post concise replies through `gh`'s `pr-reply.ts` in the matching inline review thread, or on the main conversation for non-inline items and when `pr-reply.ts` instructs a fallback. Write plain, direct replies stating the concrete change, pushed commit SHA, file path, or test evidence with no filler, praise, or apologies. Keep Semgrep dismissal prefixes `/fp`, `/ar`, and `/other` only on dismissed Semgrep findings, never on fixed ones.

## Boundaries

Do not resolve review threads unless the user explicitly asks. Report every finding, decision, commit and push status, and reply outcome clearly.
