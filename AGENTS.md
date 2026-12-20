# AGENTS.md

Guidance for AI coding agents working in this repository.

This is the canonical instructions file, read by any harness following the
`AGENTS.md` convention (`CLAUDE.md` only imports it).

## Working conventions

Use the smallest change that makes the behaviour clear. Follow the developer's instructions.
If a convention conflicts with the task, explain the conflict before departing from it.

These defaults describe the starter. Check the current code and [project decisions](docs/DECISIONS.md)
before assuming a product requirement. Keep project-specific rules here and reusable procedures in
the [skills](.agents/skills/README.md).

## Every change

1. Branch from `main` as `<type>/<summary>`.
2. Make the smallest change, and run the checks of what you touched
   (`bun run check`, and `bun run build` when the build could break).
3. Walk "Hit every surface" below.
4. Use [test-app](.agents/skills/test-app/SKILL.md) to check visible changes, sign-in,
   sessions and API routes the web app calls in a browser.
5. Review it with the `review-loop` skill before you open a PR or push new work
   to one, whether or not you were asked (`council` instead when the user asks
   for one). It writes the description's review line; without it, or a
   `Not reviewed: <why>`, PR checks fail.
6. File the PR with the `file-pr` skill, and fix what CI reports. `full-send`
   takes all of this to a merged PR, `full-stop` to one ready to merge. Finish
   someone else's work with `takeover`, which keeps their credit; bring an old
   PR up to date with `modernize`.

## Hit every surface

A change that works on the path you tried can be missing everywhere else.
Before calling it done:

- **Both apps.** An API change reaches the web app through Treaty types and
  through `hooks.server.ts`; a web change may need an API route, CORS or a
  cookie setting.
- **Signed in and signed out**, and a session that lapsed (the cookie cache's
  15 minutes) or was revoked.
- **Widths.** A phone and a laptop.
- **The way back.** If you added a way in, add the way out and the way to see
  it.
- **Local and production.** Cookies behave differently on `localhost` than on
  two subdomains ("Deployment").

## Commands

```bash
docker compose up -d --wait # Local Postgres 18 (user, password and database `m4`)
bun run db:migrate       # Apply migrations (db:generate, db:studio likewise)
bun run dev              # Both apps, via Turbo
bun run check            # Format check, then lint, types and tests of what changed since origin/main
bun run lint             # Bun lint with the shared ESLint configs
bun run check-types      # bun check for API and e2e, svelte-check for web
bun run test             # apps/back on real Postgres, apps/web with Vitest
bun run e2e              # Playwright, its own servers and database (e2e/)
bun run format:fix       # bun fmt, writes
bun run build
```

`bun scripts/setup-worktree.ts` prepares a worktree by linking the main checkout's local
env files and installing dependencies. The optional T3 Code integration calls it via `t3.json`.

Never `drizzle-kit push` or `pull`: every schema change goes through
`db:generate` and a committed migration.

## Architecture

Bun monorepo with Turborepo. Two apps (`apps/back`, `apps/web`), one shared
package (`packages/eslint-config`), and the Playwright suite in `e2e/`.

Every dependency's version lives once, in the root `package.json`'s
`workspaces.catalog`; workspaces write `"catalog:"`. Root `bunfig.toml` keeps
the isolated linker explicit. `trustedDependencies` is empty, so no dependency
runs install scripts.

**`apps/back`** (port 3000) — Elysia API server with Better Auth, Drizzle ORM, PostgreSQL.

**`apps/web`** (port 3001) — SvelteKit 3 with Svelte 5 runes, Tailwind CSS 4 and
`@sveltejs/adapter-cloudflare`. The starter's dark palette is the base theme in
`apps/web/src/routes/layout.css`. Check the current tokens and theme support before styling components.

### Type-Safe API Communication

Import `App` as a type from `@repo/back`. The API defines it in `apps/back/src/app.ts` and
re-exports it from `src/index.ts`. Use `createApi(event.fetch)` from `apps/web/src/lib/api.ts`
in server loads. The `handleFetch` hook forwards the visitor's cookie to the API origin,
which SvelteKit otherwise omits for a sibling subdomain.

