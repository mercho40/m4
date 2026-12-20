---
name: test-app
description: Check the running app in a browser before code review. Use for visible changes in apps/web, sign-in, sessions, API routes the web app calls, or a request to run, try or screenshot the app.
---

# Test the running app

Adapted from the approach in T3 Code's `test-t3-app`. Start from the current [setup guide](../../../README.md),
routes and end-to-end tests. Check the flow a person would use, including the way back.

## Start the app

1. Follow the project's local setup. If only one env file is missing, copy only its example and match
   the existing app's local `BETTER_AUTH_SECRET` without printing it. Never overwrite developer env files.
2. Verify that the API targets local Postgres before migrating. The starter uses `docker compose up -d --wait`
   followed by `bun run db:migrate`. Never drop or reset a developer database without asking.
3. Check the configured ports (defaults 3000 and 3001). Reuse a server only if you can confirm it belongs
   to this checkout. Never kill someone else's process.
4. Run `bun run dev` in the background if needed. Keep its PID and wait for the API health endpoint
   and web app to respond. The defaults are `http://localhost:3000/health` and `http://localhost:3001`.

## Walk the flow

Use a browser permitted by the host. Inspect the rendered change even when `bun run e2e` passes.

- For authentication, follow the current signup and login paths. Use a fresh local test identity.
  Check the protected page signed out, after signing up, after reloading, after signing out and after
  signing back in. Check expired or revoked sessions when relevant. The starter's
  [Playwright test](../../../e2e/tests/auth.e2e.ts) shows the default routes.
- Check the changed flow, errors and recovery in the applicable signed-in and signed-out states.
  Look at a phone width (390 px) and a laptop width. Check affected themes and languages.
- For a visible PR change, capture before and after screenshots outside git. Use synthetic data and
  check for private details before attaching them to a PR.

## Finish

Stop only the processes you started unless the user wants to keep looking. Report the flows, user
states and widths you saw. Mention gaps such as unavailable provider credentials or production cookies
that a local run cannot exercise.
