# Design review

Review the supplied screenshots as a product designer. Read every image before scoring. Work read-only.
Do not edit files, start servers, open browsers or delegate.

## Audience and task

{{CONTEXT}}

## Constraints for this review

{{CONSTRAINTS}}

Flag any trade-offs these constraints create. Keep proposed fixes within them.

## Screenshots

The app's screenshots are in `{{PACK}}`, grouped by `phone` and `desktop`. Files ending in `-end` show
the bottom of the same page.

{{SCENES}}

## References

{{REFERENCES}}

Use the references to compare how well people can complete the task. Skip comparisons if none are supplied.

## Scoring

Score each category from 1 to 10 on each device. A 10 is an excellent experience for this audience and task.
Use the same scale for each reference. Mark a category `null` when the images provide no evidence for it.

| Category | What to examine |
| --- | --- |
| `hierarchy` | What draws attention first and how clear the next action is |
| `typography` | Type sizes, weights and line lengths |
| `layout` | Spacing, alignment, density and use of space |
| `colour` | How colour communicates structure, actions, errors and focus |
| `components` | Control choice and consistency |
| `flow` | How easily the user can complete the task and recover from mistakes |
| `trust` | Whether users know where they are, what will happen and what went wrong |
| `touch` | Reach and tap targets on phones, pointer targets on desktop |
| `accessibility` | Visible contrast, legibility, labels, focus and cues beyond colour |
| `copy` | Clarity and consistency for this audience |

## Reply

Describe strengths worth keeping and problems in order of impact. Cite the scene and device for each,
and propose up to five specific changes supported by the screenshots.

End with one fenced JSON object containing these fields.

- `scores` maps `phone` and `desktop` to objects with all ten category IDs and their scores.
- `references` maps each reference folder name to the same structure as `scores`. Use `{}` for no references.
- `fixes` is a list of objects with `scene`, `device`, `problem` and `change`. Use `[]` if there are no fixes.
