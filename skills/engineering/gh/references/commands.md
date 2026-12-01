# Deterministic GitHub CLI command recipes

Open this when executing any GitHub snapshot, discussion fetch, CI drilldown, log download, or PR reply so every run uses the exact same commands, query parameters, pagination, and fallbacks.

## Contents

1. Shared setup
2. PR snapshot (and split fallback)
3. PR discussions and review threads
4. CI checks, annotations, and job logs
5. Posting one PR reply (with duplicate-safe fallback)

## 1. Shared setup

Confirm auth, create a private working directory, and resolve `OWNER`, `NAME`, and `REPO` when omitted (resolve `PR` only for PR-bound work when no PR number or URL is given):

```bash
umask 077
WORKDIR="$(mktemp -d "${TMPDIR:-/tmp}/gh-work-XXXXXX")"
chmod 700 "$WORKDIR"
gh auth status
REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
OWNER="${REPO%%/*}"
NAME="${REPO#*/}"
# PR-bound work only (skip when listing runs, inspecting a run ID directly, or querying non-PR records):
PR="$(gh pr view --json number --jq .number)"
```

Skip `PR` resolution when listing runs, inspecting a given Actions run ID directly, or querying non-PR records. When targeting another repo with `-R "$REPO"` for PR-bound work, pass an explicit PR number instead of bare `gh pr view`. When a PR URL is given, parse `OWNER`, `NAME`, `REPO`, and `PR` from the URL directly. Remember `gh api` has no `-R` flag, so always substitute literal `repos/$REPO/...` paths. Clean up `"$WORKDIR"` when done (keep any cited CI log path in `$LOGDIR`).

## 2. PR snapshot (and split fallback)

Run the combined GraphQL snapshot first:

```bash
gh api graphql \
  -f owner="$OWNER" -f name="$NAME" -F number="$PR" \
  -f query='
query PrSnapshot($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      number title state isDraft author { login } url createdAt
      baseRefName headRefName headRefOid mergeable mergeStateStatus
      reviewDecision additions deletions changedFiles body
      files(first: 50) {
        nodes { path additions deletions }
        pageInfo { hasNextPage endCursor }
      }
      reviews(last: 50) { nodes { author { login } state } }
      comments(last: 5) { nodes { author { login } createdAt body } }
      reviewThreads(first: 100) {
        pageInfo { hasNextPage }
        nodes { isResolved }
      }
      commits(last: 1) {
        nodes {
          commit {
            statusCheckRollup {
              contexts(first: 100) {
                nodes {
                  __typename
                  ... on CheckRun { name status conclusion }
                  ... on StatusContext { context state }
                }
              }
            }
          }
        }
      }
    }
  }
}'
```

For full file lists in JSON mode when `files.pageInfo.hasNextPage` is true, run `gh api --paginate --slurp "repos/$REPO/pulls/$PR/files?per_page=100"` and flatten the outer array of page arrays (or repeat the `files(first: 100, after: $cursor)` query until `hasNextPage` is false). Compute `reviewsLatest` by keeping each author's latest review where `state != "PENDING"`. Note if `files` or `reviewThreads` is capped.

If GraphQL fails with complexity, timeout, or 5xx, run these three split fallback commands instead:

```bash
gh pr view "$PR" -R "$REPO" --json number,title,state,isDraft,author,url,createdAt,baseRefName,headRefName,headRefOid,mergeable,mergeStateStatus,reviewDecision,additions,deletions,changedFiles,files,reviews,comments,body
gh pr checks "$PR" -R "$REPO" --json name,state,bucket
gh api graphql -f owner="$OWNER" -f name="$NAME" -F number="$PR" -f query='
query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviewThreads(first: 100) { pageInfo { hasNextPage } nodes { isResolved } }
    }
  }
}'
```

For `gh pr checks`, treat exit codes `1` (failing) and `8` (pending) as valid stdout, and treat `"no checks reported"` as an empty list `[]`.

## 3. PR discussions and review threads

`gh api graphql --paginate` only advances one top-level `$endCursor` connection, so it cannot paginate nested `reviewThreads.comments` or backward `last: 50` cursors in one call. Run the main threads loop first (passing `$cursor` forward until `reviewThreads.pageInfo.hasNextPage` is false, with `withConvo=true` on page 1 and `false` afterward):

```bash
THREADS_QUERY='
query PrThreads($owner: String!, $name: String!, $number: Int!, $cursor: String, $withConvo: Boolean!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviews(last: 50) @include(if: $withConvo) {
        pageInfo { hasPreviousPage startCursor }
        nodes { id databaseId url author { login } state submittedAt body }
      }
      comments(last: 50) @include(if: $withConvo) {
        pageInfo { hasPreviousPage startCursor }
        nodes { id databaseId url author { login } createdAt body }
      }
      reviewThreads(first: 100, after: $cursor) {
        totalCount
        pageInfo { hasNextPage endCursor }
        nodes {
          id isResolved isOutdated path line originalLine
          comments(first: 100) {
            pageInfo { hasNextPage endCursor }
            nodes { id databaseId url author { login } createdAt body }
          }
        }
      }
    }
  }
}'

gh api graphql \
  -f owner="$OWNER" -f name="$NAME" -F number="$PR" -F withConvo=true \
  -f query="$THREADS_QUERY"
```