Keep Better Auth under `.all("/api/auth/*")` with the full path intact. A bare mount catches
unrelated paths and a prefixed mount strips the prefix Better Auth needs for callbacks.

The web workspace's dependency on `@repo/back` invalidates its type check when the API changes.
It only needs types, so `apps/web/turbo.json` clears the inherited `^build` dependency.
List any libraries there that must build before the web app.

**Both apps must resolve the same `elysia` copy** for `treaty<App>` to type-check. Bun's isolated
installer creates a copy per set of resolved peers. Both apps declare `typescript` from the catalog.
The API uses `bun-types` because adding the optional peer `@types/bun` to only one app splits
`elysia`. Run `.github/scripts/single-copies.sh` after changing either app's dependencies.

Both apps and Playwright use TypeScript 7.1. Svelte Check detects it automatically.
Keep `@sveltejs/ts-content-mapper` in `apps/web/tsconfig.json` for `.svelte` files. Avoid
a global TypeScript override because `typescript-eslint` uses its own compatible version.

### Authentication Flow

- `apps/web/src/hooks.server.ts` resolves identity for the landing page and protected routes.
  Other routes receive `locals.user = null`. Opt in explicitly if another public page needs it.
  Both apps need the same `BETTER_AUTH_SECRET` for Better Auth's signed cookie cache. When the
  cache lapses, a remaining token triggers a recheck via `#lib/server/session.js`, which relays
  the refreshed cookie. On timeout or API failure, protected requests return 503 and the
  landing page stays public. Keep personal data in page loads with `private, no-store`.
  The shared layout can survive sign-out and also renders on error pages.
- Put protected web routes in `src/routes/(protected)/`. Keep the guard in the server hook so it
  runs before page loads, form actions and endpoints. A layout load cannot protect all three.
  Protect API routes separately with `{ auth: true }` in Elysia. The macro returns 401 for a
  missing session and provides `user` and `session` to the handler. A remotely revoked session
  can remain cached for 15 minutes. Use `{ auth: "fresh" }` on sensitive API routes that must
  check the database on every request. This checks session validity without asking for a password.
- The starter's sign-in forms preload `#lib/auth-client.js` on first focus and import it on
  submit. Keep credentialed CORS scoped to `WEB_URL`. Keep `method="POST"` to
  prevent a pre-hydration submit from putting passwords in a URL. Refresh loads after sign-in
  so they see the new cookie. Social callbacks use the canonical web origin.
- The starter prerenders login and signup. These pages need JavaScript for sign-in and cannot
  redirect an already signed-in visitor on the server. The browser fetches the registered
  provider names after hydration so OAuth credentials stay on the API. The landing page disables client-side
  rendering and can redirect signed-in visitors. Revisit these settings if the flow changes.

### Database

The PostgreSQL schema lives in `apps/back/src/db/schema.ts`. Keep Drizzle ORM and Kit pinned
together. For Drizzle 1.0, pass the relations from `src/db/relations.ts` to `drizzle` and use
`@better-auth/drizzle-adapter/relations-v2` with the explicit schema. Better Auth's joined
reads depend on the relation names `sessions`, `accounts` and `user`. Keep transactions enabled
to avoid partial writes on failed signup.

Keep `account.issuer` nullable and unindexed. Better Auth no longer supplies it on insert,
so a required column breaks signup. Social sign-in looks up `(provider_id, account_id)`.

Commit the entire generated folder under `apps/back/migrations/`, including `migration.sql`
and `snapshot.json`. Drizzle Kit diffs against the latest snapshot and records applied folder
names in `drizzle.__drizzle_migrations`. Preserve the supplied migrations, including the custom
SQL for adding and relaxing `account.issuer`.

