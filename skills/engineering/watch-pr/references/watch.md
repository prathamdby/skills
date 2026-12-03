# PR watch recipes

Open this on every tick. It holds the queries, state file, change rules, messages, and scheduling steps the watch needs.

## Contents

1. State file
2. Fingerprint query
3. When a full read is due
4. Full read queries
5. Classifying checks
6. Change rules
7. Update and end messages
8. Scheduling

## 1. State file

Keep one file per PR at `~/.pr-watch/<owner>-<name>-<number>.json` with `~` expanded to an absolute path. Create the directory with `mkdir -p` and `chmod 700`, write the file to `<path>.tmp` with `umask 077`, then `mv` it over the real path. Read it with Python or `jq`, never by hand.

```json
{
  "url": "https://github.com/OWNER/NAME/pull/12",
  "repo": "OWNER/NAME",
  "number": 12,
  "viewer": "login",
  "until": "checks",
  "fix": true,
  "push": true,
  "reply": true,
  "headSha": "",
  "failedChecks": [],
  "passed": false,
  "finishedAnnounced": false,
  "approvalAnnounced": false,
  "noChecksAnnounced": false,
  "checksAwaitedSince": "2026-01-01T00:00:00Z",
  "remarksThrough": "2026-01-01T00:00:00Z",
  "remarkIds": [],
  "conflicting": false,
  "rebaseRequired": false,
  "mergeQueueRemovalId": null,
  "wakes": 0,
  "readFailures": 0,
  "fingerprint": null,
  "lastFullReadAt": null,
  "lastReadInFlight": false,
  "tickStartedAt": null,
  "scheduleId": null,
  "ended": null
}
```

Set `remarksThrough` to the baseline time on a fresh watch. When an `ended` file exists and I watch the PR again, keep its `remarksThrough` and `remarkIds`, reset every other field from the new baseline, and set `ended` to `null`. Set `ended` to an object with `at` and `reason` when the watch ends.

Treat `tickStartedAt` as the lock. If it is set and less than 10 minutes old, skip the tick. Otherwise set it to now before reading, and set it back to `null` when the tick ends, even after an error.

## 2. Fingerprint query

Run this cheap query first on every tick. Pass `mergeQueue=true` only when the host is `github.com`.

```bash
gh api graphql \
  -f owner="$OWNER" -f name="$NAME" -F number="$PR" -F mergeQueue=true \
  -f query='
query WatchFingerprint($owner: String!, $name: String!, $number: Int!, $mergeQueue: Boolean!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      state
      mergeable
      headRefOid
      comments(first: 100, orderBy: { field: UPDATED_AT, direction: DESC }) {
        totalCount
        nodes { lastEditedAt }
      }
      reviews(last: 100) { totalCount nodes { lastEditedAt } }
      reviewThreads { totalCount }
      mergeQueueRemovals: timelineItems(itemTypes: [REMOVED_FROM_MERGE_QUEUE_EVENT]) @include(if: $mergeQueue) {
        filteredCount
      }
      commits(last: 1) {
        nodes {
          commit {
            statusCheckRollup {
              contexts {
                checkRunCountsByState { state count }
                statusContextCountsByState { state count }
              }
            }
          }
        }
      }
    }
  }
}'
```

Build the fingerprint as one string joining `state`, `mergeable`, `headRefOid`, the sorted check run counts, the sorted status counts, the merge queue removal count, the comment `totalCount` and newest `lastEditedAt`, the review `totalCount` and newest `lastEditedAt`, and the review thread `totalCount`. Store it in `fingerprint`.

## 3. When a full read is due

Run the full read when any of these hold:

- The tick is the first tick of a watch.
- The fingerprint differs from the saved one.
- `lastReadInFlight` is true, which means the last full read saw pending checks or `UNKNOWN` mergeability.
- The last full read left comments incomplete.
- `checksAwaitedSince` is more than 15 minutes old, no checks have reported, and `noChecksAnnounced` is false.
- `lastFullReadAt` is more than 30 minutes old. The fingerprint misses edits inside review threads, so this catches them.
- The fingerprint query failed.

Otherwise the tick is quiet. Save the state, report one quiet line, and schedule the next tick.

Classify every `gh` error before counting it. Treat HTTP `429`, `403` with `x-ratelimit-remaining: 0`, GraphQL `RATE_LIMITED`, `secondary rate limit`, `abuse detection`, timeouts, and network errors as a skipped tick that leaves `readFailures` unchanged. Count any other failed read in `readFailures`, and reset it to `0` after a successful full read.

