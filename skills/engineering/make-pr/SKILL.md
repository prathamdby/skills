---
name: make-pr
description: >
  Push already-committed branch work and create a new GitHub pull request
  (or draft PR) or update an existing open PR's title and diff-grounded
  description. Use whenever the user asks to open, publish, submit, or update
  a PR, put a branch up for review, or refresh PR copy, instead of running
  raw gh pr create directly. Never creates commits (use commit), inspects PR
  discussions or CI logs (use gh), or fixes review feedback and failing
  checks (use fix-pr).
---

Push committed branch work and open a pull request, or update the existing open pull request on this branch. Never create commits, force push, reopen closed pull requests, or run builds or tests from this skill.

Default to base branch `main`, no ticket prefix or issue link, an imperative sentence-case title, and non-draft creation. If I say "target `<branch>`", use that base, and if I say "draft PR", create as draft. When updating an existing open PR, preserve its draft state, reviewers, labels, assignees, and projects untouched. Only an explicit draft conversion request authorizes changing draft state.

If I supply a ticket (`ticket <id>` or `prefix [<id>]`), add only that exact prefix (exempt from the title length limit and ticket-rejection rule, not proof of ticket claims). If I explicitly name an issue (`issue N`, `fixes #N`, `closes #N`, or a GitHub `/issues/N` URL), add one `Closes #N` per issue. Pull URLs (`/pull/N`) and bare `#N` do not count, so stop on bare `#N`, missing values, or conflicting options, and never infer a ticket or issue from branch names, commits, or chat. If I ask for a conventional title, verify and read `../commit/SKILL.md` first (if it is missing, report the missing path and stop) and apply its 50-character Conventional format and rejection rules.

Before drafting, fetch the configured push remote (or `origin`) and check branch state and open PRs (ignore closed PRs). Stop if `HEAD` is detached, the target branch equals the current branch, the target branch does not exist, fetch fails, the local branch is behind or diverged from upstream, there are uncommitted or untracked files, several open PRs exist on the branch, or the existing open PR targets a different base. Read only `git diff <target>...HEAD`. If it is empty, stop and tell me there are no changes to publish.

Size the description from that diff using the first match: `deep` if changed files > 12, churn (additions + deletions) > 400, or distinct top-level path areas >= 4 with files >= 8, `shallow` if files <= 3 and churn <= 80, and `standard` otherwise. Write the default title in imperative sentence case, at most 60 characters, with no type prefix or trailing period. Trace every title phrase, body line, caption, and view label strictly to hunks in the diff (only explicit `Closes #N` footers and exact qualifying issue or coding ticket URLs I pasted are exempt).

Use this exact body structure with no other level-two headings:

1. Optional link header only for qualifying issue or coding ticket URLs I pasted in this request: exact URLs with labels from me or the host joined by ` | ` (links prove no motives).
2. `## Why the change`: one sentence describing the observable change the diff proves, never a product motive or conversation claim.
3. `## Special things to note`: 1 to 3 proved hazard bullets (breaks, migrations, constraints, deliberate omissions, surprising shapes, or explicit user wording), or `- None.`.
4. `## Change outline`: optional short captions beside fenced views clustered into themes, not commits. Whenever a theme benefits from a view, read `references/views.md` to choose the view and follow its fence and caption rules.
5. One blank line followed by `Closes #N` for each explicitly authorized issue, with no heading.

Apply a strict filter before adding any link header, because the header is only for individual issues or coding tickets, never general context links. Keep a pasted URL only when it is not excluded below and the URL itself clearly identifies one specific issue, bug, or coding ticket in an issue tracker, such as a GitHub issue URL (`<owner>/<repo>/issues/N` on GitHub or GitHub Enterprise, never error trackers or other services using `/issues/N`), a GitLab issue (`/-/issues/N`), a Linear issue (`/issue/<id>`), a Jira ticket (`/browse/<key>`, or a Jira board or list URL carrying `selectedIssue=<key>`), a Shortcut story, an Azure Boards work item, a Bugzilla bug, or a YouTrack issue.

Exclude pull requests, merge requests, commits, branches, source or diff links, docs, wikis, Confluence, Notion, Google Docs, Figma, Slack or chat threads, GitHub Discussions, CI runs, logs, preview deployments, monitoring dashboards, error-tracker alerts like Sentry, tracker boards, sprints, or list views without a single selected ticket ID, shortened URLs, and general web pages. Whenever a URL matches both an allowed pattern and an excluded category, the exclusion list wins. Drop every excluded, ambiguous, or opaque URL from the link header without stopping (the bare `#N` and option stop rules above still apply) instead of fetching it or guessing, and omit the link header completely when no pasted URL qualifies.

Omit tests, rollout steps, unproved motives, ticket claims, and harness footers. Keep the title imperative with no actor and the body and final report plain, impersonal, and result-focused (describe the result, not the investigation, superseded decisions, or who was wrong). Keep one kind of text per section (never mix facts, arguments, and instructions in one paragraph), use one word per action and one name per thing, place "only" and "not" next to what they change, break noun strings longer than three words, and make every "it", "this", or "they" point to one clear noun.

Write short active sentences with a named actor (under 25 words, instructions under 20, one idea each), sentence-case headings, American spelling, serial commas, straight quotes, and technical literals in code. Use periods or commas instead of em dashes, en dashes, semicolons, `(s)`, Latin abbreviations, slash pairs, or parenthetical substitutes, and use colons only before lists or examples. Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits, and the 60-character and 50-character title caps win on conflict.

Avoid addressing the reader as "you" in the PR title or body (use "you" only in an instruction to a person), and ban filler, review-session framing, `we`, `let's`, `please`, `simply`, `easy`, `quickly`, slang, `tl;dr`, exclamations, decorative bold or emojis, contrast templates ("not just X, but Y"), forced three-item lists, marketing copy, inflated copulas (`serves as`, `stands as`, `boasts`, `features`), and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Prefer `use`, `help`, `many`, and `if` over `utilize`, `facilitate`, `numerous`, and `in the event that`, and keep real uncertainty honest.

Recheck that the working tree is still clean and the diff has not moved right before publishing. If the working tree is dirty or the diff changed, return to preflight and re-draft before publishing. Push normally if upstream is missing or the local branch is ahead of upstream, fetch, and confirm upstream equals local `HEAD`. Create the PR with explicit base and head branches and the requested draft state, or update the existing open PR (if interrupted, re-preflight so you never repeat a push or create), and register the PR URL with the host's PR-link tool when available (including existing PRs when work starts). Stop on any auth, rate-limit, fetch, push, or platform error.

Read back the remote PR to verify URL, base and head branches, title, body, draft state, preserved metadata, any qualifying issue or coding ticket link header (using the exact filter above with no excluded URLs), the three headings, the one-sentence Why, Special bounds (1 to 3 bullets or `- None.`), and the exact `Closes #N` set. Allow one mutation retry on a partial API or non-body mismatch, then stop with exact field differences. For body read-back, normalize only a single trailing newline. If anything else differs (such as appended identity trailers, `Made with ...`, product marketing, or trailing blocks), update only the body once to your exact text (keeping only link headers that pass the exact filter above) and read it back again, stopping with leftover lines if differences remain.

Report whether the PR was created or updated, push status, PR URL, depth, whether body cleanup ran, and that the diff trace matched only after read-back agrees.
