---
name: full-send
description: Take a task through review, merge and verification of any configured deployment. Use only when the user explicitly asks for a full send.
---

# Full send

Adapted from tstack's `full-send` (MIT, see `../tstack-LICENSE`). Confirm the current project's merge
rules, CI checks and deployment workflow. A full send applies only to the task the user requested.

## What this request allows

Commit, push, rebase, fix conflicts, and `git push --force-with-lease` on this task's own branch. Run the app, the dev
servers, a browser and the tests, as proof needs, without asking first. Squash-merge the PR once it passes the gate.

It does not allow: bypassing branch protection (`--admin`), pushing to `main` directly, running the Rollback workflow,
touching production or its data any other way, deleting data, closing a PR, or force-pushing another branch.

## Steps

Prefer the host's PR and CI tools when available. Use the CLI examples as fallbacks.

1. **Finish the change.** The smallest change that does what was asked. Fix the case that happened, not every case that
   could. On `main`, branch first (`<type>/<summary>`).
2. **Prove it.** See "Proof".
3. **Review it** with the `review-loop` skill, or `council` when the user asked for one.
4. **File the PR** with the `file-pr` skill: it rebases, runs `bun run check`, and writes the proof, the review's line
   and the labels.
5. **Wait for CI.** In T3 Code, `watch_pull_request` and end your turn; otherwise one background `gh pr checks --watch`.
   Never a polling or sleep loop. Fix real failures, with proof for each fix before you push it. Tell a failure in
   the code from a flaky runner.
6. **Merge** when the gate passes (below).
7. **Watch the deploy** (below).
8. **Report:** the PR link, the merge commit, the deploy's result, the proof, the review's outcome, and each decision
   you made for the user.

Stay active from step 1 to step 7: if you end your turn while checks are pending without a watcher, nothing wakes you.

## Proof

Evidence you saw yourself in this session, the most direct the change allows:

- For a bug fix, reproduce the failure and verify the same case after the fix. Delete a test you wrote only for that,
  unless it meets AGENTS.md's bar ("Testing").
- The tests of what you touched (`bun test <file>` in `apps/back`, against Postgres; `bunx vitest run <file>` in
  `apps/web`; `bun run e2e` for a flow across both apps), and `bun run check`.
- For UI and runtime behaviour, run it and look at the change in a browser (`test-app`). Green tests do not prove a
  screen works.

If you cannot prove a change, you do not have full confidence: ask.

## The gate

All true on the latest commit:

- Your proof covers every change in the diff.
- All required checks pass (`Test` and `PR checks` in the included workflows).
- The independent review approved the current change and the project's review requirements are met.
- Each review finding is fixed or declined with a written reason, and no human review asks for changes.
- The branch is up to date with the target (`main` by default). Check this directly even when the host
  reports no conflicts. If behind, rebase, review any changes, push and wait for checks again.

## Merge

Right before merging, `git fetch` and check the live PR once more: open, not a draft, its head the commit you checked,
up to date. Then `gh pr merge <n> --squash`, with the PR title as the commit subject. Never `--admin`.

Stop at the gate instead, and hand over as `full-stop` does, when the PR:

- is a design pass requiring the user's decision on the final screenshots or preview;
- is a contract change: a migration that drops or rewrites data, or a PR marked `!`;
- removes or changes something the live web app still calls on the API (the API deploys first, so it breaks until the
  web app catches up), unless the PR says why that is safe;
- has a pending user decision for which a `council` only made a recommendation.

## Watch the deploy

Check the [operations guide](../../../docs/operations.md) and the workflow for the merge commit.
The included Deploy workflow runs on `main`. Wait for its result, using one background
`gh run watch <id> --exit-status` if needed. Report which targets shipped, skipped or failed.
A successful workflow can skip every target when no credentials are set or no app changed.
If deployment is disabled, say so and leave it disabled. On failure, read the logs and report the
failing step. Never run Rollback or push directly to `main`. A fix goes through a new PR.

## Asking

Use the host's question tool when available, otherwise ask in chat. Include the PR link, what blocks
you and your recommendation. Ask only when you cannot go on alone: you cannot prove the change, the gate cannot pass and you
cannot fix it, the next step is outside what this request allows, the goal is ambiguous in a way that changes the
result, the review has meaningfully grown the change, another PR makes this one obsolete, or the deploy failed. Decide everything else with sensible defaults, and
list those decisions in the report.

If no answer comes, take the safe path: leave the PR open and unmerged, and start the final message with the question.
In T3 Code, `unwatch_pull_request` before asking or handing over.
