# Authoring reference

Follow this guide when adding, renaming, removing, or rewriting a skill. The core rules and commit checks live in `../AGENTS.md`.

## Adding, renaming, or removing a skill

- Update `../README.md` so Quickstart and Reference match the current skill set. Add a row to Why these skills exist only when the skill addresses a distinct failure mode.
- Keep `../.claude-plugin/marketplace.json` `plugins[0].skills` sorted and equal to the directories containing `SKILL.md`. The `.agents/plugins/marketplace.json` and `.codex-plugin/plugin.json` manifests use different schemas and do not list individual skills.
- Update `../skills/engineering/prath-mode/SKILL.md` so every non-router skill appears in the routing table and any affected chain stays accurate.

## Writing effective skills

- Lead with the skill's job in one clear sentence.
- Derive options from natural user phrasing and state clear defaults. Ask one focused question only when ambiguity could cause the wrong write or destructive action.
- Keep procedures high level. Name required tools, helper scripts, or sibling skills, and leave routine command choices to the model.
- State hard safety boundaries plainly and directly, such as never force pushing, never committing inside read-only skills, and never exposing secrets.
- Write complete, plain sentences. Avoid synthetic state ledgers, uppercase terminal labels, repetitive hashing rituals, and rigid boilerplate templates that degrade natural conversation.
- Store persistent runtime files outside the target repository and outside the skill directory, such as `~/.recon/`, `~/.box/`, and `~/.handoffs/`, so they survive skill updates.

## Splitting reference files

- Prefer a single `SKILL.md` file under 100 lines.
- Only add a `references/<topic>.md` file inside the owning skill directory when a branch needs detailed facts that would crowd `SKILL.md`.
- When linking to a reference file, state clearly when to open it. Never create stub `REFERENCE.md` files that only redirect elsewhere.
