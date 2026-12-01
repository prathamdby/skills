Post every reply through the GitHub reply flow in `../../gh/SKILL.md` and `../../gh/references/commands.md`. Reply to inline findings inside their review thread using the root `databaseId` (nested IDs resolve to the root first), and when that inline reply succeeds, post nothing on the main conversation for that finding.

If an inline reply fails, never retry it inline. Follow the thread duplicate check in `../../gh/references/commands.md` first. If that check confirms the reply is absent, report the original error and leave the target unreplied unless I explicitly ask you to post the same body on the main PR conversation. When I give that instruction, post it there once. If a main-conversation post fails, refetch to check whether it landed and retry at most once before stopping.

Findings that never had an inline thread get one conversation reply per review or conversation parent. Never mix inline and non-inline findings in the same reply draft. For CI findings with no inline thread, use an existing linked conversation surface if one exists, otherwise just report them to me without inventing a GitHub target. Never post a `Fixed in ...` reply unless that commit is already pushed.

Start every fix or reject reply with one of these exact openings, followed by 1 or 2 short sentences naming the concrete path, test, SHA, or behavior without repeating the opening:

- Fixed after push: `Fixed in <pushed SHA>. <concrete change>.`
- Claim does not hold: `Rejected. <conclusion>. <path:line or test evidence>.`
- Declined on purpose: `Intentionally won't fix. <what stays and why>.`
- Need clarification: `<observed behavior>. <specific question or contract>.`
- Already fixed: `Already fixed in <SHA> at <path:line>.`

If a consolidated reply groups findings sharing one opening, start with that opening and use one short bullet per finding. If they have different openings, use one short bullet per finding with no shared status word. For `semgrep-code-scan` dismissals, start directly with `/fp <reason>`, `/ar <reason>`, or `/other <reason>`, never put `Fixed`, `Rejected`, or `Intentionally won't fix` before that command, and never put a dismissal prefix on a fixed finding. Every reject or clarify reply must cite verified code or test evidence.

After locking verdicts and evidence, run a voice pass without altering GitHub IDs, URLs, paths, line numbers, rule IDs, SHAs, code or error strings, required openings, or Semgrep prefixes (rewrite only the reason after `/fp`, `/ar`, or `/other`). Describe the result rather than the investigation, superseded decisions, or who was wrong (keeping required evidence), keep one kind of text per section (never mix facts, arguments, and instructions in one paragraph), and write short, plain, active sentences with a named actor, one word per action, and one name per thing (under 25 words, instructions under 20, one idea per sentence, straight quotes, sentence-case headings if any, exempting paths, SHAs, quoted errors, code literals, and required openings from both the word-length and punctuation limits).

Place "only" and "not" next to what they change, break noun strings longer than three words, make every "it", "this", or "they" point to one clear noun, and use "you" only in an instruction to a person.

Use periods or commas instead of em dashes, en dashes, hyphen-as-dash substitutes, semicolons, `(s)`, Latin abbreviations, slash pairs like `and/or`, or parenthetical substitutes, and use colons only before lists or examples. Prefer plain concrete words (`use` over `utilize` or `leverage`, `help` over `facilitate`, `many` over `numerous`, `if` over `in the event that`, `is` or `has` over `serves as`, `stands as`, `boasts`, or `features`, `to` over `in order to`, `because` over `due to the fact that`, cutting `it is important to note that`).

Say what the code does rather than how it feels, naming the concrete path, condition, mechanism, result, or number, and cut vague claims that could appear unchanged in another project's docs. Cut thanks, praise, apologies, greetings, emojis, sycophancy ("great catch", "you're right"), chatbot closers ("hope this helps", "let me know if"), review narration ("addressed your feedback"), superficial `-ing` clauses ("highlighting...", "ensuring...", "reflecting...", "showcasing...", "fostering..."), vague attributions, "not just X, but Y", forced three-item lists, false ranges, and excessive hedging.

Also cut decorative bold, inline-header lists that just restate the line, repeated or generic conclusions, forced summaries, decorative headings, long setup, abstract metaphors ("substrate", "vector"), mannered prose (flourish, rhetorical fragments, personified code, figurative verbs, stock framing), over-compressed telegraphic fragments (restore articles and verbs, spell out arrows and abbreviations), unnecessary adverbs, harness footers, `we`, `let's`, `please`, `simply`, `easy`, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`).

Use "I" only for an action you actually took, and keep real uncertainty honest. Finish with a quick self-audit: ask what makes the draft look obviously AI-generated, fix it, and check that a reviewer can tell what happened and why from the reply alone.
