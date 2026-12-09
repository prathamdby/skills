# T3 Code swarm orchestration reference

Open this before launching delegates in `t3-swarm` so every run uses exact T3 MCP parameters, valid per-model options, pressure-based wave caps, non-polling wake discipline, disjoint worker lenses, and the ACP CLI fallback.

## Contents

1. Capability and load probe
2. Delegate parameter contract
3. Concurrency and wake discipline
4. Disjoint lens catalog
5. Artifact layout and prompts
6. ACP CLI fallback

## 1. Capability and load probe

Call `orchestrator_capabilities` once per thread before the first `delegate_task`, and call `t3_environment_read` to inspect local pressure:

```text
orchestrator_capabilities({})
t3_environment_read({})
```

Filter `providers` to entries with `canRunChildTask: true`. Cross-provider delegation is available when `canRunCrossProviderChildTask: true`, letting you pair a cheap fast model on one enabled provider with a strong reasoning model on another. If a desired cheap or strong model was omitted (`omittedModels > 0`), call `orchestrator_capabilities({ search: "<query>" })` with a short model keyword instead of guessing an ID.

Match `target.options` strictly to the selected model's `options` array (`id` and allowed `values`). Always pass explicit options for every child so an inherited parent option (such as `reasoning_effort: "high"` on a fast model that only allows `"none"` or `"medium"`) cannot fail validation.

## 2. Delegate parameter contract

Use `delegate_task` for every swarm worker, synthesizer, and spike. Never use `t3_thread_launch` or `create_threads` for swarm lanes (those create top-level user threads instead of delegated children).

| Stage | `role` | `isolation` | `mode` | Notes |
| --- | --- | --- | --- | --- |
| Stage 0 pre-scout | `"research"` | `"shared"` | `"async"` | Fast cheap model, low or medium effort, no repo edits |
| Stage 1 deep worker | `"research"` | `"shared"` | `"async"` | Fast cheap model, one disjoint lens, writes raw report to disk |
| Stage 2 synthesis | `"review"` | `"shared"` | `"async"` | Strongest enabled model, reads every raw Stage 1 report directly |
| Stage 3 code spike | `"implementation"` or `"test"` | `"worktree"` | `"async"` | Clean isolated checkout from parent commit, uncommitted edits stay out |
| Stage 3 benchmark | `"test"` | `"shared"` or `"worktree"` | `"async"` | Run one delegate at a time so concurrent load never skews timing |
| Stage 3 revision | `"review"` | `"shared"` | `"async"` | Brand-new `delegate_task`, never `t3_thread_send` to prior Stage 2 |

Omit `runtimeMode` unless I explicitly ask for supervised children: narrow runtime modes pause for human approval instead of making a child read-only. Never pass secrets in `task`. Keep `clientRequestId` unique per delegated call if retrying an interrupted launch.

## 3. Concurrency and wake discipline

Size parallel waves from `t3_environment_read().machine.pressure` unless I pass an explicit wave cap:

| `machine.pressure` (`cpu` or `memory`) | Max concurrent delegates | Guidance |
| --- | --- | --- |
| `none` | 4 to 6 | Run remaining Stage 1 lanes in sequential waves until all finish |
| `elevated` | 2 to 4 | Trim speculative wildcard lanes and keep waves small |
| `severe` | 1 to 2 | Warn me before scaling out, or run minimal critical lanes only |

After launching a wave with `mode: "async"`, follow each delegate's `next` field and end your turn. Do not poll `task_status`, sleep, or spin up watcher commands while delegates run.

When completion wakes arrive one or several at a time, record each settled `taskId`, its status, and its artifact path. Launch the next wave only as slots open, and start Stage 2 only after every Stage 1 delegate has settled. If a delegate reports `hasPendingQuestion: true` or a non-null `pendingApproval`, decide whether to surface it to me or cancel that lane with `task_cancel`. Always use `task_cancel` (never `t3_thread_interrupt` on a `childThreadId`) to stop a delegate you replace or drop.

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
SWARM_DIR="$HOME/.t3-swarm/$RUN_ID"
mkdir -p "$SWARM_DIR/stage0" "$SWARM_DIR/stage1" "$SWARM_DIR/stage2" "$SWARM_DIR/stage3"
```

Every Stage 1 worker prompt must include the exact target repo path, its single disjoint lens, an explicit no-edit rule for the repo, its exact output file (`~/.t3-swarm/<run-id>/stage1/worker-<slug>.md`), and a requirement to return only a compact summary (artifact path, key numbers, `file:line` citations or URLs, contradictions, and open gaps).

If a settled worker failed to write its report file, record the missing lane and its `childThreadId` instead of calling `t3_thread_read` in the parent thread. The Stage 2 prompt must list every Stage 1 artifact path verbatim (plus any failed, cancelled, or missing-file lane with its `childThreadId`), instruct the strong model to read every raw file from disk and call `t3_thread_read` on any listed missing-file `childThreadId` with zero pre-filtering, spot-check high-impact claims against real files or measurements, write `~/.t3-swarm/<run-id>/stage2/synthesis.md`, and emit a concise list of concrete Stage 3 spikes if load-bearing uncertainty remains.

## 6. ACP CLI fallback

If T3 MCP tools are absent in the current harness and `T3_ACP_MCP_NODE` is set on POSIX, never inline `delegate_task` JSON in a shell-quoted string. Write the ASCII-escaped JSON payload to a private `0600` file and pass it via an `argv` array (`shell=False`) so task text never passes through shell parsing:

```python
import json, os, subprocess

payload_path = os.path.join(swarm_dir, "stage1", "payload.json")
payload_text = json.dumps({
    "task": task_text,
    "target": {"providerInstanceId": provider_id, "model": model_id, "options": options},
    "role": "research",
    "isolation": "shared",
    "mode": "async",
    "clientRequestId": request_id,
}, ensure_ascii=True)
fd = os.open(payload_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w", encoding="ascii") as fh:
    fh.write(payload_text)

env = {**os.environ, "ELECTRON_RUN_AS_NODE": "1"}
argv = [os.environ["T3_ACP_MCP_NODE"]]
if os.environ.get("T3_ACP_MCP_ENTRYPOINT"):
    argv.append(os.environ["T3_ACP_MCP_ENTRYPOINT"])
with open(payload_path, encoding="ascii") as fh:
    argv += ["acp-mcp-call", "delegate_task", fh.read()]
subprocess.run(argv, env=env, check=True)
```

On Windows, write the same ASCII-escaped JSON payload to a private file and pipe it into `T3_ACP_MCP_CALL` without inline shell quotes:

```powershell
Get-Content -Raw -Encoding ascii $payloadPath | & $env:T3_ACP_MCP_CALL delegate_task -
```

If neither T3 MCP tools nor the ACP CLI fallback is available, stop and report that T3 orchestration is unavailable rather than simulating a swarm with unrelated tools.
