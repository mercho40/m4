# Vendored agent skills

Copied verbatim from upstream rather than installed through a third-party CLI,
so the contents are reviewable in `git diff` and pinned to a known commit.

These live in `.agents/skills/` — the harness-neutral location — and
`.claude/skills` is a symlink to this directory so Claude Code finds them.
Both are tracked, so a fresh clone gets the skills and the symlink together.

| Skill | Upstream | Commit | Path in upstream |
|---|---|---|---|
| `drizzle` | `drizzle-kit` on npm | `1.0.0-rc.6` (skills revision 15) | `skills/drizzle/` |
| `elysiajs` | https://github.com/elysiajs/skills | `8fd8031` | `elysia/` |
| `shadcn-svelte` | https://github.com/huntabyte/shadcn-svelte | `bca34ee` | `skills/shadcn-svelte/` |
| `svelte-core-bestpractices` | https://github.com/sveltejs/ai-tools | `32e081d` | `tools/skills/svelte-core-bestpractices/` |
| `workers-best-practices` | https://github.com/cloudflare/skills | `632f781` | `skills/workers-best-practices/` |
| `cf-cli` | https://github.com/cloudflare/skills | `632f781` | `skills/cf-cli/` |

Keep the Svelte and shadcn-svelte MIT notices in [svelte-LICENSE](svelte-LICENSE) and
[shadcn-svelte-LICENSE](shadcn-svelte-LICENSE). Refresh notices alongside upstream copies.
`drizzle-kit` declares MIT in its package metadata and ships no separate license file.
The pinned `elysiajs/skills` revision contains no license file. M4's MIT license covers its own work.

In this workspace, follow the [project conventions](../../AGENTS.md#ui-components) when applying generic
examples. In particular, translate `$lib/components/ui/button` to `#lib/components/ui/button/index.js`.

To update, re-clone at a newer commit and copy the same directories:

```sh
git clone --depth 1 https://github.com/cloudflare/skills /tmp/cloudflare-skills
rm -r .agents/skills/cf-cli
cp -R /tmp/cloudflare-skills/skills/cf-cli .agents/skills/cf-cli
```

`elysiajs` stays at `8fd8031` while this repo is on Elysia 1.4: upstream's next commit (`1466d85`) rewrote the skill for
Elysia 2, whose API differs. Update it together with the move to Elysia 2.

`drizzle` ships inside the installed `drizzle-kit`, so it updates with it: after
bumping `drizzle-kit`, copy `skills/drizzle/` from the installed package
(`readlink -f apps/back/node_modules/drizzle-kit`). The skill's own staleness
check runs `drizzle-kit skills version` and tells you when they differ. Its fix,
`drizzle-kit skills`, runs the third-party `skills` CLI; copy instead.

From `shadcn-svelte`, the screenshots in `assets/`, the script's test, `evals/` and `agents/openai.yml` were dropped — not
used by the skill.
`svelte-code-writer` and the `svelte-file-editor` subagent from the same Svelte repo were dropped too: the first wraps
the Svelte MCP's tools in a CLI, and `.claude/settings.json` turns that MCP on; the second started a subagent for every
`.svelte` edit, against the one-implementer rule.

`workers-best-practices` and `cf-cli` replace the Cloudflare Claude Code plugin, which Codex could not use. Their
licence is `cloudflare-LICENSE` (Apache 2.0). The plugin's other skills were left out; its MCP server
(`https://mcp.cloudflare.com/mcp`) is set up per project in T3 Code.

## Adapted, not vendored

Rewritten for this repo, so updating them means reading upstream's changes, not copying. Their licence is
`tstack-LICENSE` (MIT, Theo Browne).

| Skill | From | Commit | What changed |
|---|---|---|---|
| `full-send` | https://github.com/t3dotgg/tstack | `b4260d8` | This repo's checks, proof and gate; squash-merges, then watches the deploy; stops before merging a design pass, a contract change, or one the live web app cannot survive while the API deploys first |
| `full-stop` | same | `b4260d8` | Points at `full-send`, without the merge; on pushback the PR becomes a draft, without upstream's `WIP:` title, which PR checks refuse |
| `review-loop` | same (`sol-loop`) | `b4260d8` | One independent reviewer available in the harness; at most 3 rounds |
| `modernize` | same | `b4260d8` | Migrations and `bun.lock` regenerated, never merged by hand |
| `council` | same | `b4260d8` | Three independent runs unless the user names members; decides a question by majority, or reviews a change for at most 3 rounds; on a PR it is the one review |
| `file-pr` | same | `b4260d8` | This repo's title rule, PR template, the review's line PR checks look for, labels and credit lines; folds in `leaving-pr-comments`' note for the rare comment |
| `takeover` | same | `b4260d8` | A new branch by default, `modernize` then `test-m4`, `review-loop` and `file-pr`; authors checked in `git log`, never an agent as co-author |
| `design-review` | same (`council`), and pingdotgg/t3code#25968's brief | `b4260d8` | Scores screenshots of m4's pages against reference apps the user picks per pass; one available reviewer by default; stops at 9 in every category or 5 rounds |

`test-m4` is written here after T3 Code's `test-t3-app` (https://github.com/pingdotgg/t3code, `780db26`): local
Postgres, a fresh user signed up at `/signup`, signed in and out.

Not taken: `babysit-pr` (this repo has no review bots; T3 Code's PR watcher covers CI), `leaving-pr-comments`
(agents here rarely comment; `file-pr` keeps its note) and `catch-up` (drops or modernizes an old thread's
work; `modernize` covers the PR half).

## Drizzle

The `drizzle` skill is vendored whole. It is sound for this repo: it targets
drizzle-kit 1.0's folder-per-migration layout, the `--output json` envelope,
`missing_hints` and `check`, all of which the installed `1.0.0-rc.6` has. Its
other dialects (MySQL, SQLite, MSSQL, CockroachDB, SingleStore) are threaded
through every topic file, not in files of their own, so they stay: cutting them
would break the verbatim copy for little gain, and only `SKILL.md` loads by
default. This repo generates and migrates; it never uses `push` or `pull`,
whatever the skill says about local iteration.

`drizzle-kit mcp` (a stdio MCP server exposing `generate`, `fix_conflicts`,
`push`, `pull`, `check`, `export` and `up`) is not registered in `.mcp.json`.
It adds nothing the CLI's `--output json` does not give, it has no `migrate`,
it reads `drizzle.config.ts` from its own working directory (so it would need a
wrapper that starts it in `apps/back`), and it would hand agents `push` and
`fix_conflicts`, which write to a live database or delete migration folders.

## Deliberately not installed

- **shadcn/ui's skill and MCP** (`shadcn-ui/ui`) are React-bound but trigger on
  any `components.json`, which this repo has. They drive `npx shadcn@latest`
  subcommands that do not exist in the shadcn-svelte CLI.
