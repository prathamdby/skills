Open this only when a theme in `## Change outline` benefits from a fenced view. Pair each view with a short plain caption following the same impersonal, concise voice rules as the PR body (under 25 words, active voice, no AI filler, em dashes, semicolons, slash pairs, or decorative fluff). Prefer one clear view per theme, adding another only when a boundary, call order, or layout would stay unclear without it.

Scale views to the diff depth. For `shallow`, keep to 1 or 2 views total and add a caption only when needed. For `standard`, show each distinct useful changed shape with no duplicates. For `deep`, caption any view crossing a module or contract boundary and use multiple views when distinct boundaries need them, omitting unchanged categories.

Pick the matching view for each changed shape:

| Changed shape | View |
| --- | --- |
| Logic or algorithm | Indented pseudocode in a `text` fence |
| Runtime control flow | Caller and callee tree with ordered siblings |
| UI, module, or state structure | Component tree with owning paths at boundaries |
| File responsibility or moves | Shallow file tree naming each moved or split path |
| Interaction, data, or control ordering | Mermaid sequence or state diagram |
| Schema or relationship | SQL or diff of the schema |
| Endpoint request or response | Language fence or diff of the contract |
| Central type or interface | Language fence or diff of the type |

Prefer a `diff` fence to show the delta of an existing shape. Use a full block only when most of the shape is new, omitted names would hide ownership or order, or a copyable shape is helpful. Order views to tell the clearest story, using only real names, calls, props, states, columns, routes, constraints, and boundaries proved by the diff.

Only use `text`, `diff`, language, or `mermaid` fences. Never embed HTML fences or link to HTML artifacts (this skill never commits new files or leaves untracked files). Leave out tests, rollout steps, unproved motives, and invented UI details.
