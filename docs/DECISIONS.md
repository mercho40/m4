# Decisions

Settled product and architecture decisions, each with the reason it was made. Read before designing; change one through
a PR. `AGENTS.md` holds the rules that follow from them; this file holds the why.

## Settled

- **D-1. The web app and the API live on subdomains of one parent domain.** The session cookie is set by the API and
  read by the web server, so both origins must receive it (`COOKIE_DOMAIN`). Unrelated domains break sign-in, and
  Safari's ITP blocks the cookie outright.
- **D-2. `main` is production; GitHub Actions deploys it, API first.** One job (`deploy.yml`) runs migrations, then the
  API, then the web app, so a new web build never calls an endpoint that isn't live yet. Nothing else deploys the web
  app: no Workers Git integration.
- **D-3. Full-stack previews live on a separate parent domain** (`PREVIEW_DOMAIN`), in a separate Neon project
  so public previews never need production users or credentials. Haloy hosts the API.
  The web app runs as a Worker Preview on a preview-only custom domain. Production's cookies
  never reach preview code, and preview sign-in works because the preview API and web app share that domain. Previews
  share one cookie domain, so signing in to one signs you out of another; a per-preview cookie prefix would fix it if
  that starts to matter.
- **D-4. Migrations are expand-only and never edited once applied.** The migrator matches applied migrations by folder
  name, so an edit is silently skipped where it ran. Expand-only keeps an older API working on a newer schema, which
  is what makes rolling the API back safe.
- **D-5. One implementer and one review per PR.** The review is `review-loop` (a fresh independent reviewer, at most three
  rounds), or a `council` when the user asks for one. PR checks require its line in the description.
- **D-6. TypeScript stays on 6 for now.** svelte-check and SvelteKit accept TypeScript 7 only from 7.1, and
  typescript-eslint nothing above 6.0; both apps must declare the same `typescript` so they share one `elysia` copy.
  TypeScript 7 runs beside it as `@typescript/native` for `svelte-check --tsgo`. Revisit when
  typescript-eslint's peer range allows 7.1.
- **D-7. No dependency runs install scripts** (`trustedDependencies: []`). New versions install as soon as they are
  published: the earlier 3-day wait was dropped on 2026-12-18 (owner's call), to stay on the latest releases.
- **D-8. The web app runs on Cloudflare Workers.** Set `WORKER_REGION` near the API if cross-region
  session revalidation would add latency. The template leaves placement to Cloudflare by default.
- **D-9. The web app's per-deployment values live in repository variables, not in committed files.** m4 is a template:
  the web app's build values and its domains are Actions variables, which `cloudflare.config.ts` reads while building, so
  a copy deploys without editing `apps/web` and the template itself can deploy without naming its own domains in every
  copy. The API's `haloy.yaml` still holds placeholders to replace.
- **D-10. `cf` ships the web app, and Vite runs and builds it.** Cloudflare recommends `cf` over Wrangler, and
  SvelteKit's adapter 10 reads only `cf`'s `cloudflare.config.ts`. `cf` does not support SvelteKit projects itself, so
  it only deploys what `vite build` wrote (`--prebuilt`). It has no rollback command: the Rollback workflow deploys the
  older version again.
- **D-11. Bun checks TypeScript in the API and Playwright and runs the shared lint rules.** Keep Svelte Check
  for component diagnostics and Vitest for SvelteKit's Vite-resolved modules. Bun's native compiler is experimental
  and warns about dynamic imports in Better Auth, so production still uses the bytecode build.

## Open

- Whether to register `drizzle-kit mcp`. Not now: it adds nothing the CLI's `--output json` lacks, and it hands agents
  `push` and `fix_conflicts`, which write to a live database or delete migration folders.
