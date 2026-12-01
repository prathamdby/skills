---
name: box
description: >
  Clone. List saved clones, fast-forward a clone, answer questions from a clone, or record a clone in AGENTS.md.
---

# Box

Manage local clones of external repositories and answer questions directly from their source code.

## Storage

Store all clones and `manifest.json` in `~/.box/`, outside the working repository and outside the skill directory, so clones survive skill updates. Never commit, push, or delete unknown directories inside `~/.box/`.

## Operations

- **List clones.** Read `~/.box/manifest.json` if it exists and report saved slugs, URLs, local paths, and any missing or broken entries, then stop.
- **Clone or update.** Match an existing clone by normalized repository URL or by slug, and always verify the clone's Git origin matches the requested repository before reusing it. If two different repositories collide on the same slug, use `<owner>-<repo>` or stop instead of reusing the wrong clone. Clone missing repositories with `git clone --depth 1` into `~/.box/<slug>`. If the user asks to update or pull first, fast-forward with `git pull --ff-only` and stop cleanly on divergence. Update `~/.box/manifest.json` with `slug`, `url`, `local_path`, and `cloned_at` once the clone is valid.
- **Search and answer.** Search the local clone read-only, and never guess answers from a remote URL. Delegate read-only searches to subagents when helpful, or search directly in this thread if the user asks. Answer clearly with `path:line` citations and mention any areas you did not inspect.
- **Record in AGENTS.md.** Only when the user asks to save or add the clone to `AGENTS.md`, update or append one entry under `## External references` in the working repository's `AGENTS.md` using these markers:

```markdown
<!-- box:begin {slug} -->
- `{slug}`: `{url}`. Local clone: `{local_path}`
<!-- box:end {slug} -->
```

Keep exactly one block per slug and create the heading if absent.
