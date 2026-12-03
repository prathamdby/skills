# Watch commands

Open this before the first read. Every block runs as its own shell call, so each block after the first starts by loading the state file. Replace `/path/printed/by/start` with the `WATCHDIR` value the start block printed.

## Contents

1. Start the watch
2. Save state
3. Poll and read one snapshot
4. Normalize, diff, and update counters
5. Failures, rate limits, and resuming
6. Classify failures
7. Report lines

## 1. Start the watch

```bash
umask 077
WATCHDIR="$(mktemp -d "${TMPDIR:-/tmp}/watch-pr-XXXXXX")"
TARGET=""
if [ -n "$TARGET" ]
then
  gh pr view "$TARGET" --json number,url,title,state,isDraft > "$WATCHDIR/probe.json" 2> "$WATCHDIR/probe.err"
else
  gh pr view --json number,url,title,state,isDraft > "$WATCHDIR/probe.json" 2> "$WATCHDIR/probe.err"
fi
echo "WATCHDIR=$WATCHDIR PROBE_EXIT=$?"
```

Set `TARGET` to the pull request number or URL, or leave it empty for the current branch. If `PROBE_EXIT` is not `0`, read `probe.err`, report its exact message, delete `WATCHDIR`, and stop. Never continue with an empty pull request number.

Then record the watch state. Set `GOAL` to `checks` or `merge`, and set `WATCH_SECONDS` to 1800 unless I asked for a different length, capped at 7200:

```bash
WATCHDIR=/path/printed/by/start
GOAL=checks
WATCH_SECONDS=1800
PR="$(jq -r .number "$WATCHDIR/probe.json")"
URL="$(jq -r .url "$WATCHDIR/probe.json")"
REPO="$(printf '%s' "$URL" | sed -E -e 's#^https?://[^/]+/##' -e 's#/pull/[0-9]+.*$##')"
VIEWER="$(gh api user --jq .login 2> "$WATCHDIR/viewer.err" || gh api graphql -f query='{viewer{login}}' --jq .data.viewer.login 2>> "$WATCHDIR/viewer.err")"
STARTED="$(date +%s)"
DEADLINE=$(( STARTED + WATCH_SECONDS ))
QUIET_SINCE=$STARTED
CHECKS_SINCE=$STARTED
FAILURES=0
BACKOFF=60
SLEEP=0
COMMENT_STOPS=0
echo "PR=$PR REPO=$REPO VIEWER=$VIEWER"
```

Append the save block from section 2 to this call. If `VIEWER` is empty, report `viewer.err` and stop rather than risk reporting the viewer's own comments as news. `SLEEP=0` makes the first poll read the baseline at once.

## 2. Save state

End every call that changes a value with this block:

```bash
cat > "$WATCHDIR/state.env" <<EOF
PR=$PR
REPO=$REPO
VIEWER=$VIEWER
GOAL=$GOAL
STARTED=$STARTED
DEADLINE=$DEADLINE
QUIET_SINCE=$QUIET_SINCE
CHECKS_SINCE=$CHECKS_SINCE
FAILURES=$FAILURES
BACKOFF=$BACKOFF
SLEEP=$SLEEP
COMMENT_STOPS=$COMMENT_STOPS
EOF
```

Every value is a number, a login, or `owner/repo`, so none needs quoting.

## 3. Poll and read one snapshot

Run this whole block as one call, with a timeout of `SLEEP` plus at least 120 seconds:

