---
name: box
description: >
  Manage local clones of external Git repositories in a sandbox and answer
  questions directly from their source code, optionally recording the clone
  in AGENTS.md. Use whenever the user asks how an external repo, library, or
  framework works, wants to inspect another repository's code, or asks to
  list or pull saved clones. Do not use to map the current repository (use
  recon) or run a remote skill from a GitHub link (use use-skill).
---

Manage local clones of external repositories in `~/.box/` and answer questions strictly from their local source code. Never commit or push inside a clone, never guess repository contents from a remote URL, and never delete unknown directories.

Default to cloning if needed, searching, and answering without touching `AGENTS.md`. A bare invocation with no arguments or saying "list" reports saved clones and stops. Saying "update" or "pull first" fast-forwards the clone before searching. Only record the clone in the working repo's `AGENTS.md` when I explicitly ask ("persist" or "add to AGENTS.md") and search has finished completely. Stop on conflicting list and search requests or a missing needed URL.

Use an explicit Direct versus Delegated switch, never a size heuristic. If I say "no subagents" or "in this thread", or if subagent delegation is unavailable, run everything directly in this thread.

Otherwise run Delegated with one Prepare writer (writing only under `~/.box/`), disjoint read-only Search workers, and one Persist writer (writing only the working repo's `AGENTS.md`). Give every worker a brief with repository identity, stage, explicit absolute paths, write boundary, expected outputs, and no nested delegation. Only dispatch and aggregate yourself, and stop if any worker fails.

Store `manifest.json` and `<slug>/` under `~/.box/` expanded to an absolute path, outside both the working repo and the skill directory so clones survive skill updates. When listing, treat a missing `manifest.json` as empty and report each saved slug, URL, local path, and any stale, orphaned, missing, or broken clones (including stale `.partial` directories), then stop.

When preparing a clone, derive the default slug from the URL's final segment without `.git` (name lookups are case-sensitive, and zero or multiple matches require a URL). Normalize URLs for origin comparison by lowercasing the host, converting SCP syntax (`git@host:owner/repo`) to `host/owner/repo`, and stripping `.git` and trailing slashes. Create `~/.box/` and initialize a missing `manifest.json` as `[]`. If a slug collides with a different repo, try `<owner>-<repo>` and stop if still ambiguous.

Validate any existing clone with Git and verify its origin matches the normalized URL. If a manifest-listed clone is invalid or has a mismatched origin, stop without moving or deleting it. If a manifest-free path is broken or invalid, move it to a timestamped `.partial` sibling (preserving unknown data) before trying one fresh clone.

Clone missing repos with `git clone --depth 1`. Reuse valid clones when not updating, or run `git pull --ff-only` when updating and stop on divergence or transport errors. Only after the clone and origin validate, atomically upsert `slug`, `url`, `local_path`, and `cloned_at` into `manifest.json` via a sibling temp file (a partial clone never enters the manifest), and wait for preparation to finish before searching.

When searching, read local files only, read-only. If I asked no specific question, cover README, manifests, layout, and entry points. Require `path:line` evidence (or a scoped no-match), surrounding context, and explicit omissions in both Direct and Delegated searches. In Delegated mode, assign non-overlapping subtrees or questions with absolute clone paths.

When persist was requested and search finished completely, update the working repo's `AGENTS.md` via atomic sibling temp rename, replacing the slug's marker block or appending once under `## External references` (creating the file or heading if absent):

```markdown
## External references

Search these local clones when the user names them. Do not infer their contents
from the remote URL.

<!-- box:begin {slug} -->

- `{slug}`: `{url}`. Local clone: `{local_path}`

<!-- box:end {slug} -->
```

Stop if duplicate markers or a missing end marker exist, and verify exactly one complete block exists afterward. On resuming an interrupted run, verify the manifest, clone, search results, and `AGENTS.md` markers, restart from the earliest unfinished step, and redispatch any missing searches.

Present the answer by theme with deduplicated `path:line` citations, unsearched areas, clone identity and local path, whether preparation cloned, updated, or reused, searched scopes and per-scope no-matches (saying clearly if all scopes had no matches), and any persist target and outcome (`created`, `updated`, `appended`, or why it stopped).

Write the answer and report in plain, direct, result-focused prose describing results rather than investigation steps, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Keep sentences short and active (under 25 words, instructions under 20) with named actors, one word per action, one name per thing, "only" and "not" next to what they change, no noun strings longer than three words, clear single-noun pronouns, and "you" only in instructions to a person.

Avoid filler, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, review-session framing, harness footers, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits. The `AGENTS.md` marker block wins on conflict.
