---
name: deslop
description: >
  Clean up and simplify a git diff (staged, unstaged, or branch) without
  changing behavior, removing redundant comments, unnecessary guards, dead
  abstractions, and foreign style while preserving staging boundaries. Use
  whenever the user asks to deslop, tidy, polish, or trim complexity from
  their diff before committing or opening a PR. Never creates commits (use
  commit) or critiques architecture requirements (use peer-review).
---

Remove unnecessary complexity and clutter from a git diff while keeping behavior identical. Never create commits or expand beyond the selected scope.

Default to staged changes (`git diff --cached`). If I ask for unstaged or worktree changes, use `git diff`. If I say against or since `<branch>`, use the committed triple-dot diff `git diff <branch>...HEAD`. Stop on conflicting scopes, a missing base branch, or ambiguous wording. If the selected scope is empty, stop and tell me where other changes sit without switching scopes on your own.

Protect staging boundaries before editing anything. If any staged target file also has pre-existing unstaged hunks, stop the whole run instead of mixing layers. For a committed-base scope (`<branch>...HEAD`), stop if any target file has staged or unstaged work. If an interrupted run resumes after files changed, recheck the modified files, restart any changed hunks, and keep prior results only for unchanged hunks.

Read every changed file in the diff plus up to two norm-setting neighbor files in the same directory per module so every cleanup matches local practice. Inspect every hunk against all six slop categories:

- **Commentary noise:** comments or doc blocks that restate code, generated headings, boilerplate, a voice absent from nearby files, commented-out code, and stale explanations.
- **Trust and type noise:** guards, validation, or normalization already guaranteed by callers or types, try-catch blocks that swallow errors or conflict with local error propagation, and `any`, ignores, assertions, or conversion chains used to silence the type system instead of modeling the value.
- **Foreign dialect:** naming, imports, libraries, error handling, function style, design patterns, or architecture that conflict with the same module, plus unrelated formatting churn.
- **Needless indirection:** single-use wrappers, interfaces, factories, helpers, or pass-through layers, config for one fixed use, and dependency injection, reflection, decorators, queues, or pools where the module uses direct calls.
- **Mechanical bloat:** one-use variables that add no meaning, repeated computation, duplicate state, redundant branches, dead code, and multi-step ceremony around a direct local operation.
- **Obscured control flow:** deep nesting that a local early return flattens, nested ternaries or dense booleans, clever one-liners, manual collection building, and extractions that make debugging harder.

Assign one primary category per instance, adding a secondary category only when it requires a separate edit. Drop any candidate edit unless you are certain of all five positive checks: you can state the existing behavior and prove it stays identical, adjacent code establishes the replacement as local practice, the edit preserves timing, errors, side effects, API shape, and data validation, the shorter form stays easier to read and debug, and every changed line stays inside the selected diff's purpose.

Also keep any named helper or abstraction that explains domain intent or supports more than one real use (drop any edit that removes it, or if uncertain). Prefer explicit code over compact code, never combine unrelated concerns to save lines, and never remove a safety check just because it is verbose unless types, verified callers, or an existing test prove the same contract (a comment or assumption is not proof).

Apply the smallest locally established form for each kept instance, preserving logic, timing, errors, side effects, validation, API, and useful abstractions. Never stage anything for unstaged or committed-base scopes. For staged scope, restage only the edited targets already confirmed free of pre-existing unstaged hunks, leaving the rest of the index untouched. If there are no slop instances, just say the diff is clean.

After editing, recheck the selected diff and `git status` to confirm no new slop crept in and out-of-scope layers stayed untouched. Any executable, type, control-flow, error-handling, validation, or API edit requires running the narrowest covering test (stop if required tests are missing or fail). Pure docs, comments, or whitespace edits can rely on diff audit alone.

Report the scope, files cleaned, category counts, staging preservation, diff audit, and test results in plain, direct prose describing results rather than investigation steps, superseded decisions, or who was wrong. Keep one kind of text per section so facts, arguments, and instructions never share a paragraph. Use active voice with named actors, one word per action, one name per thing, and "you" only in instructions to a person.

Keep instructions under 20 words and other sentences under 25 words. Place "only" and "not" next to the word they change, break noun strings longer than three words, and make every "it", "this", and "they" point at one noun. Avoid filler, review-session framing, harness footers, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits. Category counts and the staging report fields win on conflict.