```bash
WATCHDIR=/path/printed/by/start
. "$WATCHDIR/state.env"
if [ $(( $(date +%s) + SLEEP )) -ge "$DEADLINE" ] && [ "$SLEEP" -gt 0 ]
then
  echo DEADLINE_PASSED
  exit 0
fi
sleep "$SLEEP"
cd "$WATCHDIR" || exit 1
rm -f failed.txt

gh pr view "$PR" -R "$REPO" \
  --json number,url,title,state,isDraft,author,baseRefName,headRefName,headRefOid,mergeable,mergeStateStatus,reviewDecision,updatedAt,closedAt,mergedAt,mergedBy,mergeCommit \
  > pr.json 2> pr.err || echo pr >> failed.txt

gh pr checks "$PR" -R "$REPO" --json name,state,bucket,link,workflow,startedAt,completedAt \
  > checks.json 2> checks.err
CHECKS_EXIT=$?
gh pr checks "$PR" -R "$REPO" --required --json name,state,bucket,link \
  > required.json 2> required.err
REQUIRED_EXIT=$?

gh api --paginate --slurp "repos/$REPO/pulls/$PR/comments?per_page=100" \
  > review-comments.json 2> review-comments.err || echo review-comments >> failed.txt
gh api --paginate --slurp "repos/$REPO/issues/$PR/comments?per_page=100" \
  > issue-comments.json 2> issue-comments.err || echo issue-comments >> failed.txt
gh api --paginate --slurp "repos/$REPO/pulls/$PR/reviews?per_page=100" \
  > reviews.json 2> reviews.err || echo reviews >> failed.txt

for f in checks required
do
  if [ "$f" = checks ]
  then
    code=$CHECKS_EXIT
  else
    code=$REQUIRED_EXIT
  fi
  if [ ! -s "$f.json" ] && grep -q 'checks reported' "$f.err"
  then
    printf '[]\n' > "$f.json"
  elif [ "$code" != 0 ] && [ "$code" != 1 ] && [ "$code" != 8 ]
  then
    echo "$f" >> failed.txt
  fi
done

for f in pr checks required review-comments issue-comments reviews
do
  if [ ! -s "$f.json" ] || ! jq empty "$f.json" 2> /dev/null
  then
    echo "$f" >> failed.txt
  fi
done

printf 'null\n' > merge-queue-removal.json
if gh api --paginate --slurp "repos/$REPO/issues/$PR/timeline?per_page=100" > timeline.json 2> timeline.err
then
  jq -c '[.[][] | select(.event == "removed_from_merge_queue")
    | select(((.reason // "") | ascii_downcase) != "merged")
    | {id, created_at, reason: (.reason // null)}] | last' \
    timeline.json > merge-queue-removal.json || printf 'null\n' > merge-queue-removal.json
fi

if [ -s failed.txt ]
then
  echo "READ_FAILED: $(sort -u failed.txt | tr '\n' ' ')"
else
  echo READ_OK
fi
```

`gh pr checks` exits `1` when a check failed and `8` when checks are pending, so both are valid reads. A pull request with no checks, or no required checks, exits `1` with empty stdout and `no checks reported` or `no required checks reported` on stderr. The block turns that into an empty list.

On `DEADLINE_PASSED`, report the timeout with the last known state and delete `WATCHDIR`. On `READ_FAILED`, go to section 5 and do not normalize. A failed timeline read keeps the null merge queue value, because merge queue news is optional.

Never combine `--paginate` with `--jq` on `gh api`. It prints one document per page and breaks on page two. Slurp first, then run jq on the file.

## 4. Normalize, diff, and update counters

Run this as one call after `READ_OK`:

