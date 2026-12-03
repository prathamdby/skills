---
name: watch-pr
description: >
  Watch an open pull request over time, waking on new CI failures or passes,
  new review comments, merge conflicts, and needed rebases, and fix
  actionable changes through fix-pr until checks settle or the PR merges.
  Use whenever the user asks to watch, monitor, or babysit a PR, keep an eye
  on CI, or wait for checks or reviews, instead of sleep loops or gh watch
  commands. Do not use for one-shot fixes (use fix-pr) or one-time status
  checks (use gh).
---

Watch one open pull request by running one tick per invocation. Each tick reads the PR, compares it with saved state, acts on what is new, and schedules the next tick. Never merge, close, reopen, rebase, force push, or resolve merge conflicts from this skill.

Default to the current branch's open PR, fixing on, and stopping once checks settle. If I give you a PR number or URL, watch that one. Say "until merged" to keep watching until merge or close, "report only" to turn fixing off, and "stop watching" to end a watch. Pass "do not push" and "do not reply" through to `fix-pr`. Stop on conflicting options or a missing value.

Before any GitHub work, verify and read `../gh/SKILL.md` and use `../gh/references/commands.md` for shared setup. If either file is missing, name the path and stop. Before fixing, verify and read `../fix-pr/SKILL.md`. If it is missing, say so and switch to report only for this watch.

Open `references/watch.md` on every tick. It holds the exact queries, the state file format, the change rules, the update and end messages, and the scheduling steps. Follow it literally so every tick decides "new" the same way.

Confirm `gh auth status`, resolve `OWNER`, `NAME`, `REPO`, and `PR`, and read your own login with `gh api user --jq .login`. If there is no open PR, say so and stop. If the PR is already merged or closed, report that and stop without saving state or scheduling.

With fixing on, confirm the current directory is a clean checkout of the PR's repository before saving anything. If it is not, stop and tell me to run from a clean checkout or say "report only". `fix-pr` needs that checkout on every later tick too.

Save the state file under `~/.pr-watch/` as the baseline. The baseline records what the PR looks like right now and reports nothing as new. If an ended state file exists for this PR, resume from its comment cutoff so old news never repeats.

Handle old news once on the first tick. With fixing on, run `fix-pr` once if the PR already has failing checks or unresolved review threads. If the required checks already pass, say so in the tick report. Only changes after the baseline count as new on later ticks.

Skip the tick silently if another tick holds the lock in the state file. Otherwise take the lock, run the cheap fingerprint query, and run the full read only when `references/watch.md` says one is due. Release the lock when the tick ends, including on errors.

Evaluate the full read against saved state with the change rules, then write the new state before acting. Never advance the comment cutoff past a page that failed or stayed capped.

When fixing is on and the update has new check failures, checks that finished with failures, or new comments, run `fix-pr` on this PR with the pass-through options. Report conflicts, needed rebases, merge queue removals, checks waiting for maintainer approval, and missing checks without fixing them, then keep watching.

If `fix-pr` stops on a blocker, cancel the schedule, keep the state file, and report the blocker. Reporting a blocker is never a successful tick. I restart the watch by invoking this skill again after fixing the blocker.

End the watch when the PR merges or closes, and when I say "stop watching". By default, also end the watch once every check in the gate has finished and nothing actionable is left. The gate is the required checks if any exist, and all checks otherwise. With "until merged", only merge, close, and the limits below end it.

End the watch after 10 comment-only updates in a row, and after 8 read failures in a row. Rate limits and network errors skip the tick without counting as failures. On any end, mark the state file ended instead of deleting it, cancel the schedule, and send the matching end message.

Schedule the next tick 2 minutes out with the host's recurring task or wake-up tool. Keep exactly one schedule per PR, store its ID in the state file, and carry the PR URL and every option into the scheduled prompt. If the host has no such tool, finish the tick report and tell me to invoke the skill again.

Never wait inside a tick. That rules out `sleep`, shell loops, `gh pr checks --watch`, `gh run watch`, and polling with background jobs. The schedule is the only way a later tick happens.

Write each tick report with the update lines from `references/watch.md`, then the `fix-pr` result, then the next tick time or the end reason and state file path. On a quiet tick, write one line saying nothing changed and when the next tick runs.

Keep reports plain, impersonal, and result-focused: describe the result rather than the investigation, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Write active voice with a named actor, one word per action, and one name per thing.

Keep sentences under 25 words (instructions under 20), place "only" and "not" next to what they change, break noun strings longer than three words, make every "it", "this", or "they" point to one clear noun, and use "you" only in an instruction to a person. Avoid filler, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs like `and/or`, review-session framing, harness footers, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`).

Paths, SHAs, quoted errors, comment snippets, and code literals are exempt from both the word-length and punctuation limits. The update and end message templates in `references/watch.md` win on conflict.
