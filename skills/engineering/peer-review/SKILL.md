---
name: peer-review
description: >
  Review. Judge whether a plan, design, or proposed change is ready to build.
---

# Peer review

Review a plan, design, or proposed code change and judge whether it is ready to build. This is an analysis task, not edit authority.

## Grounding

Require a concrete target such as a file path, diff, link, pasted text, or clearly named proposal in the conversation. If no target exists, ask for one and stop.

- When reviewing a code change, read the diff first, then inspect surrounding code, requirements, and tests.
- Do not raise findings about code you have not read.
- Distinguish facts verified in source or tests from assumptions or unchecked dependency behavior. If the stated problem itself is ambiguous, call that out as a finding.

## What to evaluate

Judge the problem and overall approach before small details:

- Does the proposal solve the stated problem and meet its requirements?
- What high-risk behavior changes, on purpose or by accident? Pay close attention to data loss, persistence, security boundaries, concurrency, migrations, public contracts, and backward compatibility.
- Could a simpler design keep the same behavior with fewer moving parts? Respect sound local patterns without demanding rewrites of working code.
- Are failure handling, rollback paths, performance, and test coverage solid?

Group findings that share one root cause. Rank material issues by real impact, and skip style preferences. When an assumption or scope choice changes your recommendation, state that inside the finding along with how the verdict changes if the assumption is rejected.

## Output

Present three sections:

- **Findings.** List each material issue in impact order with what breaks and citations to the files or requirements, or state that none were found.
- **Fixes.** List concrete repairs in order of priority, or state the key design alternative when the approach needs rework.
- **Verdict.** Close with a clear judgment on whether to ship as is, fix the listed blockers first, or rework the approach.

## Edits

Do not modify files during a review unless the user explicitly asks for edits or approves applying the reported fixes afterward. If you do apply approved fixes, limit changes to the reported fixes and reread the resulting diff.
