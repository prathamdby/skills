---
name: gh
description: >
  GitHub. Read pull-request state, read discussions, diagnose CI failures, read other GitHub records, or post one reply without a code change.
---

# GitHub

Inspect pull requests, discussions, and CI failures, or post one reply without changing code.

## Bundled scripts

Confirm `gh` is installed and authenticated first. For covered tasks, always run the TypeScript scripts under this skill's `scripts/` directory through `<skill-dir>/scripts/run <script.ts> ...` instead of calling `node` directly or hand-writing GraphQL queries:

| Task | Script | Key usage |
| --- | --- | --- |
| PR state, checks, files, and counts | `pr-snapshot.ts` | Add `--json` or `--full` when needed. |
| Review bodies, comments, and threads | `pr-threads.ts` | Use `--json --open --complete` for all unresolved threads, including outdated ones. |
| Failing CI runs, jobs, and log snippets | `ci-failures.ts` | Pass `--sha <sha>` for a known head commit, or `--list` to browse recent runs. |
| Post one reply | `pr-reply.ts` | Pass `--in-reply-to <id-or-url>` or `--conversation` with `--body-file`. |

Run `<skill-dir>/scripts/run <script.ts> --help` whenever you need exact flags or JSON fields. Omit the PR argument to target the current branch's PR, or pass a PR number, URL, or `-R owner/repo` with a PR number. Nested review comment IDs resolve to their thread root automatically in `pr-reply.ts`.

## Raw gh fallback

Use raw `gh` only for operations the bundled scripts do not cover. Watch for these common traps:

- Do not pipe large `gh` output into `head`, which triggers broken-pipe errors. Redirect to a file or slice with `--jq`.
- Passing `-f` or `-F` to `gh api` switches the request to `POST` unless you pass `-X GET`. Put `GET` query parameters in the quoted URL instead.
- `gh pr checks` exits 1 when checks fail and 8 when checks are pending, both with valid output.
- `gh` has no `-C` flag. Pass `-R owner/repo` or change into the repository directory in the same command.
- Modern branch protection lives under `repos/<owner>/<repo>/rulesets` rather than classic protection endpoints.
- Download job logs through `gh api` and never forward a GitHub bearer token to a redirected blob URL. Never log tokens or signed URLs, and cite saved log file paths instead of pasting large logs.

## Boundaries

Summarize the observed result plainly and note when output is truncated or capped. Do not resolve review threads, push commits, or merge pull requests from this skill.
