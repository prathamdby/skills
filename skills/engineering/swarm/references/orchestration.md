# Swarm orchestration reference

Open this before launching delegates in `swarm` so every run maps cleanly onto your current runtime's delegation tool, chooses valid model tiers, enforces load-based wave caps, avoids polling, and assigns disjoint worker lenses.

## Contents

1. Runtime tool discovery and capability probe
2. Stage-to-runtime parameter mapping
3. Concurrency, load caps, and wake discipline
4. Disjoint lens catalog
5. Artifact layout and prompts

## 1. Runtime tool discovery and capability probe

Inspect the tools available in your current session from first principles before doing any work. Look for a native agent or subagent delegation tool (such as a subagent creator, task-agent runner, or delegate spawner) along with any companion tools for listing models, checking machine load, waiting on async children, reading child transcripts, transferring files, or cancelling running children.

If no agent or subagent delegation tool exists in this runtime, state that clearly and stop immediately without creating run directories, running a serial single-agent workaround, or simulating a swarm with shell commands.

When your runtime exposes a capability or model-catalog tool, call it once before launching your first delegate (re-querying only to search omitted models, recover from an error, or switch providers on request). Filter to models that support child delegation, pair a fast cheap model for breadth with the strongest reasoning model for truth, and pass explicit model options matching the chosen model's allowed values so incompatible parent options never fail a child run. If your runtime exposes no model picker, note that model-tier separation is unavailable and still run Stage 2 as a dedicated lossless review delegate.

## 2. Stage-to-runtime parameter mapping

Use your runtime's delegated child-agent tool for every swarm worker, synthesizer, and spike. When your runtime distinguishes delegated subagents from top-level user threads, never spawn top-level user threads for swarm lanes.

| Stage | Intent | Workspace isolation | Model tier | Notes |
| --- | --- | --- | --- | --- |
| Stage 0 pre-scout | Read-only terrain scan | Shared checkout | Fast cheap, low or medium effort | 3 to 5 scouts, forbid repo edits |
| Stage 1 deep worker | Single disjoint lens | Shared checkout | Fast cheap, low or medium effort | Writes raw report to disk, returns compact summary |
| Stage 2 synthesis | Lossless review and verification | Shared checkout | Strongest reasoning model | Reads every raw Stage 1 report directly |
| Stage 3 code spike | Mutating test or prototype | Isolated git worktree or fresh sandbox | Strong or task-appropriate model | Clean checkout from parent commit, uncommitted edits stay out |
| Stage 3 benchmark | Timing or performance profile | Shared checkout or isolated worktree | Task-appropriate model | Run one delegate at a time so concurrent load never skews numbers |
| Stage 3 revision | Contradiction resolution | Shared checkout | Strongest reasoning model | Brand-new delegate, never resume or append to prior Stage 2 |

Omit supervised or approval-pausing modes unless I explicitly ask for supervised children, because narrow approval modes pause on human confirmation rather than enforcing read-only access. Never pass secrets, tokens, or credentials in any worker prompt. Keep retry or request identifiers unique per launch when your runtime supports them.

## 3. Concurrency, load caps, and wake discipline

Size parallel waves from observed CPU or memory pressure when your runtime exposes a load probe (defaulting to 4 to 6 concurrent delegates when no load probe exists), unless I pass an explicit wave cap:

| Observed machine pressure | Max concurrent delegates | Guidance |
| --- | --- | --- |
| Normal or none | 4 to 6 | Run remaining Stage 1 lanes in sequential waves until all finish |
| Elevated | 2 to 4 | Trim speculative wildcard lanes and keep waves small |
| Severe | 1 to 2 | Warn me before scaling out, or run minimal critical lanes only |

Launch waves asynchronously whenever your runtime supports async delegation or batch waits, and follow any next-step instruction the tool returns. End your turn or block on the runtime's native wait primitive rather than polling status tools, sleeping, or spinning up shell watch loops.

When completion wakes arrive one or several at a time, record each settled delegate handle, its status, and its artifact path. Launch the next wave only as slots open, and start Stage 2 only after every Stage 1 delegate has settled. If a delegate stalls on a pending question or approval, decide whether to surface it to me or cancel that lane with your runtime's cancel or stop tool. Never drop a whole batch because one lane failed, timed out, or was cancelled.

## 4. Disjoint lens catalog

Pick only the lenses that match real unknowns in the request so workers never repeat each other:

- **Prior art and postmortems:** existing implementations, repo history, reverts, issues, and known failure patterns.
- **Primary source and specs:** governing standards, contracts, docs, lockfiles, and upstream source code.
- **Correctness and edge cases:** invariants, race conditions, null and empty states, partial failure, retries, and rollback.
- **Simplify and delete half:** redundant layers, dead paths, over-abstraction, and smaller designs that keep required behavior.
- **API and boundaries:** public signatures, schema changes, compatibility, serialization, and cross-process contracts.
- **Adversarial and negative search:** counterexamples, missing callers, silent fallbacks, security boundaries, and ways the claim breaks.
- **Live data and economics:** call volume, token or compute cost, storage growth, rate limits, and operational overhead.
- **Physical floor:** hard latency, memory, disk, network, or protocol bounds beneath the abstraction.
- **Hot-path performance and UX torture:** worst-case inputs, contention, startup cold path, and hostile user flows.
- **Wildcards (1 or 2):** domain-specific blind spots surfaced by Stage 0 or unusual constraints in the request.

## 5. Artifact layout and prompts

Create the run directory before launching Stage 0 or Stage 1:

```bash
umask 077
RUN_ID="$(date -u +%Y%m%dT%H%M%SZ)-$$"
SWARM_DIR="$HOME/.swarm/$RUN_ID"
mkdir -p "$SWARM_DIR/stage0" "$SWARM_DIR/stage1" "$SWARM_DIR/stage2" "$SWARM_DIR/stage3"
```

Every Stage 1 worker prompt must include the exact target repo path, its single disjoint lens, an explicit no-edit rule for the repo, its exact output file (`~/.swarm/<run-id>/stage1/worker-<slug>.md`), and a requirement to return only a compact summary (artifact path, key numbers, `file:line` citations or URLs, contradictions, and open gaps).

If delegates run on isolated machines without a shared filesystem, collect each stage's raw output files verbatim into the parent's `~/.swarm/<run-id>/` before advancing, and transfer or stage the required inputs onto the consuming delegate's machine at the exact paths named in its prompt before it starts (`~/.swarm/<run-id>/stage1/*.md` for Stage 2, and `~/.swarm/<run-id>/stage2/synthesis.md` plus `~/.swarm/<run-id>/stage3/*.md` for a Stage 3 revision). If an isolated-machine runtime exposes no file transfer or attachment mechanism to move raw files across machines, stop and tell me rather than summarizing outputs in the parent thread. If a settled worker failed to write its report file, record the missing lane and its delegate handle or ID instead of reading raw dumps into the parent thread.

The Stage 2 prompt must list every Stage 1 artifact path verbatim (plus any failed, cancelled, or missing-file lane with its delegate handle or ID), instruct the strong model to read every raw file from disk (and inspect any listed missing-file delegate transcript when the runtime provides a read tool) with zero pre-filtering, spot-check high-impact claims against real files or measurements, write `~/.swarm/<run-id>/stage2/synthesis.md`, and emit a concise list of concrete Stage 3 spikes if load-bearing uncertainty remains.
