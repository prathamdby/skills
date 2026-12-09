---
name: t3-swarm
description: >
  Run a multi-stage T3 Code agent swarm with parallel disjoint delegates for
  breadth, one lossless strong-model synthesis pass for truth, and optional
  worktree verification spikes. Use whenever an investigation, audit, or
  research task spans several independent angles, instead of exploring
  serially or bloating the main thread with raw subagent dumps. Do not use
  to write a single plan (use autoplan), critique one fixed artifact (use
  peer-review), or map a repo (use recon).
---

Spend cheap parallel T3 Code delegates for breadth across disjoint angles, then run one strong lossless pass for truth. Keep raw worker dumps on disk outside the repository so the main thread stays clean and `git status` stays untouched.

This skill requires T3 Code orchestration MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_cancel`, and `t3_environment_read`). If T3 Code is not detected in this session (those tools are absent or unavailable), refuse and stop immediately without creating run directories, falling back to native subagents, or simulating a swarm with shell commands.

Skip the swarm completely when a few files or one direct lookup settle the question. Run Stage 1 and Stage 2 by default when multiple independent tracks exist. Add Stage 0 when walking in cold with unclear tracks (or when I ask for a pre-scout), and add Stage 3 only when Stage 2 surfaces load-bearing guesses, risky fixes, or unmeasured performance claims (or when I ask for verification spikes). Never skip Stage 2.

Before launching any delegate, call `orchestrator_capabilities` once per thread (and again only with `search` when `omittedModels` is greater than zero, after an error, or if I ask to switch providers) to inspect enabled providers where `canRunChildTask` is true, their models, and each model's declared options. Call `t3_environment_read` to inspect `machine.pressure` so wave concurrency fits local CPU and memory headroom. Open `references/orchestration.md` before delegating for exact tool parameters, option matching, pressure-based concurrency caps, wake handling, and the disjoint lens catalog.

Pick a fast, cheap enabled model with low or medium reasoning effort for Stage 0 scouts and Stage 1 workers, and pick the strongest enabled reasoning model for Stage 2 synthesis. Always pass explicit `target.options` that match the chosen model's declared values so incompatible parent options never break a child run. If a provider or model I asked for is unavailable, stop and tell me instead of switching unasked or falling back to native subagents or shell CLIs.

Create one private run directory outside both the target repository and this skill directory at `~/.t3-swarm/<run-id>/` with `umask 077` (using `stage0/`, `stage1/`, `stage2/`, and `stage3/` subdirectories as needed). Keeping artifacts under `~/.t3-swarm/<run-id>/` avoids dirtying the repo and keeps files reachable from both `shared` and `worktree` delegates on the same machine. Never put secrets, tokens, or credentials in any `task` prompt or artifact file.

When walking in cold, run Stage 0 by launching 3 to 5 fast `delegate_task` scouts (`role: "research"`, `isolation: "shared"`, `mode: "async"`) that forbid repo edits and write compact terrain notes to `~/.t3-swarm/<run-id>/stage0/scout-<slug>.md`. After all Stage 0 scouts wake back, use their terrain notes to define a concrete, non-overlapping list of Stage 1 tracks.

In Stage 1, scale worker count to real unknowns and assign each worker one strictly disjoint lens from `references/orchestration.md` (such as primary specs, correctness, adversarial search, simplification, or hot-path performance). Launch workers with `delegate_task` using `mode: "async"`, `role: "research"`, and `isolation: "shared"`, explicitly forbidding edits to the target repository. Never use `t3_thread_launch` or `create_threads` for swarm workers (those create top-level user threads), and omit `runtimeMode` unless I ask for supervised children (narrow modes pause for human approval rather than enforcing read-only access).

Batch Stage 1 into bounded waves based on `machine.pressure` from `t3_environment_read`: 4 to 6 concurrent delegates when pressure is `none`, 2 to 4 when `cpu` or `memory` pressure is `elevated`, and 1 to 2 when pressure is `severe`, unless I set an explicit cap. Instruct every worker to write its full report to `~/.t3-swarm/<run-id>/stage1/worker-<slug>.md` and return only a compact summary with concrete numbers, `file:line` citations or URLs, contradictions, and open gaps.

Follow each delegate's `next` instruction strictly. After launching a wave, end your turn so completion wakes deliver results instead of polling `task_status`, sleeping, or looping. Track pending `taskId`s across partial wakes so Stage 2 starts only after the entire Stage 1 batch settles. Never drop a whole batch because one worker failed, timed out, or stalled on a pending question or approval: record the missing lane for Stage 2, surface blocking questions to me when needed, and stop any runaway or unneeded delegate with `task_cancel` (never `t3_thread_interrupt` on a `childThreadId`).

In Stage 2, launch one dedicated strong-model `delegate_task` (`role: "review"`, `isolation: "shared"`, `mode: "async"`) and pass the full list of `~/.t3-swarm/<run-id>/stage1/worker-<slug>.md` paths plus any failed or missing-file lane notes (including `childThreadId` when a worker wrote no file). Never summarize, filter, or drop Stage 1 reports before handing them to Stage 2. Instruct the strong model to read every raw report directly from disk so contradictions stay intact, spot-check high-impact fast-worker claims against the real repository files or numbers, write the verified synthesis to `~/.t3-swarm/<run-id>/stage2/synthesis.md`, and list any concrete open hypotheses or spikes worth testing in Stage 3.

Run Stage 3 only when Stage 2 identifies load-bearing guesses, risky fixes, or performance claims that need measurement, and stop as soon as nothing real turns up. Launch Stage 3 delegates with `isolation: "worktree"` and `role: "test"` or `"implementation"` whenever a spike edits code, prototypes competing fixes, or runs mutating checks (uncommitted parent edits stay out of worktrees, while `~/.t3-swarm/<run-id>/` stays shared). Run timing benchmarks and performance profiles one delegate at a time so concurrent load never skews numbers.

Have every Stage 3 delegate write raw output to `~/.t3-swarm/<run-id>/stage3/spike-<slug>.md`. If measurements contradict the Stage 2 synthesis, launch one new strong-model `delegate_task` (never `t3_thread_send` to the prior Stage 2 thread) reading `~/.t3-swarm/<run-id>/stage2/synthesis.md` and all Stage 3 files to write `~/.t3-swarm/<run-id>/stage2/synthesis-revised.md`, then stop.

Never report unverified fast-worker claims to me. Even for a single-worker lookup or scorecard, never echo a fast worker's numbers, quotes, or comparisons without gating them through Stage 2 or verifying the raw source files yourself.

Report the final verified outcome, resolved contradictions, concrete `file:line` or URL citations, any failed or unverified lanes, and the synthesis file path in plain, direct prose describing the result rather than the investigation, superseded decisions, or who was wrong. Mention any child thread using its verbatim T3 `link`. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph, use active voice with named actors, one word per action, one name per thing, and "you" only in instructions to a person.

Keep instructions under 20 words and other sentences under 25 words. Place "only" and "not" next to what they change, break noun strings longer than three words, and make every "it", "this", and "they" point at one noun. Avoid filler, review-session framing, harness footers, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, code literals, and verbatim thread links are exempt from both the word-length and punctuation limits.
