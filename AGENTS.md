# Skill authoring

Propose any new skill's name, location, options, and structure and get explicit confirmation from me before writing it (approving an implementation plan counts). Place skills at `skills/<category>/<name>/SKILL.md`, normally under `engineering/` or `personal/`, never under `.agents/skills/`.

Keep this repository pure Markdown plus the three plugin JSON manifests (`.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`, and `.codex-plugin/plugin.json`) and `LICENSE`. Do not add scripts or helper binaries.

## How to write a skill

Read `skills/engineering/commit/SKILL.md` first and match its voice, paragraph flow, and level of detail. Write every skill the way one sharp engineer messages a trusted teammate ("you" and "I") in short, breathable paragraphs (around 2 to 4 sentences each, roughly 40 to 80 words).

Skip framework ceremony and obvious reminders. Do not write pipe-delimited ledgers, uppercase terminal enums, `"Done when ..."` footers, diff-hashing rituals, or steps any strong model already does on its own. Avoid headings, bold-label checklists, em dashes, en dashes, semicolons, and slash pairs unless a specific output template, command block, or routing table genuinely needs structure.

Loosening the tone does not mean dropping restrictions. Spell out every non-obvious default, exact output shape, forbidden phrase, API trap, edge case, and stop boundary in plain words. When replacing deterministic scripts or fragile multi-step tool calls, spell out the exact commands, flags, pagination loops, error handling, and fallbacks from first principles so any model repeats the exact same behavior reliably. When editing an existing skill, keep every behavioral restriction intact unless you have explicit approval to change it.

## Authoring voice versus runtime output voice

Keep two voices distinct when authoring a skill:

- **Skill-authoring voice** (the instructions in `SKILL.md` and `references/`): write naturally as one teammate messaging another ("you" and "I").
- **Runtime output voice** (the final prose, reports, commits, PR copy, or replies the agent produces when running the skill): instruct the agent to write plain, direct, result-focused prose (describing the result, not the investigation, superseded decisions, or who was wrong). Keep one kind of text per section so facts, arguments, and instructions never share a paragraph, use active voice with named actors, one word per action, and one name per thing (keeping commit subjects and PR titles imperative with no actor), and keep sentences short (under 25 words, instructions under 20). Place "only" and "not" next to what they change, break noun strings longer than three words, make every "it", "this", and "they" point at one noun, and use "you" only in instructions to a person (keeping commits and PR copy impersonal). Ban filler, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs like `and/or`, review-session framing, harness footers, and AI buzzwords (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Exempt paths, SHAs, quoted errors, code literals, and required openings from both the word-length and punctuation limits, let leaf character caps win over the word cap, and state explicitly which required output contracts (such as required evidence lines, commit body what-and-why statements, `peer-review` findings, `autoplan` Assumptions, headings, verdicts, reply openings, bounds, catch-up items, or superseded marks) win on conflict.

## Structure and standalone rule

Every skill must work when installed on its own outside this repository. Never link outside the skill's own directory, except explicit sibling skill links inside `skills/` (a sibling `SKILL.md` or its `references/` file, like `../gh/SKILL.md`, `../gh/references/commands.md`, or `../../personal/restate/SKILL.md`) when one skill calls another. Never link outside `skills/` at all. Whenever a skill links a sibling, state what to do if that sibling is not installed (stop and name the missing path if required, or fall back cleanly if optional).

Keep every-run instructions, highest-priority defaults, and non-obvious traps inline near the top of `SKILL.md` (no hard 100-line cap, just keep it tight, well under 500 lines). Put supporting docs directly under one-level-deep `references/<topic>.md` files inside the owning skill only when a conditional branch or dense lookup sheet (like command recipes, reply templates, view tables, or domain risk checklists) would crowd `SKILL.md`, never as top-level redirect files next to `SKILL.md`. Name both when to open a reference and what to do, and add a short table of contents at the top of any reference over 100 lines.

Each leaf skill owns its own defaults, procedures, and boundaries. `prath-mode` owns only routing and multi-step workflow order.

## Frontmatter

Put `---` on line 1, use spaces only (never tabs), avoid unquoted colons in single-line values, and keep frontmatter limited to standard Agent Skills fields (`name`, `description`, and optional `license`, `compatibility`, `metadata`, `allowed-tools`) for cross-client compatibility (except `disable-model-invocation: true` on human-only routers like `prath-mode`):

- **`name`:** Must match the skill's parent directory name in kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), at most 64 characters.
- **`description`:** This is the only text agent runtimes load before deciding whether to activate a skill, and models often bypass skills when built-in git or shell tools feel enough. Front-load what the skill does and the user goal in the first sentence, use imperative trigger phrasing ("Use whenever...") with natural everyday user words rather than internal jargon, be slightly pushy where models tend to run raw git or `gh` commands directly, and add a crisp negative boundary ("Do not use for... (use X)") against overlapping sibling clusters (like `gh` versus `fix-pr` versus `make-pr`, `commit` versus `deslop`, or `recon` versus `box`). Aim for roughly 250 to 500 characters (hard cap 1024), use a YAML folded block scalar (`description: >`), and never put raw angle brackets like `<branch>` in `description` (hosts HTML-escape them in listings).
- **User-only skills:** When `disable-model-invocation: true` is set, write a short plain human-facing summary with trigger clauses stripped.

## Site changelog and merge requirements

Put a change in the site’s “What’s new” changelog only when it is tied directly to a skill: adding, removing, renaming, or changing one under `skills/`. Site, tooling, docs, manifest-only, and CI changes get no entry. A PR that updates a skill and the site records only the skill change.

Update `site/src/changes.json` in the same PR with a short past-tense description, matching display and ISO dates, and a link to the PR or commit. Keep the three newest skill changes, newest first.

The site must build its skill list automatically from every `skills/<category>/<name>/SKILL.md` file. Never maintain a second list by hand. After adding, removing or renaming a skill, run `bun run build` from `site/` and check the built explorer against the source files. New names must appear and removed or replaced names must disappear.

Do not merge a PR that changes a skill if the changelog entry is missing. Do not merge any PR if the site’s skill list does not match the repository.

## Before committing

Run the deterministic verification command in `authoring/README.md` and confirm every touched skill passes all five checks:

1. **Voice and readability:** Reads like a natural teammate DM in short paragraphs, with zero framework ceremony, zero obvious filler, and no stray semicolons, em dashes, en dashes, or prose slash pairs, plus clear inline runtime output-voice rules where the skill produces prose.
2. **Restrictions and determinism:** Every concrete default, output contract, API trap, fallback, exact command recipe, and stop boundary is spelled out cleanly. Trace both the normal path and the failure or stop path when changing behavior.
3. **Trigger sanity:** Read the `description` next to its closest sibling skills. Confirm an implicit user prompt activates this skill rather than falling back to raw tools, and confirm near-miss prompts for neighbors are excluded.
4. **Standalone pure Markdown:** Zero script files anywhere in the repo, no links escaping `skills/`, and every relative link resolves to a real file.
5. **Metadata and repo wiring:** Valid YAML frontmatter, matching `README.md` Quickstart and Reference entries, valid JSON and accurate metadata and paths across all three plugin manifests (`.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`, and `.codex-plugin/plugin.json`), matching sorted `.claude-plugin/marketplace.json` `plugins[0].skills`, and complete `prath-mode` routing.

Read `authoring/README.md` for a concrete before-and-after style example, trigger evaluation steps, exact verification commands, and wiring rules when adding, renaming, or removing a skill.