## 4. Full read queries

Read the PR details and checks with this query. Page the checks forward with `after` while `hasNextPage` is true, keeping every page. If `timelineItems` or `isRequired` errors on the host, drop that field, skip merge queue tracking, and treat all checks as the gate.

```bash
gh api graphql \
  -f owner="$OWNER" -f name="$NAME" -F number="$PR" \
  -f query='
query WatchDetail($owner: String!, $name: String!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      number url state isDraft mergeable mergeStateStatus headRefOid baseRefName
      mergedBy { login }
      mergeCommit { oid }
      timelineItems(last: 1, itemTypes: [REMOVED_FROM_MERGE_QUEUE_EVENT]) {
        nodes { ... on RemovedFromMergeQueueEvent { id reason createdAt } }
      }
      commits(last: 1) {
        nodes {
          commit {
            statusCheckRollup {
              contexts(first: 100, after: $after) {
                pageInfo { hasNextPage endCursor }
                nodes {
                  __typename
                  ... on CheckRun {
                    name status conclusion detailsUrl
                    isRequired(pullRequestNumber: $number)
                  }
                  ... on StatusContext {
                    context state targetUrl
                    isRequired(pullRequestNumber: $number)
                  }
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

Read conversation comments newest first. Page forward with `after` only while the last node on the page has `updatedAt` after `remarksThrough`.

```bash
gh api graphql \
  -f owner="$OWNER" -f name="$NAME" -F number="$PR" \
  -f query='
query WatchComments($owner: String!, $name: String!, $number: Int!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      comments(first: 100, after: $after, orderBy: { field: UPDATED_AT, direction: DESC }) {
        pageInfo { hasNextPage endCursor }
        nodes { id url createdAt updatedAt lastEditedAt isMinimized author { login } body }
      }
    }
  }
}'
```

Read reviews newest last. Page backward with `before` while `hasPreviousPage` is true and the first node on the page was submitted after `remarksThrough`.

```bash
gh api graphql \
  -f owner="$OWNER" -f name="$NAME" -F number="$PR" \
  -f query='
