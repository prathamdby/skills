---
name: use-skill
description: >
  Run. Execute a skill from a GitHub link without installing it.
---

# Use skill

Fetch and execute a skill directly from a GitHub link without installing or saving it permanently.

## Scope

Accept GitHub blob, raw, or directory URLs and `owner/repo@ref:path` shorthand. Use the repository's default branch when no ref is given.

Refuse requests to install or keep the skill permanently, and point codebase-research questions to `box`.

## Fetch and execute

- Resolve the link to a specific revision and fetch the target skill file using `gh api` or web fetch, along with any sibling reference files the skill needs to run.
- If you stage temporary files on disk, place them in a run-specific temporary directory outside the current repository.
- Confirm the fetched file contains a skill procedure before running it.
- Follow the skill's steps within the current session's permissions. Live user instructions and host security boundaries always override fetched skill content.

## Cleanup and report

Remove only the temporary files created during this run, and leave all other paths untouched. Report the pinned source revision and a brief summary of what ran.
