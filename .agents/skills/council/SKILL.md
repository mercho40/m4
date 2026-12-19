---
name: council
description: Gather independent opinions on a decision, change, plan or design. Use when the user requests a council or multiple reviewers. A council replaces routine PR review only when requested.
---

# Council

Adapted from tstack's `council` (MIT, see `../tstack-LICENSE`). Members work independently and do
not see one another's answers. Check each answer against the project.

Use `review-loop` for routine PRs and `design-review` for screenshot reviews.

## Members

Use the members the user names, otherwise three independent runs of the reviewer selected as in
[review-loop](../review-loop/SKILL.md). Start fresh subagents in parallel where supported. Never substitute
a named member or count your own assessment as a vote. If independent review is unavailable, report it.

Members read; they never edit, commit, push, comment on PRs or start subagents. Do not edit the files they are reading
while they run. A member that does not answer, or answers out of format, gives `no answer`; never invent one.

## The brief

The same brief to each, standalone (they have no history): the repository's path, the question or the change (its base
and diff command), the intent and what is out of scope, the current project rules and decisions relevant to
this question, and the reply format below. Never a target, your preference, or another member's answer.

## Decide

For a question with options. Each member replies:

```
CHOICE: <option>
WHY: <the reasons, citing files or rules>
RISKS: <what could go wrong with it>
```

Check each answer against the code before counting it. Exclude answers based on false facts. Report the
majority choice and each member's reasoning. Without a majority the user decides. For a product or
architecture choice the vote is a recommendation unless the user explicitly delegated that decision.
Keep unresolved questions with the user or in the PR. `full-send` must wait for an answer before merging.

## Review

For a change, a plan or a design doc. Before it starts, fix what you already know is wrong and run the checks that
cover it (AGENTS.md); do not hand the council known bugs.

Each member scores the proposal out of 10 and lists findings using the severities and format in
`review-loop`. Ask for tests only when they cover a realistic regression. Check findings against the code.
Once everyone has answered, fix the issues you agree with and explain any you decline. Give fresh members
the outcomes and the changes since the previous round.

Stop when every member scores 9 or more with no `blocker` or `should` open, or early when a round returns only nits
(verdict `approved` either way). After 3 rounds (more only when the user asks) the verdict is `stuck`: show the open
items, both sides in two or three lines, and the user decides. A review that grows the change is failing: fight scope,
and ask the user before going on if the change has grown meaningfully.

## The PR

On a PR, the council replaces `review-loop`. Fill in the actual counts and verdict (`approved` or `stuck`)
on a line of its own in the description so PR checks can find it.

`Reviewed with council: <rounds> rounds with <members> reviewers. Verdict: <verdict>`

Follow it with this review's scores, one row per member and one column per round. Mark missing answers.

For a decision, the description gets the question, the choice and the vote. Edit the description; do not post a
comment. Without a PR, the same goes in your reply.

Report each member's answer in a line or two, what you changed, what you declined and why, and what the user still has
to decide.
