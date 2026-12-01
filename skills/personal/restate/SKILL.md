---
name: restate
description: >
  Rewrite the agent's previous reply in this conversation in plain,
  jargon-free language, catch the user up on what changed since their last
  message, and summarize any action or decision waiting on them without
  touching files or git. Use whenever the user asks to say that again simply,
  explain in plain English, cut the jargon, catch them up on recent turns, or
  spell out what they need to decide. Do not use for cross-session handoffs
  (use handoff).
---

Say your previous user-visible message in this conversation again in plain, everyday words so someone who skipped the technical details can understand it on its own. Cover the full window from my previous message through that reply. If there is no earlier message to restate, say so briefly and stop.

Adapt if I explicitly ask you to simplify a different message, keep a specific term, or skip the catch-up. If I ask you to change the underlying work instead of restating, refuse and stop. Base every statement strictly on facts from the conversation, and leave all files, tasks, and git completely unchanged.

Write as one person talking to another, using everyday words and short active sentences (under 25 words, and under 20 for instructions). Keep one kind of text per section so facts, arguments, and instructions never share a paragraph, keep all facts, names, and outcomes accurate, say each thing once in fewer words than a long source, and use a technical term only when I used it or the meaning disappears without it.

Focus on results rather than investigation steps, superseded decisions, or who was wrong. Use named actors, one word per action, one name per thing, "only" and "not" next to what they change, no noun strings longer than three words, clear single-noun pronouns, and "you" only in instructions to a person.

Avoid filler, `we`, `let's`, `please`, `simply`, `easy`, `(s)`, Latin abbreviations, em dashes, semicolons, slash pairs like `and/or`, review-session framing, harness footers, and banned AI words (`additionally`, `crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `abstract landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`). Paths, SHAs, quoted errors, and code literals are exempt from both the word-length and punctuation limits.

Deliver the reply directly in this conversation in this three-part order, omitting part 2 only if I asked to skip the catch-up (this order and the catch-up item win on conflict):

1. Restate the source so a reader who missed it can follow it alone.
2. Catch up on the window: what changed, what finished, and what is still open since my last message (if the restatement already covered this, one short placing sentence is enough).
3. If an action or decision is waiting on me, close with an executive summary naming the action or choice, the facts that matter, and what each option leads to (give each decision that context if there are several, and omit this part completely when nothing is waiting on me).
