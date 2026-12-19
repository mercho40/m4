---
name: file-pr
description: File a pull request or update its title and description. Use when opening or rewriting a PR, including during full-send, full-stop and takeover.
---

# File a PR

Adapted from tstack's `file-pr` (MIT, see `../tstack-LICENSE`).

## Before

Use the host's PR tools when available. Check for an existing PR from this branch before opening one.
Confirm the target branch (`main` by default). Never file from the target branch itself.

- For a new PR or a code push, fetch and rebase onto the current target. Read the entire diff, e.g.
  `git diff origin/main...HEAD`. Exclude unrelated changes, scratch notes and screenshots.
- Run `bun run check` and complete `review-loop`, or `council` when the user requests it. Recheck any
  changes made during the rebase. Editing the title or description alone needs no rebase or test run.

## Write the PR

Follow the project's [PR template](../../../.github/pull_request_template.md) and
[PR checks](../../../.github/workflows/pr.yml). The title becomes the squash commit subject.
Use a Conventional Commit with an optional scope, a summary of the effect and no trailing period.
Mark breaking changes with `!`.

Lead with who encounters the problem, what goes wrong and how this change helps. Include the following
where relevant.

- Report the verification you actually ran, results and gaps. Use `test-app` for visible changes.
  Attach before and after screenshots to the PR or say why you couldn't. Never commit them.
- Select the correct migration category. A contract migration needs `!` in the title and must wait
  until deployed code no longer reads the old shape.
- Mention important decisions and unresolved questions.
- Put the current review's result on its own line starting with `Reviewed with review-loop:` or
  `Reviewed with council:`. If neither ran, write `Not reviewed: <reason>`. Never copy a previous verdict.
- Name the harness used for the work with `Made with <harness>.`

**Credit goes last.** For commits by other human authors, verify authorship from Git and end the
description with a blank line followed by one `Co-authored-by: Name <email>` line per contributor.
Exclude the PR author and agents. Keep these trailers together as the final paragraph for squash merges.

## File and report

Check the title, description and attachments for secrets, private data and real user details.
Open a ready PR. For visible changes use the `preview` label when configured. Otherwise include
local proof and mention the missing preview. In T3 Code, ensure the PR is linked to the thread.

Post follow-up comments only when asked. Identify that you're responding on the user's behalf and
give the conclusion and evidence. Report the PR link, head commit and labels.