```bash
WATCHDIR=/path/printed/by/start
. "$WATCHDIR/state.env"
cd "$WATCHDIR" || exit 1

jq -n -cS \
  --slurpfile pr pr.json \
  --slurpfile checks checks.json \
  --slurpfile required required.json \
  --slurpfile reviewComments review-comments.json \
  --slurpfile issueComments issue-comments.json \
  --slurpfile reviews reviews.json \
  --slurpfile mergeQueue merge-queue-removal.json \
  '{
    pr: ($pr[0] | {
      number, url, title, state, isDraft, headRefOid, mergeable, mergeStateStatus,
      reviewDecision, closedAt, mergedAt, baseRefName,
      mergedBy: (.mergedBy.login // null),
      mergeCommit: (.mergeCommit.oid // null),
      mergeQueueRemoval: ($mergeQueue[0] // null)
    }),
    checks: ($checks[0] | map({name, state, bucket, link}) | sort_by(.name)),
    required: ($required[0] | map({name, state, bucket, link}) | sort_by(.name)),
    reviewComments: ((($reviewComments[0] // []) | add // []) | map({
      kind: "review-comment", id, login: (.user.login // "ghost"), body: (.body // ""),
      path, line, created_at, updated_at, html_url, in_reply_to_id
    }) | sort_by(.id)),
    issueComments: ((($issueComments[0] // []) | add // []) | map({
      kind: "issue-comment", id, login: (.user.login // "ghost"), body: (.body // ""),
      created_at, updated_at, html_url
    }) | sort_by(.id)),
    reviews: ((($reviews[0] // []) | add // []) | map({
      kind: "review", id, login: (.user.login // "ghost"), state, body: (.body // ""),
      submitted_at, html_url
    }) | sort_by(.id))
  }' > latest.json || exit 1

if [ ! -f previous.json ]
then
  cp latest.json previous.json
  echo BASELINE
fi

jq -n --slurpfile prev previous.json --slurpfile cur latest.json '
  $prev[0].pr as $old |
  $cur[0].pr | to_entries |
  map(select($old[.key] != .value)) |
  map({field: .key, from: $old[.key], to: .value})
' > pr-changes.json

jq -n --arg viewer "$VIEWER" --slurpfile prev previous.json --slurpfile cur latest.json '
  def items($s): ($s[0].reviewComments + $s[0].issueComments + $s[0].reviews);
  def keyed($s): (items($s) | map({key: (.kind + ":" + (.id | tostring)), value: .}) | from_entries);
  def snippet:
    (.body // "")
    | gsub("<!--[\\s\\S]*?-->"; " ")
    | gsub("<[^>]+>"; " ")
    | gsub("\\s+"; " ")
    | sub("^\\s+"; "")
    | sub("\\s+$"; "")
    | .[0:200];
  keyed($prev) as $old |
  items($cur) |
  map(. + {previous: ($old[(.kind + ":" + (.id | tostring))] // null)}) |
  map(select(
    .previous == null or
    (.body != .previous.body) or
    ((.updated_at // .submitted_at // "") > (.previous.updated_at // .previous.submitted_at // ""))
  )) |
  map(select(.login != $viewer)) |
  map(select(
    ((.login | ascii_downcase | sub("\\[bot\\]$"; "")) != "coderabbitai") or
    ((snippet | test("Actions? performed|Review triggered"; "i")) | not)
  )) |
  map(select(
    (snippet | length) > 0 or
    (.kind == "review" and (.state == "APPROVED" or .state == "CHANGES_REQUESTED" or .state == "DISMISSED"))
  )) |
  map(select(.kind != "review" or .state != "PENDING")) |
  map({kind, id, login, path, line, state, html_url, snippet: snippet})
' > new-comments.json

jq -n --slurpfile prev previous.json --slurpfile cur latest.json '
  ($prev[0].pr.headRefOid != $cur[0].pr.headRefOid) as $moved |
  (if $moved then {} else ($prev[0].checks | map({key: .name, value: .}) | from_entries) end) as $old |
  $cur[0].checks |
  map(select($old[.name] == null or $old[.name].state != .state or $old[.name].bucket != .bucket)) |
  map({name, state, bucket, link, was: ($old[.name].state // null), new_name: ($old[.name] == null)})
' > check-changes.json

jq -c '
  (if (.required | length) > 0 then .required else .checks end) as $g |
  {
    gate: (if (.required | length) > 0 then "required" else "all" end),
    total: ($g | length),
    passed: ($g | map(select(.bucket == "pass" or .bucket == "skipping")) | length),
    failed: ($g | map(select((.bucket == "fail" or .bucket == "cancel") and .state != "ACTION_REQUIRED")) | map({name, link})),
    approval: ($g | map(select(.state == "ACTION_REQUIRED")) | map({name, link})),
    running: ($g | map(select(.bucket == "pending")) | length)
  } | . + {finished: (.total > 0 and .running == 0 and (.approval | length) == 0)}
' latest.json > gate.json

NOW="$(date +%s)"
FAILURES=0
BACKOFF=60
CHANGED="$(jq -n --slurpfile a pr-changes.json --slurpfile b new-comments.json --slurpfile c check-changes.json '$a[0] + $b[0] + $c[0] | length')"
if [ "$CHANGED" -gt 0 ]
then
  QUIET_SINCE=$NOW
fi
if jq -e 'any(.[]; .field == "headRefOid")' pr-changes.json > /dev/null
then
  CHECKS_SINCE=$NOW
fi
if [ $(( NOW - QUIET_SINCE )) -ge 900 ]
then
  SLEEP=300
else
  SLEEP=120
fi
if jq -e '.checks | length == 0' latest.json > /dev/null && [ $(( NOW - CHECKS_SINCE )) -ge 900 ]
then
  echo NO_CHECKS_TIMEOUT
fi
mv latest.json previous.json

echo "pr-changes: $(jq -c . pr-changes.json)"
echo "new-comments: $(jq -c . new-comments.json)"
echo "check-changes: $(jq -c . check-changes.json)"
echo "gate: $(jq -c . gate.json)"
echo "state: $(jq -c '.pr | {state, isDraft, mergeable, mergeStateStatus, reviewDecision, headRefOid}' previous.json)"
```

Append the save block from section 2 to this call. The diff files keep this poll's changes, so advancing the baseline before the report is safe.

On `BASELINE`, the three change lists are empty. Apply the baseline rules from `SKILL.md` to `gate` and `state`. On later polls, apply the stop rules to the printed lists, the gate, and `NO_CHECKS_TIMEOUT`.

Read the gate as follows. `finished` with a nonempty `failed` list is a failed gate. `finished` with an empty `failed` list is a passed gate. A nonempty `approval` list is an approval wait. If any `check-changes` entry has `new_name` set to `true`, wait one more poll before stopping for a finished gate.

Ignore a `mergeable` or `mergeStateStatus` change to or from `UNKNOWN`. Report `CONFLICTING` or `DIRTY` as a conflict, `BEHIND` as a required rebase, and a change from `CONFLICTING` to `MERGEABLE` as a resolved conflict. A `mergeQueueRemoval` change with a new `id` is a merge queue removal.

