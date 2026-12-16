# Pratham Dubey's skills

[![skills.sh](https://skills.sh/b/prathamdby/skills)](https://skills.sh/prathamdby/skills)

A small set of pure-Markdown agent workflows for software delivery, research, and session continuity. Each skill has a narrow job, natural instructions, and clear boundaries.

## Install

### skills.sh

```bash
npx skills@latest add prathamdby/skills
```

Pick the skills and agents you want in the installer.

### Claude Code

```text
/plugin marketplace add prathamdby/skills
/plugin install skills@pratham-skills
```

### Codex

```bash
codex plugin marketplace add prathamdby/skills
codex plugin add skills@pratham-skills
```

## Quickstart

- `/prath-mode` routes a goal to the right skill or multi-step workflow.
- `/autoplan` drafts a buildable, evidence-backed initial plan announcement covering situations, edge cases, and implications without interruptions.
- `/peer-review` assesses whether a plan, design, or proposed change is ready to build.
- `/deslop` removes unnecessary complexity from a git diff without changing behavior.
- `/commit` saves scoped git changes with a message grounded in the committed diff.
- `/make-pr` publishes committed branch changes and creates or updates their pull request.
- `/fix-pr` handles PR feedback and failing CI through triage, fixes, and evidence-backed replies.
- `/gh` inspects PR state and discussions, diagnoses CI failures, and posts replies.
- `/recon` reads a saved map without refreshing it, or maps and refreshes the current codebase.
- `/swarm` runs a multi-stage agent swarm across disjoint tracks using your runtime's subagent tool, then verifies and synthesizes findings on a strong model.
- `/box` manages local clones of external repositories and answers questions from their source.
- `/use-skill` runs remote skills from GitHub links without installing them.
- `/restate` restates the last message in plain language, catches the user up, and summarizes any decision they need to make.
- `/handoff` saves session context and validates it when resuming work.

## Why these skills exist

| Common failure | Skill | How it helps |
| --- | --- | --- |
| The agent picks the wrong workflow or repeats work owned by another skill. | [`prath-mode`](./skills/engineering/prath-mode/SKILL.md) | Routes work through the appropriate skills and delivery workflows. |
| Planning stalls on repeated questions or lacks a grounded path to implementation. | [`autoplan`](./skills/engineering/autoplan/SKILL.md) | Produces an evidence-backed implementation plan autonomously. |
| A plan, a design, or a proposed change misses a requirement or carries a risky assumption into implementation. | [`peer-review`](./skills/engineering/peer-review/SKILL.md) | Checks that plan, design, or change against its requirements, ranks every material finding, and labels an assumption that would change the verdict. |
| Generated edits make code harder to maintain without adding behavior. | [`deslop`](./skills/engineering/deslop/SKILL.md) | Removes unnecessary complexity while preserving behavior. |
| Commit messages describe the conversation instead of the changes being saved. | [`commit`](./skills/engineering/commit/SKILL.md) | Creates scoped commits with messages grounded in the committed changes. |
| A branch is published with a duplicate PR or a description that does not match its changes. | [`make-pr`](./skills/engineering/make-pr/SKILL.md) | Publishes committed work and keeps the PR description grounded in the branch diff. |
| PR feedback or failing CI is missed, dismissed without evidence, or left unresolved. | [`fix-pr`](./skills/engineering/fix-pr/SKILL.md) | Checks feedback and CI, verifies justified fixes, and replies with evidence. |
| PR discussions and CI failures are hard to inspect or reply to reliably. | [`gh`](./skills/engineering/gh/SKILL.md) | Provides focused GitHub inspection, diagnosis, and replies. |
| Each session rediscovers the repository or relies on an outdated map. | [`recon`](./skills/engineering/recon/SKILL.md) | Reads saved maps without changing them and maintains evidence-backed snapshots. |
| Single-pass research misses blind spots or bloats the main thread with unverified fast-model dumps. | [`swarm`](./skills/engineering/swarm/SKILL.md) | Fans out disjoint subagents to disk, respects machine load, and gates every claim through one lossless strong pass. |
| The agent guesses what an external repository contains. | [`box`](./skills/engineering/box/SKILL.md) | Answers questions from managed local clones of the actual source. |
| The agent needs a remote skill without adding it to the installed collection. | [`use-skill`](./skills/personal/use-skill/SKILL.md) | Fetches and runs GitHub-hosted skills on demand. |
| Replies stay in jargon, so the user cannot tell what happened or what they need to decide. | [`restate`](./skills/personal/restate/SKILL.md) | Restates the last message in plain language and summarizes any decision. |
| Work resumes with lost context or stale assumptions about artifacts and progress. | [`handoff`](./skills/engineering/handoff/SKILL.md) | Saves actionable session context and validates it before continuing. |

## Reference

| Skill | Description |
| --- | --- |
| [`prath-mode`](./skills/engineering/prath-mode/SKILL.md) | Route goals to skills and multi-step workflows. |
| [`autoplan`](./skills/engineering/autoplan/SKILL.md) | Draft a buildable initial plan announcement ready for direct use or peer review. |
| [`peer-review`](./skills/engineering/peer-review/SKILL.md) | Assess plans, designs, and proposed changes for readiness to build. |
| [`deslop`](./skills/engineering/deslop/SKILL.md) | Simplify a git diff without changing behavior. |
| [`commit`](./skills/engineering/commit/SKILL.md) | Save scoped changes with diff-grounded commit messages. |
| [`make-pr`](./skills/engineering/make-pr/SKILL.md) | Publish committed work and create or update its pull request. |
| [`fix-pr`](./skills/engineering/fix-pr/SKILL.md) | Triage and resolve PR feedback and failing CI, then reply with evidence. |
| [`gh`](./skills/engineering/gh/SKILL.md) | Inspect PRs and discussions, diagnose CI failures, and post replies. |
| [`recon`](./skills/engineering/recon/SKILL.md) | Read saved maps or build and refresh evidence-backed snapshots. |
| [`swarm`](./skills/engineering/swarm/SKILL.md) | Run a multi-stage agent swarm with lossless strong-model synthesis. |
| [`box`](./skills/engineering/box/SKILL.md) | Manage and research external repositories from local source. |
| [`use-skill`](./skills/personal/use-skill/SKILL.md) | Run GitHub-hosted skills on demand without installing them. |
| [`restate`](./skills/personal/restate/SKILL.md) | Restate the last message in plain language and summarize any decision. |
| [`handoff`](./skills/engineering/handoff/SKILL.md) | Preserve session context and resume work from validated state. |

## Development

Before committing a skill edit, follow the pre-commit checklist in [`AGENTS.md`](./AGENTS.md) and run the verification command in [`authoring/README.md`](./authoring/README.md).

## License

MIT © 2026 Pratham Dubey
