import { bindings, defineConfig } from "cf/config";

// Read when the web app is built: the adapter writes the result into
// .cloudflare/output, which `cf deploy --prebuilt` ships. m4 is a template, so
// what differs per deployment comes from the environment (Actions variables),
// never from lines here. Each name read here is in turbo.json's `build.env`,
// or a cached build would ship another deployment's values.
const { PUBLIC_SITE_URL, WEB_DOMAIN, PREVIEW_DOMAIN } = process.env;

export default defineConfig({
	worker: {
		name: "m4-web",
		// No newer than the installed workerd supports (its version is a date).
		compatibilityDate: "2026-11-10",
		// AsyncLocalStorage, which SvelteKit needs; not the rest of Node's APIs.
		compatibilityFlags: ["nodejs_als"],
		// Next to the API and its database in São Paulo (AWS sa-east-1): server-side
		// calls to the API, such as session revalidation in hooks.server.ts, would
		// otherwise cross the continent from wherever the visitor is. Static assets
		// are still served from the edge nearest the visitor.
		placement: { region: "aws:sa-east-1" },
		// Without WEB_DOMAIN the Worker serves only its workers.dev URL.
		// app.<PREVIEW_DOMAIN> serves Worker Previews (pr-<n>.app.<PREVIEW_DOMAIN>)
		// and never production traffic.
		domains: [
			...(WEB_DOMAIN ? [WEB_DOMAIN] : []),
			...(PREVIEW_DOMAIN ? [{ hostname: `app.${PREVIEW_DOMAIN}`, production: false, previews: true }] : []),
		],
		workersDev: true,
		previewUrls: true,
		observability: { enabled: true },
		env: {
			ASSETS: bindings.assets(),
			PUBLIC_SITE_URL: PUBLIC_SITE_URL ? bindings.text(PUBLIC_SITE_URL) : undefined,
			// Its value goes with the deploy (`--secrets-file`), never in the build.
			BETTER_AUTH_SECRET: bindings.secret(),
		},
	},
});