The CodeRabbit filter drops CodeRabbit's acknowledgments. Keep a comment with an empty body only when it is a review with state `APPROVED`, `CHANGES_REQUESTED`, or `DISMISSED`, because those carry a verdict. A review in state `PENDING` is unfinished and is not news.

## 5. Failures, rate limits, and resuming

After `READ_FAILED`, classify the named `.err` files with section 6. For a transient failure, count it and back off in one call:

```bash
WATCHDIR=/path/printed/by/start
. "$WATCHDIR/state.env"
FAILURES=$(( FAILURES + 1 ))
SLEEP=$BACKOFF
BACKOFF=$(( BACKOFF * 2 ))
if [ "$BACKOFF" -gt 900 ]
then
  BACKOFF=900
fi
echo "FAILURES=$FAILURES SLEEP=$SLEEP"
```

Append the save block. At `FAILURES=8`, stop and report the last exact error. Otherwise run the poll block again, which sleeps for the backoff.

For a rate limit, wait for the reset of each exhausted limit and do not count a failure. A secondary rate limit leaves both limits with calls remaining, so wait 60 seconds:

```bash
WATCHDIR=/path/printed/by/start
. "$WATCHDIR/state.env"
RESET="$(gh api rate_limit --jq '[.resources.core, .resources.graphql] | map(select(.remaining == 0) | .reset) | max // 0')"
if [ "$RESET" -gt 0 ]
then
  SLEEP=$(( RESET - $(date +%s) + 5 ))
else
  SLEEP=60
fi
if [ "$SLEEP" -lt 5 ]
then
  SLEEP=5
fi
echo "SLEEP=$SLEEP"
```

Append the save block. If the reset falls past the deadline, stop and report the rate limit instead.

To resume after a comment-only stop, reload the state and open a new window:

```bash
WATCHDIR=/path/printed/by/start
. "$WATCHDIR/state.env"
COMMENT_STOPS=$(( COMMENT_STOPS + 1 ))
NOW="$(date +%s)"
DEADLINE=$(( NOW + 1800 ))
QUIET_SINCE=$NOW
SLEEP=120
echo "COMMENT_STOPS=$COMMENT_STOPS"
```

Append the save block. At `COMMENT_STOPS=10`, report that the comment limit is reached, delete `WATCHDIR`, and stop. When a stop includes check, merge state, or head news, set `COMMENT_STOPS=0` before saving.

When the watch ends for good, delete its directory:

```bash
rm -rf /path/printed/by/start
```

## 6. Classify failures

Read each named `.err` file and match the first case that fits:

- `HTTP 401`, `Bad credentials`, or `authentication failed`: stop and report the auth failure.
- `HTTP 403` without `rate limit`: stop and report the permission failure.
- `API rate limit exceeded`, `secondary rate limit`, or `HTTP 429`: wait for the reset and retry.
- `HTTP 404`, `Could not resolve to a`, or `no pull requests found`: stop and report the missing pull request or repository.
- `HTTP 5`, `timeout`, `connection reset`, `TLS`, or `temporary failure`: retry with backoff.
- Anything else: stop and report the exact stderr. Do not guess.

Never print tokens, `Authorization` headers, or signed URLs. A red check or an open review is a successful read, not a tool failure.

## 7. Report lines

Start every report with `PR #N (URL): ` and a short summary of the changes. Use these exact bullet lines, filling in real values:

- Head: `- Head: new commits, now abc1234.`
- Checks failed: `- Checks: 4 passed, 1 failed: unit (link).`
- Checks passed: `- Checks: all 5 required checks passed.` Say `checks` instead of `required checks` when the gate is every check.
- Rerun: `- Checks: unit is running again.`
- Approval wait: `- Checks: deploy waits for workflow approval (link).`
- No checks: `- Checks: no checks reported 15 minutes after the watch started.`
- Review decision: `- Review: approved by @alice (link).`, `- Review: changes requested by @alice (link).`, or `- Review: review required again.`
- Merge state: `- Merge state: conflicting with main.`, `- Merge state: behind main, rebase needed.`, or `- Merge state: conflict resolved.`
- Merge queue: `- Merge queue: removed from the queue (reason).`
- Inline comment: `- Comment: @bob on src/api.ts line 42: "snippet" (link).`
- Conversation comment: `- Comment: @bob: "snippet" (link).`
- Draft: `- Draft: ready for review.` or `- Draft: converted to draft.`
- Merged: `- Lifecycle: merged into main by @carol as abc1234.`
- Closed: `- Lifecycle: closed without merging.`

End a stopped watch with `Watching stopped: ` and the reason, such as `checks failed`, `checks passed`, `review changed`, `merged`, `closed`, `no checks reported`, or `8 reads failed in a row. Last error: "exact stderr".` Add `Handing off to fix-pr.` only when I asked you to fix.
