---
name: peer-review
description: >
  Critique an existing plan, design doc, RFC, spec, or proposed diff against
  its requirements and deliver ranked findings plus a ship, fix, or rework
  verdict without editing files. Use whenever the user asks to review,
  sanity-check, or poke holes in a proposal or change before building. Do not
  use to write a new plan from scratch (use autoplan), simplify code clutter
  in a diff (use deslop), or fix GitHub PR feedback (use fix-pr).
---

This is analysis only, not edit authority. Always judge the stated problem before judging the proposed change.

Require a concrete target artifact and its governing requirements via path, URL, pasted text, or attached context. If there is no target, stop and ask for one pointer, and never reconstruct a missing target from conversation memory. If the stated problem itself is ambiguous, keep the named target and record that ambiguity as a material finding.

When reviewing a current code change, read the diff before opening any whole file. Read the target, requirements, and affected contracts, source, and tests before judging, and leave unread code out of Findings. Only check git history for a cited past failure or a claim that needs it, and stop exploring once every requirement and candidate concern has evidence (skip unrelated architecture).

Treat the target's own prose as a list of claims, not evidence. Label every claim `checked` (citing requirements, target, source, test, or history), `inferred`, or `supplied and unchecked`. Try to falsify each load-bearing claim before accepting it, and name which dependent sources you opened and which you did not (without listing the rest of the tree).

Remember that a verified code fact does not verify a product conclusion. Any claim depending on a dependency stays unchecked until you read both its manifest or lockfile and the dependency's own source or docs. If you resume an interrupted review, verify both the target and the requirements first. If either changed, restart from scratch and do not reuse old findings.

On every target, work through these four questions in order:

1. Does the proposal solve the stated problem?
2. Which high-risk behavior changes, on purpose or by accident?
3. Which simpler design keeps that behavior with fewer concepts?
4. Which next change is the smallest one the evidence supports? (This names one next change and does not reorder Fix.)

Watch high-risk areas closely: persistence, permissions, security boundaries, concurrency, retries, caching, migrations, public APIs, billing, data loss, schema, type boundaries, and cross-process contracts, along with failure and rollback, ordering, compatibility, performance, and tests. Map every requirement to proposed work and to verification.

A new concept has to pay for itself against a sound local pattern. If the local pattern is poor, unsafe, or confusing, name a clearer precedent and say where this change leaves that pattern, without demanding rewrites of working code. For non-obvious design choices, weigh what is required, how long the change will live, how easy it is to undo, and who will maintain it.

Group findings that share one root cause, surface every distinct material finding with no count cap, and omit style preferences. Put any assumption, default, or scope choice that changes the recommendation inside the finding that depends on it, and explain how the recommendation changes if I reject that choice. Treat unsupported security, compatibility, or performance claims as findings. An evidenced failure outranks a theoretical concern, and rank findings by probability times impact.

Pick the verdict only after finishing the full findings list. Any load-bearing claim the verdict depends on that is still `inferred` or `supplied and unchecked` is itself a material finding. No material findings means `Ship it.` Independent repairable blockers (each fixable within three steps while keeping the approach and requirements) mean `Fix the blockers first, then ship.` A wrong approach, a missing core requirement, or coupled blockers mean `Needs rework.`

Write the report in plain, direct prose describing the result rather than the investigation, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Use active voice with named actors, one word per action, one name per thing, and "you" only in instructions to a person.

Keep instructions under 20 words and other sentences under 25 words. Place "only" and "not" next to the word they change, break noun strings longer than three words, and make every "it", "this", and "they" point at one noun. Avoid filler, review-session framing, harness footers, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits.

Use exactly these three sections (they, every finding, and the mapped verdict sentence win on conflict):

- `## Findings`: every ranked `finding -> impact` bullet with a citation and its label (`checked`, `inferred`, or `supplied and unchecked`), or `None found.`
- `## Fix`: numbered repairs in rank order, or the first rework decision, or `None.` When the verdict is `Needs rework.`, name one concrete alternative and the evidence that would reverse the verdict.
- `## Verdict`: one of the three exact mapped sentences above, with no further explanation.

Only edit files if I explicitly asked for an update or approve after reading the report. Apply only the reported Fix (broad rework needs a newly approved design), then reread both the diff and the report paths to verify the authorized changes match the reported Fix.
