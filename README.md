# M4

A full-stack TypeScript template with SvelteKit 3, Svelte 5, Tailwind CSS 4 and shadcn-svelte on the web,
Elysia and Eden Treaty for the API, and Better Auth backed by Drizzle and PostgreSQL. Bun runs the API
and Turborepo runs the workspace scripts.

## Start locally

If you're starting a project, create a repository with **Use this template**, keep `main` as the default
branch and clone your copy. Local development needs no hosting accounts, OAuth credentials or agent tools.
Install Bun 1.5.0 (see `packageManager`), Node.js 22.19 or newer (CI uses 24), Docker with Compose, and OpenSSL.
Use a POSIX shell or WSL. Free ports 3000, 3001 and 5432 first.

From the repository root, run once in a fresh checkout with no existing app env files.

```sh
bun install --frozen-lockfile
secret=$(openssl rand -base64 32)
for app in apps/back apps/web; do
  sed "s|^BETTER_AUTH_SECRET=.*|BETTER_AUTH_SECRET=$secret|" "$app/.env.example" > "$app/.env"
done
unset secret
docker compose up -d --wait
bun run db:migrate
bun run dev
```

Open [the web app](http://localhost:3001) and create an account with email and password.
The [API health endpoint](http://localhost:3000/health) should return `ok` in its status field.
Both apps need the same `BETTER_AUTH_SECRET`. Keep it local and generate a fresh one for production.

On later runs, start Docker Compose, apply any new migrations and run `bun run dev`.
Stop the apps with Ctrl+C and the database with `docker compose down`. The named volume keeps your data.

## Make it yours

- Set the name, description and optional public repository URL in [site.ts](apps/web/src/lib/site.ts).
  Replace the demo copy and metadata on the [landing page](apps/web/src/routes/+page.svelte).
  Rename the root package if desired, then run `bun install` and commit the updated lockfile.
  The local `m4` database names can stay as they are.
- GitHub and Google sign-in are optional. In `apps/back/.env`, set both the client ID and secret for
  each provider you enable. Register `http://localhost:3000/api/auth/callback/github` or
  `http://localhost:3000/api/auth/callback/google`. Restart the API. The forms show only providers
  the API registered. Browsers cache the list for up to a minute.
- Before deploying, choose unique Worker and Haloy app names, configure sibling domains and follow
  [the operations guide](docs/operations.md). Pushes to `main` deploy only configured services.
  Public previews require their own domain, secret and Neon project.
- Update this README with your project's name, purpose and setup. Adapt [AGENTS.md](AGENTS.md) and
  the [project skills](.agents/skills/README.md) to your team's workflow. Start the
  [decision log](docs/DECISIONS.md) when your team makes its first lasting choice.
- If you use GitHub Actions, [configure your repository's merge rules](docs/operations.md#the-main-ruleset).
  PR checks expect a Conventional Commit title and a review line in the [description](.github/pull_request_template.md).
  If you work without the bundled reviewers, use `Not reviewed: <reason>` and describe any human review separately.

## Checks and builds

Run `(cd e2e && bunx playwright install chromium)` once before browser tests.
Tests recreate disposable databases on the local Postgres server. If copies share a server, give each
its own `TEST_DATABASE_URL` (database ending in `_test`) and `E2E_DATABASE_URL` (ending in `_e2e`).
Playwright uses ports 3070 and 3071.

| Command | What it does |
| --- | --- |
| `bun run check` | Check formatting and run lint, types and tests for workspaces affected since `origin/main` |
| `bun run lint` | Run Bun's linter with the shared ESLint configuration and Svelte plugin |
| `bun run check-types` | Run Bun's checker for the API and Playwright, and Svelte Check for the web app |
| `bun run test` | Run API tests on Postgres and web tests with Vitest |
| `bun run e2e` | Test sign-up and sign-out in Chromium against a local Worker build |
| `bun run format:fix` | Format with `bun fmt` |
| `bun run build` | Build the API executable and Cloudflare Worker |
| `bun run start` | Build and run the production API locally |
| `bun run --cwd apps/back build:aot` | Try Bun's experimental native compiler in a separate `server-aot` executable |
| `bun run db:generate --name <change>` | Generate a migration after editing the schema |
| `bun run db:migrate` | Apply pending migrations |
| `bun run db:studio` | Open Drizzle Studio |

On a fresh `main`, the affected set can be empty. Run the individual scripts for a full check.
The experimental compiler warns about Better Auth's dynamic imports. Its executable needs the environment
exported at runtime. Docker and `start` use the regular bytecode build.

## License

The M4 starter is [MIT licensed](LICENSE). Keep its notice and the
[upstream notices](.agents/skills/README.md) with the code and skills you copy.
