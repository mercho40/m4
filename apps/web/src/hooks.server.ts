import { error, redirect } from "@sveltejs/kit";
import type { Handle, HandleFetch, HandleServerError } from "@sveltejs/kit/hooks";
import { getSession } from "#lib/server/session.js";
import { PUBLIC_API_URL } from "$app/env/public";

const API_ORIGIN = new URL(PUBLIC_API_URL).origin;

export const handle: Handle = async ({ event, resolve }) => {
	const protectedRoute = event.route.id?.startsWith("/(protected)");
	event.locals.user = null;

	// Only the landing page redirects based on identity. Even a 404 would
	// otherwise trigger a database lookup when the cookie cache lapses.
	if (protectedRoute || event.route.id === "/") {
		try {
			event.locals.user = (await getSession(event))?.user ?? null;
		} catch (cause) {
			console.error("[auth] session check failed", cause);
			if (protectedRoute) error(503, "We couldn't check your session. Please try again shortly.");
		}
	}

	// Guards every route in src/routes/(protected)/. It lives here rather than
	// in a layout load, which runs concurrently with the page's own load and
	// never runs at all for form actions or +server.ts endpoints.
	if (!event.locals.user && protectedRoute) {
		redirect(303, "/login");
	}

	return resolve(event);
};

// In production the app and the API are sibling subdomains sharing a parent
// cookie domain. SvelteKit deliberately does not forward such cookies through
// `event.fetch` — it "has no way to know which domain the cookie belongs to" —
// so server-side calls to the API would arrive unauthenticated. Attaching the
// cookie here fixes it once, for every `event.fetch` caller.
export const handleFetch: HandleFetch = ({ event, request, fetch }) => {
	if (new URL(request.url).origin === API_ORIGIN) {
		const cookie = event.request.headers.get("cookie");
		if (cookie) request.headers.set("cookie", cookie);
	}

	return fetch(request);
};

// SvelteKit 3 routes *every* error through this hook, not just unexpected ones.
// App errors (thrown with `error(...)`) and framework errors (404s and the
// like) already carry a body that is safe to show, and a 404 is not an incident
// worth an id or a log line — so only genuinely unexpected errors are reported.
export const handleError: HandleServerError = ({ kind, error, event }) => {
	if (kind === "app" || kind === "framework") return error;

	const errorId = crypto.randomUUID();

	// The full error stays server-side; the client only ever sees the generic
	// message plus this id, which is enough to correlate a support report.
	console.error(`[server ${errorId}] ${event.request.method} ${event.url.pathname}`, error);

	return { errorId };
};
