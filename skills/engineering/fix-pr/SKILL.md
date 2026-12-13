---
name: fix-pr
description: >
  Collect all unresolved PR review feedback and failing CI checks, verify
  each claim in source code, apply and test justified fixes, commit and push
  them, and post evidence-backed replies. Use whenever the user asks to
  address PR comments, handle review feedback, fix failing CI on a PR, or get
  a pull request green. Do not use for read-only PR or CI inspection or
  replying without editing code (use gh), or for opening a PR (use make-pr).
---

Work on the current branch's open PR by default, with pushing and replies turned on. If I give you a PR number or URL, target that one instead, and respect it if I tell you to keep changes local (`do not push`) or skip replies (`do not reply`). Stop if a named override is missing its value.

Before any GitHub work, verify and read `../gh/SKILL.md` (and use `../gh/references/commands.md` for every GitHub call). Before committing fixes, verify and read `../commit/SKILL.md`. If any one of `../gh/SKILL.md`, `../gh/references/commands.md`, or `../commit/SKILL.md` is missing, report the missing path and stop instead of improvising.

Resolve the repository, PR URL, number, base branch, head branch, and remote head SHA first. Stop on a missing or closed PR, auth failure, dirty working tree, or unsafe checkout. Fetch, check out the PR head branch, and fast-forward to the remote head SHA. Never force reset, never force push, and never fix merge conflicts in this skill. If a run is interrupted, restart from syncing cleanly.

Do one complete hunt across all six surfaces before triaging or editing anything. Set `NO_COLOR=1` and use the deterministic commands in `../gh/references/commands.md` to gather all six surfaces:

1. All unresolved GraphQL `reviewThreads` (including outdated threads) through the last page, matching `totalCount` when supplied.
2. Every thread's nested comment pages through the last page, keeping root `databaseId`, thread and comment IDs, author, path, line, body, URL, and replies.
3. Mandatory paginated REST `repos/<owner>/<repo>/pulls/<N>/comments?per_page=100` on every run, rebuilding `in_reply_to_id` chains and adding any roots missing from GraphQL.
4. All nonempty non-`PENDING` review bodies through the last page.
5. All nonempty conversation comments through the last page.
6. Head-SHA check runs (`filter=latest`), commit statuses, required versus optional or blocking check classification (via effective branch rules, classic protection, and `gh pr checks --required` as needed), and every actionable annotation tied to that SHA.

Partial data never counts as complete. If any page fails, stays capped, or required check classification is unavailable, stop and tell me what is missing before editing or replying. Pending or in-progress checks wait for a later run rather than being assumed passing.

Keep distinct check and annotation claims separate so multiple annotations on one check do not collapse together. Skip empty bodies, pure acknowledgments, resolved threads with no new replies, and actionless status messages. Split claims only when they need different code paths or verdicts, keeping supporting points on the same parent. Deduplicate only identical findings (matching source root, file path, line range, rule ID, and normalized claim), preferring inline thread, then review, conversation, and check while keeping every native reply target. Clean up any temporary files this run created.

Run this hunt once per invocation, never again after edits, commits, pushes, or replies. Later feedback or CI waits for a fresh invocation (retrying one failed conversation reply is not another hunt).

Trace every finding in the surrounding source code and reproduce it where you can. Assign every finding a verdict with evidence (fix, reject, clarify, or already fixed, including skip reasons) before making any code edits. Apply only justified fixes in focused clusters, run the narrowest tests or checks covering them, and stop if a required check fails.

If you edited code, throw away earlier commit drafts and commit the unstaged changes through `../commit/SKILL.md` (it owns clean-room wording, the conversation-only test, formatting, and trailer hygiene). Skip committing on a clean tree. Recheck `git log -1 --format=%B` for review narration or unrequested trailers before pushing normally, and confirm the remote SHA matches local `HEAD` (stop on remote movement or push rejection). If pushing is off, leave the fixes local and do not claim they are pushed or post `Fixed in ...` replies.

When replies are turned on, read `references/replies.md` for exact routing, openings, fallback rules, Semgrep handling, and reply voice, then post via `../gh/SKILL.md` and skip already-satisfied targets. Never resolve review threads unless I explicitly ask and a separately authorized operation supports it.

Report every finding, verdict, action, evidence, PR URL, commit and push status, hunt surface counts, and any unreplied targets in plain, impersonal, result-focused prose: describe the result rather than the investigation, superseded decisions, or who was wrong (keeping required evidence lines), keep one kind of text per section (never mix facts, arguments, and instructions in one paragraph), and write active voice with a named actor, one word per action, and one name per thing.

Keep sentences under 25 words (instructions under 20), place "only" and "not" next to what they change, break noun strings longer than three words, make every "it", "this", or "they" point to one clear noun, and use "you" only in an instruction to a person. Avoid filler, review-session framing, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs like `and/or`, harness footers, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits.

Never call the run fully done while any finding with an authorized reply remains unsatisfied. A finding answered in its inline thread, on the main conversation via fallback, or on the main conversation if it never had an inline thread counts as satisfied. When pushing or replies are disabled, report local-only fixes or unreplied targets instead of claiming full completion.
