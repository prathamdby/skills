---
name: make-pr
description: >
  Publish. Open a pull request for commits that already exist, or update that pull request.
---

# Make PR

Push committed branch work and create a pull request, or update the open pull request for this branch.

## Preflight

Default the base branch to `main` unless the user names another target. Fetch the remote and check the repository state before drafting:

- Require a clean working tree with no uncommitted or untracked files, an attached branch different from the base branch, and a branch that is not behind its upstream.
- Check for an existing open pull request on this branch so you update it rather than creating a duplicate. Ignore closed pull requests.
- Inspect `git diff <base>...HEAD`. If the diff is empty, stop and report that there are no changes to publish.

## Title and description

Ground the title and description in the branch diff. Write plainly and directly, using complete sentences with no filler, vague claims, or AI prose tells.

- Write a concise imperative sentence-case title under 60 characters with no trailing period. Use a conventional title or an explicit ticket prefix when the user asks.
- Scale the description to the size and complexity of the change. State what changed, why it matters based on the diff, and any notable risks, breaking changes, or constraints a reviewer should know.
- Include short code snippets, diffs, or diagrams only when they make a complex boundary, schema, or flow clearer.
- Add `Closes #N` only for issue numbers the user explicitly asked to close. Never infer or guess issue links. Include user-provided URLs when requested.

## Publish and verify

- Push the branch normally if needed. Never force push.
- Create the pull request with the requested draft state, or update the existing pull request while preserving its draft state, reviewers, labels, assignees, and projects unless the user asked to change them.
- Read back the remote pull request after creating or updating it to confirm the title, base branch, draft state, and body match. If a hook or tool appended unwanted marketing footers to the body, remove them and verify again.

## Boundaries

Never create commits, force push, reopen closed pull requests, or run builds and tests from this skill. Report the pull request URL, whether it was created or updated, and any push or cleanup performed.
