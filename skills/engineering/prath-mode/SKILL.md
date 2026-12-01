---
name: prath-mode
description: Route a goal to the right skill or multi-step delivery workflow.
disable-model-invocation: true
---

# Prath mode

Route one user goal to the matching skill or multi-step workflow. Each leaf skill owns its own options, steps, and safety rules. Read the selected skill in full before running it.

## Single-skill routes

| Goal | Skill |
| --- | --- |
| Plan a repository change without asking | `../autoplan/SKILL.md` |
| Review a plan, design, or proposed change | `../peer-review/SKILL.md` |
| Simplify a git diff without changing behavior | `../deslop/SKILL.md` |
| Save scoped git changes as a commit | `../commit/SKILL.md` |
| Push commits and create or update a pull request | `../make-pr/SKILL.md` |
| Address pull request feedback and failing CI | `../fix-pr/SKILL.md` |
| Inspect pull requests, discussions, or CI, or post a reply | `../gh/SKILL.md` |
| Read, create, or refresh a repository map | `../recon/SKILL.md` |
| Clone, update, or search an external repository | `../box/SKILL.md` |
| Save or resume session context | `../handoff/SKILL.md` |
| Run a skill from a GitHub link without installing it | `../../personal/use-skill/SKILL.md` |
| Restate the last message in plain language | `../../personal/restate/SKILL.md` |

## Multi-step workflows

- **Save work.** Optionally run `../deslop/SKILL.md` when the diff needs cleanup, then run `../commit/SKILL.md`.
- **Ship planned work.** Finish the planned implementation and verify it with relevant tests, then run `../deslop/SKILL.md`, `../commit/SKILL.md`, and `../make-pr/SKILL.md` in that order.

## Routing rules

- Prefer a single-skill route when the user asks for one specific action instead of a full workflow.
- Keep inspection separate from fixing. Inspecting a PR or posting a reply stays in `gh` and does not escalate into `fix-pr`.
- Do not prepend a review step to `ship` unless the user asks for one.
- If the request could match two routes equally well or matches none, ask one brief clarifying question before starting.
- Check that every skill file in the chosen route exists before starting. If any file is missing, name the missing path, stop, and suggest installing with `npx skills@latest add prathamdby/skills`.
- Run each step to completion before advancing a workflow. If a step is blocked or waiting on the user, stop the workflow and report what needs attention instead of continuing.
