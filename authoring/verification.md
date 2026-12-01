# Verification checks

Run `bash scripts/skill-guards.test.sh` on every change. Put temporary test fixtures or measurement scripts in `/tmp`, not in the committed tree.

## Automated checks

`scripts/skill-guards.test.sh` verifies:

1. `.claude-plugin/marketplace.json` matches the sorted set of `skills/*/*/SKILL.md` directories.
2. Every `./skills/` link in `README.md` resolves to an existing file.
3. `skills/engineering/prath-mode/SKILL.md` routes every non-router leaf with valid relative links and no stale `playbooks/` directory.
4. Every `SKILL.md` has valid frontmatter `name` and `description` bounds.
5. Every `SKILL.md` is at most 100 lines.
6. Every relative `.md` link inside `skills/` resolves to a real file and does not reference `authoring/`.

## Behavioral checks

When changing a skill's behavior, verify both the normal path and the safety boundary:

| Skill | Normal path | Safety boundary |
| --- | --- | --- |
| `prath-mode` | Routes a goal to the right skill or chain in order. | Stops a chain when a step blocks or waits. Inspection never escalates into edits. |
| `autoplan` | Writes a grounded, autonomous plan using repository files and saved recon maps when present. | Makes no repository edits. Asks for a target if none is concrete. |
| `peer-review` | Reads the diff or target and requirements, then ranks material findings with fixes and a clear verdict. | Makes no edits unless requested or approved afterward. |
| `deslop` | Simplifies targeted diff code while matching local style and running relevant tests. | Preserves behavior and unrelated staged or unstaged edits. Never commits. |
| `commit` | Commits only the intended scope with an imperative, diff-grounded message. | Never pushes, never amends published commits, and strips unwanted hook-added trailers safely. |
| `make-pr` | Pushes a clean branch and creates or updates a single PR scaled to the diff. | Never force pushes, never commits, and closes only issues the user explicitly named. |
| `fix-pr` | Syncs cleanly, gathers open feedback and failing CI via `gh`, verifies in code, fixes, tests, commits, pushes, and replies. | Never force pushes or resets, keeps Semgrep dismissal prefixes on dismissed findings only, and never resolves threads unasked. |
| `gh` | Runs bundled scripts via `scripts/run` and handles `--help` and JSON output cleanly. | Never leaks auth headers on redirected logs, resolves threads, pushes, or merges. |
| `recon` | Saves concise cited maps in `~/.recon/` and updates them on refresh. | Read requests never modify files or rebuild. Existing `~/.recon/` maps stay readable. |
| `box` | Clones and searches repos in `~/.box/` with `path:line` citations. | Never commits or pushes inside clones. Edits `AGENTS.md` only when asked. |
| `handoff` | Saves compact pointer-based handoffs in `~/.handoffs/` and verifies state before resuming. | Redacts all secrets, credentials, and personal data. Resumes legacy handoff paths when given. |
| `restate` | Rewrites the last reply plainly with a catch-up and any user decision summary. | Leaves files, tasks, and git unchanged. |
| `use-skill` | Fetches and runs a linked GitHub skill ephemerally and cleans up temp files. | Never installs permanently. Live user instructions and host limits override fetched text. |

When touching `gh`, run `skills/engineering/gh/scripts/run <script>.ts --help` for `pr-snapshot.ts`, `pr-threads.ts`, `ci-failures.ts`, and `pr-reply.ts` and confirm each prints usage text and exits 0.