Never edit, rename or delete a migration once it has been applied anywhere. The
migrator picks what to run by folder name alone (it stores a hash but never
compares it): an edited migration is skipped silently wherever it already ran,
and a renamed one runs again. CI's `migrations-unchanged.sh` enforces this
against `main`; fix a mistake with a new migration. Migrations are expand-only
(new tables, nullable or defaulted columns, indexes); a contract change (a drop
or rename) gets a `!` in the PR title and ships only once nothing deployed
reads the old shape. All pending migrations run in one transaction, so
`CREATE INDEX CONCURRENTLY` cannot go through the migrator.
`bunx drizzle-kit check` verifies the folder set.

### UI Components

Run the shadcn-svelte CLI in `apps/web`. Translate upstream `$lib` examples to local imports such as
`#lib/components/ui/button/index.js`. Keep shared dependencies in the root catalog.

Use `#lib/*` in the web app and `#back/*` in the API. Include the `.js` extension for TypeScript
modules. These subpath imports resolve from the importing file's nearest `package.json`, so the web
type check can follow API types across workspace boundaries without extra aliases.

Keep shared UI components under `src/lib/components/ui/` and app components under `src/lib/components/`.
Use `cn()` from `#lib/utils.js` for class merging.

## Environment Variables

Follow the [local setup](README.md#start-locally) to create both env files with the same generated
secret. Keep developer values private. Check each app's `.env.example` for the current settings.

- The API validates `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and `WEB_URL` in
  `apps/back/src/lib/env.ts`. Register a social provider only when both its credentials exist.
- Turborepo uses strict mode. List runtime variables in `globalPassThroughEnv` and hash build
  inputs. Turborepo infers `PUBLIC_*` for SvelteKit. The web test and its `transit` dependency
  exclude them so build URLs neither override `.env.test` nor invalidate test results. Keep
  `NODE_ENV` out of untracked build inputs. The API's `start` script sets it.
- Declare web variables in `apps/web/src/env.ts` with `defineEnvVars` for the `$app/env/public`
  and `$app/env/private` modules. Keep `BETTER_AUTH_SECRET` dynamic and required at runtime.
  Keep `.svelte-kit/generated/dev/` out of cached outputs because it can contain the secret.
- Supply absolute `PUBLIC_API_URL` and `PUBLIC_SITE_URL` values for builds. The API URL is inlined.
  The site URL is required for prerendered metadata and callbacks. At runtime the site URL may
  fall back to the request origin.

## Deployment

The included GitHub Actions workflows support optional deployments. A push to `main` runs
[Deploy](.github/workflows/deploy.yml). It reuses a passing PR test only for the identical
tree. Targets without tokens skip. For setup, first deploys, previews and rollbacks, follow
[operations](docs/operations.md). Use the Rollback workflow, never a local deploy.

- **Order.** Migrations run before the API, then the web app deploys. Ship the backward-compatible
  side of a coupled change first in its own PR. The old API must still work during migration.
- **Cookies.** For the included session flow, put the web app and API on sibling subdomains.
  Set `COOKIE_DOMAIN` to the shared parent so the web server receives cookies set by the API.
  Locally both use `localhost` and cookies ignore ports. Leave `COOKIE_DOMAIN` unset there.
- **Web.** Use Vite under Node for development and builds. The Cloudflare CLI only deploys
  the prebuilt app. The Cloudflare adapter writes
  `.cloudflare/output` for `cf deploy --prebuilt`. Use `bun run --cwd apps/web preview` after
  building to test locally on workerd. Keep per-deployment domains, Worker name and optional
  region in repository variables. Include build inputs read by `apps/web/cloudflare.config.ts`
  in Turbo's build hash. The workflow supplies the runtime secret separately. Only
  `nodejs_als` is enabled by default.
- **API.** Build from the repository root with `docker build -f apps/back/Dockerfile .` so Bun
  sees the workspace lockfile. The distroless image runs the compiled binary unprivileged on
  port 8080. Keep the SIGTERM handler for graceful shutdown as PID 1 and the health endpoint
  in sync with Haloy. Run migrations in the workflow using Drizzle Kit and `pg`. The runtime
  image contains neither the CLI nor its driver.

## Testing

- Test behaviour that can break: sign-up, sign-in and sessions, route
  protection, persistence and migrations, and the logic a bug fix changed.
  Don't test what types guarantee, copy, static markup, or that a process
  starts.
- Extend an existing test before adding one. Test at the lowest layer that
  fails without the fix.
- API tests use `bun test` in `apps/back`, `app.handle(request)` and real Postgres. The preload
  replaces the environment and rebuilds a database per worker from migrations. Use fresh data.
- Web tests use Vitest in Node with the committed `apps/web/.env.test`.
- Playwright runs its own API and web preview (ports 3070/3071) and rebuilds its database.
  Specs end in `.e2e.ts`. Install Chromium once with `(cd e2e && bunx playwright install chromium)`.
- To isolate projects sharing a Postgres server, set distinct `TEST_DATABASE_URL` and
  `E2E_DATABASE_URL` values. Database names must end in `_test` and `_e2e` respectively.
  Point both at disposable test databases only.

## Branches, PRs and deploys

- The included workflows target `main` and expect squash merges. Write a Conventional Commit
  title explaining the change. Open the description with the problem and include the review
  line required by [PR checks](.github/workflows/pr.yml).
- Keep one implementer and one independent review per PR. Before merging, verify the branch
  is up to date, `Test` and `PR checks` pass and the repository's review requirements are met.
- Keep unfinished features behind a flag or an unlinked route.

## Documentation

- Don't document what the code already says: no catalogues of routes, fields or
  files here or in `docs/`. A reason the code can't show goes in a short
  comment beside it.
- When a documented rule changes, rewrite or remove it. Don't append a second
  account.
- Record lasting project decisions and their reasons in `docs/DECISIONS.md`. Keep procedures in
  `docs/operations.md`. Keep task briefs, review scores and scratch notes out of the checkout.

## Agent tooling

Skills and their provenance are in [the skill index](.agents/skills/README.md). Use the host's available
tools for subagents, browser checks, PRs and CI. A missing reviewer must be disclosed. Never claim
approval or merge on the strength of a self-review.

`.mcp.json` registers the Svelte and Better Auth documentation servers. For Svelte work start with
`list-sections`, then `get-documentation` for the relevant use cases. Run `svelte-autofixer` on each
changed component until clean. If the server isn't exposed, `bunx @sveltejs/mcp <command>` provides
the same commands. Never upload project files to the playground.

## Documentation Lookup

Prefer these over recalling API surface from memory — several of these libraries
changed shape recently and the wrong-version answer is the common failure.

- **Turborepo:** `turbo docs <query>` returns URLs pinned to the installed
  version. Append `.md` to fetch any of them as
  markdown.
- **Tailwind is v4, CSS-first.** Theme config lives in `@theme` inside
  `apps/web/src/routes/layout.css` (declared in `components.json`). Never create
  a `tailwind.config.*` for this setup.
- **Bits UI:** fetch `https://bits-ui.com/docs/components/<name>/llms.txt` for a
  single component (~39 KB). Do NOT fetch `https://bits-ui.com/docs/llms.txt` —
  it is 1.9 MB.
- **shadcn-svelte:** append `.md` to any docs URL, e.g.
  `https://www.shadcn-svelte.com/docs/components/button.md`.
- **Drizzle:** `https://orm.drizzle.team/llms.txt` (37 KB index) — fetch the
  specific page from there; the installed version is 1.0, so read the
  `upgrade-v1`, `v0-v1-changes` and `relations-v2` pages over anything older.
  Skip `llms-full.txt`; it is 3.5 MB and mixes 0.x and 1.0 material.
- **Elysia:** `https://elysiajs.com/llms.txt`, and the vendored skill in
  `.agents/skills/elysiajs/` already covers the macro, lifecycle, Eden, CORS, and
  the Better Auth / Drizzle / SvelteKit integrations.
