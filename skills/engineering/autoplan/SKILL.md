---
name: autoplan
description: >
  Plan. Write an implementation plan for a repository change without asking.
---

# Autoplan

Write one grounded implementation plan in the thread, or at a file path the user names. Do not ask clarifying questions, and do not edit repository files.

## Scope and depth

Default to the current repository and standard depth. Adjust depth to fit the request:

- For a trivial one-file change with no contract or data changes, give a short plan covering the approach, affected files, and first step.
- For a quick sketch, cover the proposed approach and the main risks.
- For complex, risky, or migration work, analyze deeper and break delivery into reviewable vertical milestones.

If the request has no concrete target to plan, state what is missing and give one clear example, then stop. If the request mixes planning with building, plan only and make no product edits.

## Grounding

Read the codebase before designing. Check whether the requested behavior already exists so you extend or harden it instead of rebuilding it.

- If a saved map exists in `~/.recon/` for this repository, read it for orientation without rebuilding or refreshing it.
- Read relevant source files, tests, manifests, and any architecture docs directly. Note duplication or recent reverts that affect the change.
- Base claims on files you read. Whenever evidence is missing or requirements are ambiguous, state your choice under Assumptions instead of asking.

## Analysis

Evaluate the real risks that apply to this change and skip domains that do not apply:

- Always check API and module contracts, failure and rollback paths, and long-term maintenance cost.
- Check data formats, stored files, or migrations when persistence or cached state changes.
- Check backward compatibility when external consumers, manifests, or stored formats depend on the code.
- Check authentication, secrets, personal data, and untrusted input when touching security boundaries.
- Check hot paths, query fan-out, and context or runtime cost when performance matters.

## Plan output

Write decisions, changed contracts, constraints, and deviations from local patterns rather than full implementation code. Include these sections for standard and deep plans:

- **Assumptions.** State every scope choice, default, or missing piece of evidence the plan relies on.
- **Approach.** Lead with one bold sentence that summarizes the design, then explain how it fits existing patterns.
- **Affected files.** List new, changed, and removed files or modules with their responsibilities.
- **Risks.** Order concrete risks from highest to lowest impact, citing the files involved and naming the step that handles each risk.
- **Milestones.** Keep small work to one pull request. Split larger work into ordered, reviewable vertical pull requests, starting with the thinnest end-to-end slice. Name the concrete behavior and checks that prove each milestone works.
- **Non-goals.** Name what this plan leaves out.

End cleanly on the last section with no extra handoff or next-step boilerplate.
