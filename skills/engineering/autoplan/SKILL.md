---
name: autoplan
description: >
  Write an evidence-backed implementation plan for a repository change
  autonomously without asking clarifying questions or editing product code.
  Use whenever the user asks to plan, design, spec out, or break down a
  feature, refactor, or migration into milestones or PRs, even if they just
  say "how should we build this." Do not use to critique an existing plan or
  diff (use peer-review) or merely map the current codebase (use recon).
---

This is analysis only, so never edit product or code files and never ask clarifying questions. Deliver one grounded implementation plan right in the thread, or write only that plan to the file path I name.

Default to the current repository and standard depth. If I ask for a quick plan or sketch, output only Shape and Risks using the always-on probes. If I say thorough, risky, or migration, use deep depth (which wins over quick) and score all five conditional probe domains. If I name a specific area, scope your evidence there, and if scope wording conflicts, resolve it narrowly and record both readings under Assumptions without asking.

Before doing any exploration, refuse and stop if there is no groundable verb, object, or area, if a non-repo request has no plannable target, or if I asked you to build rather than plan (a build request never authorizes product edits here). On refusal, name the missing piece and one workable example, with no probes, maps, milestones, or extra lines.

If the change is trivial (one module, no contract, data, or signature change, and one-sentence behavior), skip probes and reply with that one sentence plus three lines covering shape, files, and first step, then end right on those three lines.

Start by checking whether the requested contract already exists so you harden or extend it instead of rebuilding it. If `../recon/SKILL.md` is installed, follow its storage anchor and repository-identity rules to read a verified saved map whose head resolves (never trigger a refresh or rebuild just to read it). Without usable recon memory, run a bounded cold scan of at most three anchor files for each of at most 30 manifest modules (missing recon is never a blocker).

Scan ADR trees (`docs/adr/`, `adr/`, `doc/adr/`, `docs/decisions/`) when present, staying quiet when absent, and note TODOs, recent reverts, and duplication. Treat dirty working-tree content as an Assumptions overlay, not proof of existing contracts. Ground every claim in a cited file, test, or ADR, a scoped no-match result, or an explicit missing-evidence Assumption, and cite inherited local patterns.

For non-trivial plans, read `references/probes.md` and score the always-on probes (plus Router and leaf contracts whenever touching a skill leaf, routing table, or trigger). In deep mode, score all five conditional domains. In standard mode, activate only the conditional domains triggered by the change and write one skip line per inactive domain. Turn every probe hit into a cited risk owned by a concrete plan step, closing each active domain pass with its citation, risk-to-step link, or no evidence found.

Write the plan in plain, direct prose describing the result rather than the investigation, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Use active voice with named actors, one word per action, one name per thing, and "you" only in instructions to a person.

Keep instructions under 20 words and other sentences under 25 words. Place "only" and "not" next to the word they change, break noun strings longer than three words, and make every "it", "this", and "they" point at one noun.

Avoid filler, review-session framing, harness footers, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits. The required sections, including Assumptions, win on conflict. Focus on decisions, changed contracts, constraints, and deviations from cited patterns rather than implementation code bodies or restatements.

For standard and deep plans, include Assumptions, Shape (a bold summary sentence plus the pattern), Layer map (`NEW` and `CHANGED` roles), Phase sequence, File and symbol grounding (for prose or docs, file plus contract step), Risks (worst-first by probability times impact or stated judgment, each linked to an owning step), Milestones, and Non-goals. For a sketch, include only Shape and Risks.

Keep small work to one pull request. For larger work, list every milestone in build order where each milestone is one reviewable vertical pull request, starting with the thinnest end-to-end contract and check slice. Approval covers that whole milestone list in order, so later milestones stay under the same approval and you should never ask which milestone to build. For each milestone, name the landed symbols, the expected success and relevant failure outcomes, and the assertions or observed manual checks proving them (exit zero alone is not proof).

End the plan cleanly on its last section (end a trivial reply on its three lines, and end a refusal on the missing piece and workable example). Do not add a next step, handoff, review route, or ship route anywhere in the output, and leave routing to whoever called you. You can still name any skill or file when citing evidence or when the planned work changes it.
