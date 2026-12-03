---
name: watch-pr
description: >
  Watch a GitHub pull request until its checks, reviews, or merge state change,
  then report what changed. Use whenever the user asks to monitor, babysit, or
  wait on a PR, or to say when checks finish, reviewers respond, or a PR merges
  or closes, instead of sleeping, polling by hand, or running gh watch loops.
  Do not use for one-off PR inspection or a single reply (use gh), for fixing
  feedback or failing checks (use fix-pr), or for opening or updating a PR
  (use make-pr).
---

Watch one GitHub pull request until something changes, then report it and stop. Treat the first full read as the baseline, and never report its unchanged contents as news. This skill only reads. Never push, comment, review, approve, merge, label, resolve threads, or change the pull request.

Confirm `gh` and `jq` are installed and that `gh` is logged in before anything else:

```bash
gh --version
jq --version
gh auth status
```

If either binary is missing, or the host is not authenticated, stop and say exactly what is broken. Name the fix, such as `gh auth login` or installing `jq` with the system package manager. Never retry an auth failure.

Resolve the pull request. Use the number or URL I gave. Otherwise resolve the current branch:

```bash
gh pr view --json number,url,title,state,isDraft
```

Stop and report when `gh` says no pull request matches the branch, when several match, or when the number or URL does not resolve. Do not guess a pull request. If I name another repository, pass the full pull request URL as the target.

Pick the watch goal from my request. The default goal is `checks`, which ends when the gating checks finish. Use `merge` when I ask to wait for a review, an approval, mergeability, or the merge itself. With `merge`, passing checks go into the next report but do not end the watch.

Open [references/commands.md](references/commands.md) before the first read. It holds the exact commands for the state file, reads, normalization, diffs, polling, failure handling, and report lines. Follow it literally so every run compares the same fields and keeps the same counters.

Shell variables do not survive between tool calls. Load and save the watch state file in every call, exactly as the reference shows. Each poll is one call that sleeps and then reads. Set that call's timeout to the sleep plus at least 120 seconds, so 300 seconds for a 120-second sleep.

If your shell caps calls below that, sleep in shorter calls until the interval has passed, then read. Never drop the sleep to fit a short timeout.

Poll every 120 seconds. After 15 minutes with no change, poll every 300 seconds. Never poll faster than 60 seconds or slower than 300 seconds. This is the one case where sleeping between polls is correct. Do not swap the loop for `gh pr checks --watch`, which ignores comments, reviews, merge state, and draft changes.

Stop after 30 minutes by default, and never run past 2 hours. If I ask for a longer watch, cap it at 2 hours and say you capped it. Backoff and rate-limit waits count toward the deadline.

The first full read is the baseline. Report its starting state once, then report only differences. If the baseline shows the pull request merged or closed, report that and stop without polling.

If the baseline gate already finished with a failure, or `reviewDecision` is `CHANGES_REQUESTED`, report the starting state and hand off now. With the `checks` goal, if every gating check already passed, say the checks already passed and stop. Otherwise keep watching, even when the baseline shows a conflict.

The gate is the required set from `gh pr checks --required`. When no checks are required, the gate is every check. If I say "all checks", use every check. The reference computes the gate from each check's `bucket`.

Count `pass` and `skipping` as passed, and count `fail` and `cancel` as failed. Count `pending` as still running. A gating check in state `ACTION_REQUIRED` is a workflow waiting for a person to approve it, not a failure.

Required workflows can register late. Never stop for finished checks on a poll where a new check name appeared. Wait one more poll first.

A changed `headRefOid` means new commits. Report the new head, compare checks against an empty baseline, and restart the no-checks clock. A finished check that turns pending again is a rerun. Report either one and keep watching.

A comment is new when its kind and id are unseen, its `updated_at` is newer, or its body changed. Exclude comments by the authenticated viewer. Skip CodeRabbit's "Actions performed" and "Review triggered" acknowledgments, because the review list already covers them.

Stop and report when any of these changes happens:

- the gate finished with at least one failure
- the gate finished with every check passed, under the `checks` goal
- a gating workflow waits for approval
- `reviewDecision` changes, or a new non-empty review, inline comment, or conversation comment arrives
- `mergeable` or `mergeStateStatus` changes to a definitive value
- the pull request leaves draft, returns to draft, merges, or closes
- no check has reported 15 minutes after the watch starts or the head moves
- the deadline passes, or 8 consecutive reads fail

A definitive merge state is any value except `UNKNOWN`. Ignore `UNKNOWN` until it resolves. A merge queue removal goes into the report but does not end the watch by itself.

When a watch stops only for comments or reviews while gating checks still run, keep the watch directory and say so. If I then ask you to keep watching, resume from the saved state with the reference's resume block.

Stop for good after 10 comment-only stops in a row. Check, conflict, or head news resets that count. When the watch ends any other way, delete the watch directory.

A read fails when any `gh` call exits with an invalid code or leaves an empty or invalid file. Never normalize or diff a failed read, and keep the old baseline. Classify the error with the reference.

Retry transient failures after 60 seconds, doubling the wait up to 15 minutes. Stop after 8 failures in a row. A successful read clears the count.

On a rate limit, wait until the exhausted limit resets plus 5 seconds, or 60 seconds for a secondary limit. That pause does not count as a failure. Stop and report the exact error on a 401, a non-rate-limit 403, a 404, or a missing binary.

Report a failure or a request for changes, then hand off. If I asked you to fix things, read `../fix-pr/SKILL.md` and continue there. If I only asked you to watch, report and stop. If that file is missing, list the failing checks or feedback and tell me to install fix-pr.

Never improvise a fix. `make-pr` owns creating or updating pull requests, and `gh` owns one-off reads and single replies. Do not use either for the watch.

Use this report shape:

```
PR #212 (https://github.com/acme/app/pull/212): checks finished, changes requested.
- Checks: 4 passed, 1 failed: unit (node 22) (https://...).
- Review: changes requested by @alice (https://...).
- Merge state: conflicting with main.
- Comment: @bob on src/api.ts line 42: "This branch drops the retry." (https://...).

Watching stopped: checks failed and review needs work.
```

Take each bullet's exact wording from the reference's report lines. Put one bullet per change in this order: head, checks, review, merge state, merge queue, comments, draft, lifecycle. List at most 10 items per bullet, then say `and N more`. Add `Handing off to fix-pr.` only when I asked you to fix.

Keep snippets under 200 characters, strip HTML, and collapse whitespace. When the watch continues, end with `Still watching. Next poll in 120s. Deadline 14:32 UTC.` with the real values. At the deadline, say `No change in 30 minutes. Watch timed out.` with the real duration and give the last known state.

When the harness has notifications, mark failed checks, approval waits, conflicts, rebase needs, and merge queue removals as failed. Mark an all-green check result and a merge as completed. Mark comments, reviews, draft changes, and a close as updated.

Write the report as plain, direct, result-focused prose. Describe the result, not the investigation, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Use active voice with a named actor, one word per action, and one name per thing.

Keep sentences under 25 words and instructions under 20. Place "only" and "not" next to what they change, break noun strings longer than three words, make every "it", "this", and "they" point to one noun, and use "you" only in an instruction to a person.

Avoid filler, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, review-session framing, harness footers, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits. The report shape and report lines win on conflict.