While `reviewThreads.pageInfo.hasNextPage` is true, set `CURSOR` to the previous page's `endCursor` and run this continuation with the same `THREADS_QUERY`:

```bash
gh api graphql \
  -f owner="$OWNER" -f name="$NAME" -F number="$PR" -F withConvo=false \
  -f cursor="$CURSOR" -f query="$THREADS_QUERY"
```

When complete coverage is needed:

- For every thread where `comments.pageInfo.hasNextPage` is true, loop forward with `after: $cursor` until false:

```bash
gh api graphql -f id="$THREAD_ID" -f cursor="$CURSOR" -f query='
query ThreadComments($id: ID!, $cursor: String!) {
  node(id: $id) {
    ... on PullRequestReviewThread {
      comments(first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes { id databaseId url author { login } createdAt body }
      }
    }
  }
}'
```

- If `reviews.pageInfo.hasPreviousPage` is true, loop backward passing `$BEFORE` from `startCursor` until `hasPreviousPage` is false:

```bash
gh api graphql -f owner="$OWNER" -f name="$NAME" -F number="$PR" -f before="$BEFORE" -f query='
query PrReviewsPage($owner: String!, $name: String!, $number: Int!, $before: String!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviews(last: 50, before: $before) {
        pageInfo { hasPreviousPage startCursor }
        nodes { id databaseId url author { login } state submittedAt body }
      }
    }
  }
}'
```

- If `comments.pageInfo.hasPreviousPage` is true, loop backward passing `$BEFORE` from `startCursor` until `hasPreviousPage` is false:

```bash
gh api graphql -f owner="$OWNER" -f name="$NAME" -F number="$PR" -f before="$BEFORE" -f query='
query PrCommentsPage($owner: String!, $name: String!, $number: Int!, $before: String!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      comments(last: 50, before: $before) {
        pageInfo { hasPreviousPage startCursor }
        nodes { id databaseId url author { login } createdAt body }
      }
    }
  }
}'
```

- For exhaustive feedback audits (always required by `fix-pr`), also paginate REST review comments with `--slurp`, flatten the outer array of page arrays (`[item for page in pages for item in page]`), and rebuild `in_reply_to_id` chains so any root missing from GraphQL is caught:

```bash
gh api --paginate --slurp "repos/$REPO/pulls/$PR/comments?per_page=100" > "$WORKDIR/rest-comments.json"
```

Drop reviews with `state == "PENDING"` or empty body. Track each thread's root comment `databaseId` and `url` from `comments.nodes[0]`. If any page fails or any `hasNextPage` or `hasPreviousPage` remains true, mark the result incomplete and report what was capped.

## 4. CI checks, annotations, and job logs

List recent runs when browsing:

```bash
gh run list -R "$REPO" --limit 10 --json databaseId,workflowName,displayTitle,event,status,conclusion,createdAt
```

Add `--workflow "$WORKFLOW"` when filtering by workflow.

For a known head SHA, always pass `filter=latest&per_page=100` so old re-run failures are excluded, and also fetch commit statuses for legacy `StatusContext` entries. Pass `--slurp` on both calls and flatten `check_runs` across pages (`[r for p in pages for r in p["check_runs"]]`) and `statuses` across pages (`[s for p in pages for s in p["statuses"]]`):

```bash
gh api --paginate --slurp "repos/$REPO/commits/$SHA/check-runs?per_page=100&filter=latest" > "$WORKDIR/check-runs.json"
gh api --paginate --slurp "repos/$REPO/commits/$SHA/status?per_page=100" > "$WORKDIR/commit-status.json"
```

Without a known head SHA, inspect PR checks with `gh pr checks "$PR" -R "$REPO" --json name,state,bucket,link` (treating exit `1`, exit `8`, and `"no checks reported"` as valid).

Extract Actions run IDs from `/actions/runs/<runId>` in either `html_url` or `details_url` on REST check runs (or `link` on `gh pr checks`). Checks without that link are external checks. Inspect each failing run, reading `jobs[].databaseId` (used as `$JOB_DB_ID` below) and `jobs[].steps[]` for failed jobs and steps:

```bash
gh run view "$RUN_ID" -R "$REPO" --json jobs,workflowName,conclusion,url
```

If a run is deleted or expired, record the error for that run and continue checking the rest. If a failed run has zero failing jobs, report a workflow-level startup or config failure.

