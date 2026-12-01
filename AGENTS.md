# Skill authoring

Skills give an agent clear goals, defaults, and hard boundaries without micromanaging how the model works.

## Structure and ownership

- Propose a new skill's name, location, and scope and get explicit user confirmation before creating it. Approval of a plan counts.
- Place skills at `skills/<category>/<name>/SKILL.md`, normally under `engineering/` or `personal/`. Do not author skills in `.agents/skills/`.
- Keep each skill self-contained in `SKILL.md` whenever practical. Split out a `references/` file only when one branch needs heavy detail that most runs skip.
- Do not rely on relative paths outside the skill directory, except explicit sibling skill links such as `../gh/SKILL.md` or `../commit/SKILL.md`. Installed skills must work standalone.
- Each leaf skill owns its own behavior. `prath-mode` owns only routing and multi-step workflow order.

## Writing style

Write every skill in plain, direct prose using complete sentences. Follow Cursor's `unslop` rules:

- Use active voice, concrete words, and one idea per sentence.
- Write whole sentences with articles and verbs. Avoid telegraphic shorthand, arrows, and slash-piled fragments.
- Avoid em dashes, en dashes, and parenthetical substitutes. Use periods or commas.
- Use colons only before lists or examples.
- Avoid AI filler, abstract metaphor nouns, synthetic pipe-delimited ledgers, and custom uppercase terminal codes.
- State what must happen and what must never happen. Trust modern models to choose ordinary commands and report outcomes plainly.

## Frontmatter descriptions

- A model-invoked skill uses a short, specific `description` starting with a leading action word so the model picks the right skill without overlapping neighbors.
- A user-invoked skill with `disable-model-invocation: true` uses a plain one-line summary for humans.

## Before committing

Run `bash scripts/skill-guards.test.sh` and verify every touched skill:

1. Frontmatter `name` matches its directory, uses kebab-case, and is at most 64 characters.
2. Frontmatter `description` is present, clear, and at most 1024 characters.
3. `SKILL.md` is at most 100 lines.
4. `README.md` has its `/<name>` Quickstart entry and Reference link.
5. Every relative `.md` link inside `skills/` resolves to a real file and does not depend on `authoring/`.
6. `.claude-plugin/marketplace.json` `plugins[0].skills` matches the sorted skill directories.
7. `skills/engineering/prath-mode/SKILL.md` routes every non-router leaf skill.

When adding, renaming, or removing a skill, follow `authoring/README.md`. For behavioral changes, run the relevant checks in `authoring/verification.md`.
