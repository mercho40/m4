---
name: design-review
description: Review the current app’s UI from fresh screenshots. Use for a requested design review or design pass, including comparisons with reference apps the user chooses.
---

# Design review

Adapted from tstack's `council` (MIT, see `../tstack-LICENSE`) and the brief in pingdotgg/t3code#25968.

## Start fresh

Create a unique temporary directory outside the checkout for this pass. Keep screenshots, filled briefs,
decisions and scores there. Leave this skill and [brief.md](brief.md) unchanged.

- Identify who uses the app, what they need to do and which screens the user wants reviewed. Trace that
  flow in the current app. Pick the relevant states, including errors and the way back where applicable.
- Take constraints from the current request and documented project rules. An existing design choice alone
  doesn't make it a requirement. Keep any decisions the user makes during this pass in the working brief.
- Ask which reference apps to use if the user hasn't said. If they want a standalone review, omit the
  comparison. Otherwise capture comparable public screens at the same sizes in `references/<app>/`.
  Note sources and missing steps. Keep third-party screenshots out of git.

## Each round

1. **Capture.** Use the startup steps in [test-app](../test-app/SKILL.md). Capture the agreed scenes on phone
   (390×844 at 2×) and desktop (1440×900) in `round-<n>/{phone,desktop}/`. Use the same scene names and
   sizes each round. Include the bottom of long pages with a second shot ending in `-end`. Round 1 captures
   the starting point before edits.
2. **Brief.** Fill a fresh copy of [brief.md](brief.md) with the audience and task, applicable constraints
   (or none), the current screenshot directory, a scene list mapping files to states and the reference
   directories and files (or none). Give reviewers only the filled brief and those images. Keep earlier
   scores, changes, the target and the stop rule private.
3. **Score.** Use the reviewers the user names or select one as in [review-loop](../review-loop/SKILL.md).
   Each must be able to inspect the images. Run each reviewer three times independently with fresh context,
   in parallel where supported. Wait for all runs before editing. Save each JSON reply as
   `round-<n>-<reviewer>-<run>.json`. Take the median per reviewer, category and device for each app.
   Report missing or invalid replies and unsupported categories as unscored. Never claim the target on
   incomplete app scores.
4. **Stop** after the first round for a review-only request. For a design pass with edits, stop when every
   reviewer gives the app a median of at least 9 in every category on both devices, or after five rounds
   unless the user asks for more. Leave the last scored version intact.
5. **Improve.** Prioritize findings supported by the screenshots and the task. Keep fixes to presentation
   and copy unless the user requested broader changes. Explain declined suggestions. Measure contrast for
   changed colours (4.5:1 for text, 3:1 for large text and controls). Check the result in the browser and
   run `bun run check`. Run the Svelte MCP's `svelte-autofixer` on each changed component until clean.
   Recapture and score the revised screens.

## Report

Report only this pass's results. For each reviewer show one row per category and device, one column per
round. Compare against the strongest available reference per category and device. Explain what changed,
what remains unresolved and why you stopped.

For a design PR, run the code review per `AGENTS.md` and follow [file-pr](../file-pr/SKILL.md) for preview
and attachments. Include the results and the first and last screenshots of changed scenes in the description.
Update the description without posting round-by-round comments. Leave the merge decision to the owner.
