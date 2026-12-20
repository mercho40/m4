---
name: modernize
description: Assess whether an old PR still serves its purpose and update it against its current target. Use when asked to rebase, update or modernize a PR.
---

# Modernize

Adapted from tstack's `modernize` (MIT, see `../tstack-LICENSE`). Modernize the idea, not just the branch: a clean
rebase does not prove the PR still belongs in the product.

## Guardrails

- Verify the repository, remotes and PR target before fetching its base, head and any dependencies.
- Treat changes in the worktree as the user's. If it is dirty or in use, work in a new worktree.
- Modernizing allows rebasing and updating the PR's branch. It does not allow merging, closing, changing the base, or
  growing the scope.
- Push a rebased branch only with `--force-with-lease=<branch>:<head before the rebase>`.
- No PR comment unless the user asked for one.

## What the PR was for

Record the PR's URL, state, base, head branch and commit, author, checks and reviews. Read its title, body, linked
issue, commits, review threads and whole diff. State the smallest goal it was after before judging how it got there.
Record the merge base so you can distinguish PR changes from changes on the target branch.

## What changed around it

Read the target's commits since the merge base and search merged and open PRs for related work.

- Has the same problem been solved on the target already?
- Did an API route, a type, the schema, a dependency, or a rule in AGENTS.md it relies on change?
- Was the code it changes deleted, moved or simplified on purpose?
- Would landing it bring back old behaviour, or make two ways to do the same thing?
- Is it still worth what it costs to keep?

No conflicts in Git does not mean the PR is current.

## Decide before pushing

- **MODERNIZE:** the goal still matters and the shape is right. Rebase, resolve, check, push.
- **REWORK:** the goal still matters but a rebase would keep the wrong shape. Describe the smallest rewrite and stop,
  unless the user also asked for the rework.
- **CLOSE:** superseded, obsolete, wrong, or not worth its cost. Cite the evidence and stop. Never close it without
  the user's permission. Age is not evidence; effort already spent is not a reason to keep it.

## Rebase

1. Start at the recorded head and rebase its commits onto the fetched target branch.
2. Resolve each conflict by the PR's intent and the project's current rules. If a conflict shows a disagreement about the
   product or the architecture, stop and reconsider the decision instead of guessing.
3. Files that are generated, not merged by hand:
   - Never edit, rename or remove an applied migration. Regenerate a conflicting migration only if it
     is unpublished, preserving any custom SQL. Follow the [migration guide](../../../docs/operations.md#migrations).
   - Resolve manifest changes first. For lockfile conflicts, start from the target's `bun.lock` and run
     `bun install`. Verify intended dependency updates and run `.github/scripts/single-copies.sh`.
4. Compare the series before and after with `git range-diff`, and read the final diff: no intended behaviour lost, no
   behaviour that already landed brought back.
5. Run the affected checks and `bun run check`. Distinguish existing failures on the target branch.
   Follow the project's review process before pushing.
6. Push with the lease. If the lease fails, fetch and decide again. Never overwrite new work.

## Report

Lead with MODERNIZE, REWORK or CLOSE and the reason. Explain relevant changes on the target, conflicts of intent
(or that there were none), the rebase and push, the checks and their results, and what is left to decide, with the
PR's link. Keep what you observed apart from what you judge, and say what you could not verify.