For any failing or annotated check run (both GitHub Actions `jobs[].databaseId` and non-Actions `check_runs[].id` where `output.annotations_count > 0`), fetch its annotations into `"$WORKDIR"` or `"$LOGDIR"` and flatten the slurped array of page arrays. For each failing GitHub Actions job (`$JOB_DB_ID`), also download its raw log under `umask 077` directly to a private temp file (never forward a GitHub token to a redirected blob URL):

```bash
umask 077
LOGDIR="$(mktemp -d "${TMPDIR:-/tmp}/gh-ci-XXXXXX")"
chmod 700 "$LOGDIR"
# Works for both Actions jobs[].databaseId and non-Actions check_runs[].id:
gh api --paginate --slurp "repos/$REPO/check-runs/$CHECK_RUN_ID/annotations?per_page=100" > "$LOGDIR/$CHECK_RUN_ID-annotations.json"
# GitHub Actions jobs only:
if gh api --allow-escape-sequences "repos/$REPO/actions/jobs/$JOB_DB_ID/logs" > "$LOGDIR/$JOB_DB_ID.raw" 2> "$LOGDIR/$JOB_DB_ID.err"; then
  chmod 600 "$LOGDIR/$JOB_DB_ID.raw"
  rm -f "$LOGDIR/$JOB_DB_ID.err"
else
  rm -f "$LOGDIR/$JOB_DB_ID.raw"
  # Inspect "$LOGDIR/$JOB_DB_ID.err": 404 means "log not available yet (job still running)".
fi
```

Convert `.raw` only when the log download succeeded (do not convert on error). If `"$LOGDIR/$JOB_DB_ID.err"` reports `404`, report `"log not available yet (job still running)"` and continue. On success, if the first two bytes of `.raw` are `PK` (`0x50 0x4b`), extract all archive files with `unzip -p` (or Python `zipfile`) into `"$LOGDIR/$JOB_DB_ID.log"` (`chmod 600`) and delete `.raw`. Otherwise rename `.raw` to `.log`. Extract focused snippets around `##[error]` or failure markers, and cite the saved `.log` path.

When required versus optional check classification matters, query the effective branch rules for `$BASE` and cross-check `gh pr checks --required` (note that summary `repos/$REPO/rulesets` omits `rules` and `required_status_checks`, so inspect a specific ruleset via `repos/$REPO/rulesets/$RULESET_ID` or classic protection via `repos/$REPO/branches/$BASE/protection` if needed):

```bash
gh api "repos/$REPO/rules/branches/$BASE"
gh pr checks "$PR" -R "$REPO" --required --json name,state,bucket
```

Treat exit `1` (failing), exit `8` (pending), and `"no required checks reported"` on `gh pr checks --required` the same as standard `gh pr checks`.

## 5. Posting one PR reply (with duplicate-safe fallback)

Write the non-empty reply body to `"$WORKDIR/reply.md"` under `umask 077`, and pass `-F body=@"$WORKDIR/reply.md"` (or JSON via `--input -`) on `gh api` so quotes, backticks, and `$` stay literal. Never pass `--body-file` to `gh api` (that flag belongs to `gh pr` commands).

For a main conversation comment:

```bash
gh api -X POST "repos/$REPO/issues/$PR/comments" -F body=@"$WORKDIR/reply.md"
```

For an inline review thread reply, first extract the positive integer `COMMENT_ID` from a raw integer, `discussion_r<N>`, `#discussion_r<N>`, or `/pulls/comments/<N>` URL:

1. Resolve the comment to its thread root:

```bash
gh api "repos/$REPO/pulls/comments/$COMMENT_ID"
```

Set `ROOT_ID` to `in_reply_to_id` if present, otherwise `id` (if `id` is missing, treat this as an inline reply failure).

2. Post the reply once to the root comment:

```bash
gh api -X POST "repos/$REPO/pulls/$PR/comments/$ROOT_ID/replies" -F body=@"$WORKDIR/reply.md"
```

3. If step 1 (`GET`) or step 2 (`POST`) fails, never retry inline. Run `gh api --paginate --slurp "repos/$REPO/pulls/$PR/comments?per_page=100"` and flatten the slurped page arrays:
   - If step 1 failed, find the comment with `id == COMMENT_ID` to determine `ROOT_ID = in_reply_to_id ?? id` (falling back to `COMMENT_ID`).
   - Check whether any comment already has `in_reply_to_id == ROOT_ID` and exact matching `body`. If yes, treat the reply as posted and return its `html_url` without duplicating.
   - If the paginated lookup itself fails, stop and tell the caller to verify the thread manually before posting anywhere else.
   - If the lookup succeeds and confirms the reply is absent, report the original error and tell the caller to post that same body on the main PR conversation (`issues/$PR/comments`). Do not silently post the fallback unless the caller instructs it.

Always cite the returned `html_url` as proof of posting.
