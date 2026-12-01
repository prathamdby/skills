Open this during the risk pass of any non-trivial plan. Score every probe in each active domain. A hit changes a surface, breaks a guarantee or invariant, or widens load. Turn every hit into a cited risk owned by a concrete plan step.

Always score these three domains on every non-trivial plan:

- **Contracts and API:** endpoints, signatures, removed fields, error shapes, contract versioning, call-site migration, mocks and fixtures, generated-client staleness, undocumented caller reliance, inherited conventions without evidence, and changed outcomes or failure cases lacking assertions or manual proof.
- **Failure and rollback:** partial writes, retry storms, idempotency keys, timeout budgets, rollback order, reversibility, feature-flag kill path, data repair, alert thresholds during migration, and on-call burden.
- **Longevity and debt:** duplication, TODO density, recent reverts, outgrown abstractions, widened test gaps, rotting docs, reversibility cost, deletion plan, duplicated implementation inside the plan, and milestones too large to review before expansion.

Also score **Router and leaf contracts** whenever the change touches a skill leaf, routing table, or trigger: exactly one single-skill route per non-router leaf, valid multi-step workflow participants resolving to real leaves, routing-table and trigger collisions, rename chains across sibling links and manifests, frontmatter description trigger scope, interruption and resume pointers, and keeping a blocked or waiting leaf from ever advancing a multi-step chain.

In deep mode, score all five conditional domains below. In standard mode, score only the domains triggered by the change and write one skip line per inactive domain:

- **Data and migration** (schema, backfill, stored artifacts, or toolchain): schema deltas, backfill volume and batching, lock contention, dual writes, cutover order, stale-read tolerance, retention and purge, seed or fixture drift, warehouse or export consumers, and for stored documents or caches also check legacy lookup, identity, format compatibility, interrupted writes, and read-only use.
- **Compatibility** (external consumers or stored payloads): supported old clients, deprecation window, breaking-change notice, mobile or pinned-client lag, stored-payload replay, config matrix, plugin or extension surface, and downgrade path.
- **Security** (auth, secrets, PII, or untrusted input): new secret handling, auth-scope widening, PII in logs or errors, input injection, tenant isolation, audit gaps, introduced dependency CVEs, and redaction of the plan itself.
- **Cost** (hot paths or cost-bearing calls): hot-path latency, N+1 or fan-out, index coverage, cache invalidation, background queue depth, egress or storage cost per request, load shedding, and the benchmark to run. For skills, count selected reference or help output, repeated reads, retries, and real behavior rather than file length alone.
- **Operations** (services, deployment, or paging): dashboard panels, log cardinality, trace propagation, runbook updates, deployment order, configuration rollout, health checks, and paging rules.
