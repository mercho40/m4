# Agent skills

The skills in this directory are optional. `.claude/skills` points here, so edit the files once.
See [AGENTS.md](../../AGENTS.md) for the project's conventions. Use the tools and reviewers available
in your environment unless the user specifies them.

## Project workflows

Adapt these to your project. Keep names in sync with callers and check the [PR workflow](../../.github/workflows/pr.yml)
before changing preview labels or the required review line. Keep task-specific briefs, decisions and results
out of the skills. Record lasting project choices in the [decision log](../../docs/DECISIONS.md).

| Skill | When to use it |
| --- | --- |
| [test-app](test-app/SKILL.md) | Check the running app in a browser with local test data. |
| [design-review](design-review/SKILL.md) | Build a fresh brief and score screenshots of the requested flow. |
| [review-loop](review-loop/SKILL.md) | Have an independent reviewer check a change before a PR or push. |
| [council](council/SKILL.md) | Get independent opinions on a decision or a requested group review. |
| [file-pr](file-pr/SKILL.md) | Open or update a PR with proof, review outcome and contributor credit. |
| [full-stop](full-stop/SKILL.md) | Prepare a PR and stop before merging. |
| [full-send](full-send/SKILL.md) | On explicit request, merge an eligible PR and check the deployment outcome. |
| [modernize](modernize/SKILL.md) | Assess an older PR and bring it up to date if still needed. |
| [takeover](takeover/SKILL.md) | Finish another contributor's work and preserve their credit. |

These workflows adapt [tstack](https://github.com/t3dotgg/tstack) at `b4260d8` ([MIT, Theo Browne](tstack-LICENSE)).
Review upstream changes before integrating them. `review-loop` derives from `sol-loop`, `file-pr` also uses
`leaving-pr-comments`, and `design-review` draws on `council` and the brief in pingdotgg/t3code#25968.
`test-app` was written separately after [T3 Code](https://github.com/pingdotgg/t3code)'s `test-t3-app` at `780db26`.

## Vendored skills

These are pinned upstream files. Copy the listed directory from the chosen revision and review the diff.
Update this table and the accompanying notices together. Keep project-specific guidance in
[AGENTS.md](../../AGENTS.md#ui-components) so refreshing the upstream files preserves it.

| Skill | Upstream | Revision | Path in upstream |
| --- | --- | --- | --- |
| `drizzle` | `drizzle-kit` on npm | `1.0.0-rc.6` (skills revision 15) | `skills/drizzle/` |
| `elysiajs` | https://github.com/elysiajs/skills | `8fd8031` | `elysia/` |
| `shadcn-svelte` | https://github.com/huntabyte/shadcn-svelte | `bca34ee` | `skills/shadcn-svelte/` |
| `svelte-core-bestpractices` | https://github.com/sveltejs/ai-tools | `32e081d` | `tools/skills/svelte-core-bestpractices/` |
| `workers-best-practices` | https://github.com/cloudflare/skills | `632f781` | `skills/workers-best-practices/` |
| `cf-cli` | https://github.com/cloudflare/skills | `632f781` | `skills/cf-cli/` |

- Copy `skills/drizzle/` from the installed `apps/back/node_modules/drizzle-kit` when bumping it.
  Use `drizzle-kit skills version` to check the revision. The project uses generated migrations only.
  Never use `drizzle-kit push` or `pull`, even if upstream examples do.
- Keep the Elysia 1.4 skill until upgrading the API. The next upstream revision (`1466d85`) targets Elysia 2.
- For shadcn-svelte, omit the screenshots in `assets/`, the script's test, `evals/` and `agents/openai.yml`.
  Use the shadcn-svelte CLI for these components and adapt upstream imports to the project's `#lib/*` paths.

Keep the [Svelte](svelte-LICENSE) and [shadcn-svelte](shadcn-svelte-LICENSE) MIT notices and the
[Cloudflare Apache 2.0 license](cloudflare-LICENSE). `drizzle-kit` declares MIT in its package metadata
and ships no separate license file. The pinned `elysiajs/skills` revision contains no license file.
[M4's MIT license](../../LICENSE) covers its own work.