query WatchReviews($owner: String!, $name: String!, $number: Int!, $before: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviews(last: 100, before: $before) {
        pageInfo { hasPreviousPage startCursor }
        nodes { id url state submittedAt lastEditedAt author { login } body }
      }
    }
  }
}'
```

Read review threads with the threads loop in `../../gh/references/commands.md` section 3, through the last thread page and the last nested comment page. Add `lastEditedAt` to every comment node, and keep each thread's `path` and `isResolved`.

Mark comments incomplete when any of these pages fails or stays capped. Incomplete comments never advance `remarksThrough`, and the next tick must do a full read.

## 5. Classifying checks

Name each check by `name` for `CheckRun` and `context` for `StatusContext`. Map every check to one bucket:

- `pending`: `CheckRun` status other than `COMPLETED`, or `StatusContext` state `PENDING` or `EXPECTED`.
- `approval`: `CheckRun` conclusion `ACTION_REQUIRED`.
- `fail`: `CheckRun` conclusion `FAILURE`, `TIMED_OUT`, `CANCELLED`, or `STARTUP_FAILURE`, or `StatusContext` state `FAILURE` or `ERROR`.
- `pass`: `CheckRun` conclusion `SUCCESS`, `NEUTRAL`, or `SKIPPED`, or `StatusContext` state `SUCCESS`.

The gate is every check with `isRequired: true`. If no check is required, the gate is every check. The gate passes when every gate check is `pass`. The gate is finished when no gate check is `pending` or `approval`.

## 6. Change rules

Apply these rules in order and collect one list of changes. Never report anything on the first tick, and only record state there.

1. Head moved: when `headRefOid` differs from `headSha`, set `headSha`, clear `failedChecks`, set `passed`, `finishedAnnounced`, `approvalAnnounced`, and `noChecksAnnounced` to false, and set `checksAwaitedSince` to now.
2. Checks failed: report every `fail` check whose name is not in `failedChecks`, then set `failedChecks` to all current `fail` names.
3. Checks passed: when the gate passes and `passed` is false, report it once with the gate size and whether the gate is required checks, then set `passed` to true.
4. Checks finished with failures: when every check is finished, some still fail, `failedChecks` was not empty before this tick, and `finishedAnnounced` is false, report the pass count and failing names once, then set `finishedAnnounced` to true.
5. Waiting for approval: when any check is `approval` and `approvalAnnounced` is false, report the names once, then set `approvalAnnounced` to true.
6. No checks: when zero checks exist, `checksAwaitedSince` is more than 15 minutes old, and `noChecksAnnounced` is false, report it once, then set `noChecksAnnounced` to true.
7. New comments: a comment, review, or review thread comment is new when its time is after `remarksThrough`, or equal to it with an ID missing from `remarkIds`. Its time is `lastEditedAt` when set, otherwise `submittedAt` for reviews and `createdAt` for comments. Skip empty bodies, minimized comments, items written by `viewer`, `PENDING` reviews, and bot acknowledgements that only say a review was triggered. When comments are complete, set `remarksThrough` to the newest time seen and `remarkIds` to the IDs carrying exactly that time.
8. Conflict: when `mergeable` is `CONFLICTING` and `conflicting` is false, report it and set `conflicting` to true. Set it to false on `MERGEABLE`. Leave it alone on `UNKNOWN`.
9. Rebase needed: when `mergeStateStatus` is `BEHIND` and `rebaseRequired` is false, report it and set `rebaseRequired` to true. Set it to false on any other status.
10. Merge queue removal: when the latest removal event ID differs from `mergeQueueRemovalId`, set the new ID and report it unless its `reason` mentions a merge.

Update `wakes` after the rules. Add 1 when the only change is new comments, and reset it to `0` when any other change is reported. Set `lastReadInFlight` to true when any check is `pending` or `mergeable` is `UNKNOWN`. Set `lastFullReadAt` to now.

Check the end conditions after saving:

- `state` is `MERGED` or `CLOSED`: end with the merged or closed message.
- `wakes` reached 10: end with the comment limit message.
- `readFailures` reached 8: end with the read failure message.
- `until` is `checks`, the gate is finished, and this tick ran no `fix-pr` push: end with the checks settled message.

## 7. Update and end messages

Start every update with this header, then one line per change in the order of the rules above:

```text
Update on pull request #<number> (<url>):
- Checks failed on <sha7>: <name>, <name>.
- Every check finished on <sha7>: <passed> passed, <failing count> still failing: <name>, <name>.
- Checks on <sha7> wait for approval or action from a maintainer: <name>.
- All <count> <required >checks passed on <sha7>.
- <count> new comments:
  - <login> on <path>: "<snippet>" <url>
- No checks reported on <sha7> after <minutes> minutes. None may be configured for this change.
- The branch now conflicts with <base>.
- The branch requires a rebase onto <base>.
- The PR left the merge queue without merging: <reason>.
```

Write `check` instead of `checks` and `comment` instead of `comments` when the count is 1. Drop ` on <path>` for comments without a path. Show at most 10 names or comments per line, then `and <n> more`. Build each snippet from the body with HTML comments and tags removed and whitespace collapsed, cut to 200 characters.

End messages:

```text
Pull request #<number> (<url>) was merged into <base> by <login> as <sha7>, so the watch stopped.
Pull request #<number> (<url>) was closed without merging, so the watch stopped. Watch it again if it reopens.
The watch on pull request #<number> (<url>) stopped after 10 comment-only updates in a row. Watch it again to continue.
The watch on pull request #<number> (<url>) stopped after 8 failed reads in a row. Check the PR and watch it again only if it is still open.
Checks settled on pull request #<number> (<url>) at <sha7>: <gate result>, so the watch stopped.
The watch on pull request #<number> (<url>) stopped on request.
```

Write `<gate result>` as `all <count> passed` or `<count> still failing: <name>, <name>`.

## 8. Scheduling

Look for a host tool that runs a prompt again later, such as a recurring loop tool, a `/loop` command, or a wake-up tool. Create one recurring task every 2 minutes when the host supports recurrence. Otherwise schedule one wake-up 2 minutes out at the end of every tick.

Write the scheduled prompt as the skill invocation with the PR URL and every option, for example `watch-pr https://github.com/OWNER/NAME/pull/12 until merged report only`. Store the task ID in `scheduleId`. Before creating a task, check `scheduleId` and the host's task list, and reuse a live task instead of creating a second one.

On any end, cancel the task by `scheduleId` and set `scheduleId` to `null`. If cancelling fails, say so in the report with the task ID. If the host has no scheduling tool, leave `scheduleId` as `null` and tell me to invoke the skill again for the next tick.
