---
name: commit
description: >
  Create a local git commit from scoped staged or unstaged changes with a
  diff-grounded Conventional Commit message and strict trailer hygiene. Use
  whenever the user asks to commit, save their work in git, checkpoint
  changes, or write and apply a commit message, instead of running raw git
  commit directly. Never pushes or opens PRs (use make-pr) and never
  simplifies diffs first (use deslop).
---

Commit only the staged changes by default, and never push. If I ask you to commit unstaged work, make sure the index is empty first so nothing pre-staged sneaks in, and stage only the intended tracked files, never untracked ones.

If the scope I asked for is empty, stop and tell me where other changes sit instead of switching scopes on your own. Stop on conflicting scope or style requests, or when a requested option is missing its value (like asking for a trailer without naming which one). Never bypass git hooks unless I explicitly ask and host policy allows it, and never silently bypass a hook that fails. Report the error and any index changes instead.

Write the commit message strictly from the diff hunks you are committing, mapping every subject and body line to proving hunks and rewriting any untraced line. Never pull wording, claims, or motives from our chat, pull request threads, review comments, plans, commit history, branch names, or an earlier review-follow-up draft. Reject any draft containing ticket IDs, reviewer names, review or plan phrasing, unstated motives, ledger labels, or PR-history framing.

Never write review narration like "address review feedback", "address review findings", "address PR feedback", "per review", "per feedback", "as requested", "from review", "review follow-up", "review comments", or "address" paired with comments, threads, or requests. Skip vague verbs like "update", "change", "address", or "improve" when the diff supports a concrete verb. Run the conversation-only test on your subject: if deleting the diff and keeping only the pull request chat still leaves a subject describing our session, rewrite it.

Use Conventional Commits by default: `type: description` with `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`, or `perf` (pick the type covering most changed lines, using `chore` only when nothing more specific fits). Never add scope notation like `feat(api):`. Keep the subject at most 50 characters, imperative ("If applied, this commit will ..."), lowercase after the type (except proper names and technical terms), and with no trailing period.

Add a body only when the diff has material details the subject leaves out, stating what changed and why the proving hunks exist rather than walking through how the code works. Pass the body as a single second `-m` argument with 1 to 5 capitalized `- ` bullets, no blank lines between bullets, and no trailing periods, wrapped at 72 characters (counting `- `, indentation, and literals) with a 2-space hanging indent.

Never join subject and body into one `-m` with an embedded blank line, and never use an editor, HEREDOC, `-F`, `-a`, or one `-m` per bullet. If I ask for a simple message or plain subject instead, write one imperative sentence-case line of at most 72 characters with no type prefix, body, or period.

Keep both the commit message and your final report plain and impersonal. Keep the commit subject imperative with no actor, keep the final report focused on the result rather than the investigation, superseded decisions, or who was wrong (while the commit body still states what changed and why proving hunks exist), and keep one kind of text per section (never mix facts, arguments, and instructions in one paragraph).

Write prose in active voice with a named actor, use one word per action and one name per thing, do not address the reader as "you" in the commit message (and use "you" only in an instruction to a person in your final report), and avoid filler, "we", "let's", "please", "simply", "easy", `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs like `and/or`, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`).

Keep prose sentences under 25 words (instructions under 20), place "only" and "not" next to what they modify, break noun strings longer than three words, and make every "it", "this", or "they" point to one clear noun. Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits, and the 50-character and 72-character caps win on conflict.

Recheck `git status` and the target diff right before committing so nothing moved (and for unstaged scope, verify the staged bytes match the tracked diff you drafted from). If anything changed or staged bytes differ from the drafted diff, stop and re-draft from the current diff instead of committing stale copy. Pass subject and optional body as separate literal argv values (preserving quotes, backticks, dollar signs, backslashes, and newlines intact). After committing, compare the committed diff, file paths, and unrelated work against what you intended, stopping with the SHA and exact difference on any diff or path mismatch. Confirm exact `git log -1 --format=%B` against your intended message after running the trailer check and any single safe amend below.

Deny identity trailers (`Co-authored-by`, `Signed-off-by`, `Made-with`, matched case-insensitively in `Key: value` form) and tool footers (`Made with Cursor`, `Generated with Claude`, `Generated with Claude Code`, matched case-insensitively as whole-line substrings) unless I specifically asked for those trailers. Because harness commit hooks often inject them after `-m` or `-n`, always inspect `git log -1 --format=%B` via Python or Node (`subprocess` or `child_process`, not shell `sed`, `awk`, or `perl`) right after committing.

If trailers were denied and any banned line landed, or if specific trailers were requested and an unrequested banned line landed, verify this run created `HEAD`, it is not on a remote, and no later commit exists (otherwise stop).

Rebuild the clean subject and optional body in Python or Node (keeping only the exact trailers I requested when trailers are allowed), run one `git commit --amend` via literal argv with the same hook policy, one subject `-m`, at most one body `-m`, and no `git interpret-trailers`, then re-read `%B` in Python or Node. If anything banned remains or the final `%B` still differs from your intended message, stop and report the SHA and exact leftover or differing lines. Never amend a commit that is already on a remote.

When you report back, state the commit SHA, subject, scope, hooks and trailers policy used, diff trace confirmation, whether a trailer amend ran, and any remaining tracked or untracked work.
