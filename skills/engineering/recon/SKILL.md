---
name: recon
description: >
  Map. Read a saved repository map, create one, or refresh one.
---

# Recon

Maintain a concise, cited map of the current repository outside the repo tree, or return the saved map without touching it.

## Storage

Store maps in `~/.recon/` so they survive skill updates and stay out of the target repository. Name each file `<label>-<hash8>.md`, where `hash8` is the first 8 hex characters of the SHA-256 hash of the resolved Git common directory. Use the parent directory basename as `label` when the common directory is `.git`, or its own basename otherwise.

If no shared-key file exists, also check legacy filenames hashed from the current checkout root and the primary checkout root. Keep YAML frontmatter with `repo` set to the primary checkout path, `head` set to the full commit SHA, and `updated` set to an ISO timestamp. Verify that any candidate file's `repo` belongs to the current repository before trusting it, and write new snapshots under the shared key.

## Reading a saved map

When the user asks to read or show the existing map, open the saved file and present it without editing any files or inspecting source code to refresh it. Report the snapshot path, update date, any commit drift between stored `head` and current `HEAD`, and any dirty working tree paths. If no saved map exists, say so and name where you looked.

## Building or refreshing a map

By default, update an existing map for committed changes, or build a fresh map if none exists or the user asks to rebuild from scratch.

- Explore breadth first across layout, entry points, modules, data flows, commands, conventions, and gotchas.
- On large repositories, inspect representative anchor files across modules and go deeper only in an area the user named.
- Cite file paths or commands for every claim and keep the map concise, roughly under 200 lines.
- Write the updated map cleanly and present it in the thread along with its file path, commit SHA, dirty working tree notes, and any areas left uninspected.
