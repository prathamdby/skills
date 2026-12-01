---
name: recon
description: >
  Read a saved architectural map of the current repository untouched, or
  build and refresh an evidence-backed codebase map (layout, entry points,
  modules, data flows, commands, gotchas) stored outside the repo. Use
  whenever orienting to the current codebase, asking how this repo is
  structured, or reading or updating saved repo memory. Do not use to inspect
  external third-party repositories (use box) or write an implementation plan
  (use autoplan).
---

Maintain a concise, evidence-backed map of the current repository outside the repo tree, or return the saved map untouched. Remember this is a map, not a file inventory or git history.

Default to patching an existing map for committed changes, or mapping cold if none exists. If I say "read the existing report" or "show the saved map", select read mode and never refresh, rebuild, edit files, create directories, or inspect source code to refresh claims. If I say "refresh", "rebuild", or "from scratch", rebuild from cold. A named area sets the focus. Stop on conflicting read and rebuild or rebuild and patch wording.

Store maps under `~/.recon/` expanded to an absolute path, outside both the target repo and the skill directory so snapshots survive skill updates. Name the shared-checkout file `<label>-<hash8>.md`, taking the first 8 hex characters of the SHA-256 hash of the resolved real absolute Git common directory. Set `label` to its parent's basename when the common directory is `.git`, otherwise its own basename.

Try that shared key first, then check legacy filenames hashing the current checkout root and the primary checkout root from `git worktree list --porcelain`. For every candidate file (and any explicit report path I give you), verify its YAML frontmatter `repo` resolves to this exact same Git common directory. A matching commit SHA alone never proves repository identity, and unverifiable identity stops the run.

Prefer the shared key when found. If multiple verified legacy candidates have different heads, stop and ask for an explicit path. On map writes, you may reuse verified legacy memory as input, always writing the new snapshot to the shared key while leaving legacy files untouched.

In read mode, open only existing memory without creating any directory or modifying any file. Return the saved map along with its snapshot path, update date, stored head compared to current `HEAD` (disclosing stale or unresolvable metadata without repairing it or reading source), coverage, and any dirty working-tree paths. If no saved map exists, say so and name every path you searched.

When building, rebuilding, or patching a map, write YAML frontmatter with `repo` (primary checkout root), full commit `head` (always a real commit equal to current `HEAD` on writes), and ISO `updated`. Follow it with these exact eight sections: `Layout`, `Entry points`, `Modules`, `Data flows`, `Commands`, `Conventions`, `Gotchas`, and `Evidence`.

Every claim must cite evidence, empty sections must say `None found`, and the file must stay within 10 bullets per section and 200 lines total. Merge duplicates, verify every committed changed path is reflected and limits hold, write a sibling `.tmp` file, and rename it atomically over the shared key.

On a cold build or rebuild, explore breadth first across manifests, layout, entry points, dependency boundaries, commands, and conventions. Read at most three representative anchor files for up to 30 workspace-manifest modules, going deeper only for a named focus, and use non-overlapping read-only subagents when available.

When patching an existing map, read the saved map before source and confirm its stored `head` resolves to a real commit (otherwise go cold). Check committed name-status changes from stored `head` to `HEAD`, falling back to a full rebuild if more than 200 files changed or changes exceed 25% of tracked files.

Otherwise inspect committed `HEAD` blobs (never dirty working-tree files) for changed paths and claims citing them. Follow renames to rewrite citations, remove deleted citations, inspect one-hop importers whenever a package root, manifest, or exported entry changes, and revalidate or drop affected claims. For a named focus, reread that subtree within the cold-path cap. If a map or rebuild run is interrupted, recompute `HEAD` and changed paths and restart any affected work before resuming.

Write both the saved map and the thread report in plain, direct, result-focused prose describing results rather than investigation steps, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Keep sentences short and active (under 25 words, instructions under 20) with named actors, one word per action, one name per thing, "only" and "not" next to what they change, no noun strings longer than three words, clear single-noun pronouns, and "you" only in instructions to a person.

Avoid filler, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, review-session framing, harness footers, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits.

The eight section names, the 10-bullet cap, and the 200-line cap win on conflict. Present the map in the thread labeling sections rebuilt, patched, or representative-only, cite snapshot path, focus, drift, unverified areas, and dirty overlay, and end warm maps with `Drift since last recon`.
