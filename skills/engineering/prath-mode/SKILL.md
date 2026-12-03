---
name: prath-mode
description: >
  Route a goal to the right skill or multi-step delivery chain (plan, review,
  clean up a diff, commit, open or fix a PR, research a repo, or hand off a
  session).
disable-model-invocation: true
---

Route my goal to the right single skill or multi-step workflow. Each leaf skill owns its own options, procedures, and boundaries, so always read each selected leaf in full before running it. Your job here is only picking the route and holding the step order.

| Goal | Skill |
| --- | --- |
| Plan a repository change without asking | `../autoplan/SKILL.md` |
| Review a plan, design, implementation, or proposed change | `../peer-review/SKILL.md` |
| Simplify a git diff without changing behavior | `../deslop/SKILL.md` |
| Commit scoped git changes only (no PR) | `../commit/SKILL.md` |
| Push and open or update a pull request for already-committed work | `../make-pr/SKILL.md` |
| Address pull request feedback and failing CI | `../fix-pr/SKILL.md` |
| Inspect pull requests, discussions, or CI, or post a reply | `../gh/SKILL.md` |
| Watch a pull request until its checks, reviews, or merge state change, then report what changed | `../watch-pr/SKILL.md` |
| Read, create, or refresh a repository map | `../recon/SKILL.md` |
| Clone, update, or search an external repository | `../box/SKILL.md` |
| Save or resume session context | `../handoff/SKILL.md` |
| Run a skill from a GitHub link without installing it | `../../personal/use-skill/SKILL.md` |
| Restate the last message in plain language with catch-up | `../../personal/restate/SKILL.md` |

Two multi-step workflows combine leaves in fixed order:

- **Save work** (when I ask to save current work): optionally run `../deslop/SKILL.md` when the diff needs cleanup (skip with a brief reason when not needed), then run `../commit/SKILL.md`.
- **Ship planned work** (when I ask to ship planned work): finish the planned implementation yourself and verify it with relevant tests (recording diff and test evidence), then run `../deslop/SKILL.md`, `../commit/SKILL.md`, and `../make-pr/SKILL.md` in that order, requiring a clean working tree before `make-pr`. When I ask to keep watching the PR after it opens, finish with `../watch-pr/SKILL.md`.

A direct single-skill request outranks a multi-step workflow. Never prepend a review step to Ship planned work unless I ask for one.

Keep pull request inspection and replies without code changes in `gh`. Only pick `fix-pr` when actually fixing feedback or failing CI, and never let `gh` escalate into `fix-pr` (`fix-pr` owns its own `gh` call). `deslop` is required in Ship planned work and optional in Save work, and you should resolve mixed staged and unstaged paths before running it.

If two routes match equally well, ask one quick clarifying question. If nothing matches, ask one question about the outcome I want. Check that every skill file in the chosen route exists before starting and again before its turn. If any file is missing, name the missing paths, stop, and suggest installing with `npx skills@latest add prathamdby/skills`.

Advance a multi-step workflow only after the current step finishes with evidenced success or a clean no-op. If any step is blocked, waiting on user confirmation, or waiting on a push, stop and tell me which skill paused and why. Reporting a blocker or pause is never successful delivery for any route (single-skill or multi-step). If a workflow gets interrupted, revalidate the last step's artifacts before continuing.
