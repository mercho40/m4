import { bindings, defineConfig } from "cf/config";

// Read when the web app is built: the adapter writes the result into
// .cloudflare/output, which `cf deploy --prebuilt` ships. m4 is a template, so
// what differs per deployment comes from the environment (Actions variables),
// never from lines here. Each name read here is in turbo.json's `build.env`,
// or a cached build would ship another deployment's values.
const { PUBLIC_SITE_URL, WEB_DOMAIN, PREVIEW_DOMAIN, WORKER_NAME, WORKER_REGION } = process.env;
const traceRate = Number(process.env.WORKER_TRACE_SAMPLE_RATE || 0);
if (!(traceRate >= 0 && traceRate <= 1)) {
	throw new Error("WORKER_TRACE_SAMPLE_RATE must be between 0 and 1");
}

export default defineConfig({
	worker: {
		name: WORKER_NAME || "m4-web",
		// No newer than the installed workerd supports (its version is a date).
		compatibilityDate: "2026-11-10",
		// AsyncLocalStorage, which SvelteKit needs; not the rest of Node's APIs.
		compatibilityFlags: ["nodejs_als"],
		// Set this to the API's region when server-side requests cross regions.
		placement: WORKER_REGION ? { region: WORKER_REGION } : undefined,
		// Without WEB_DOMAIN the Worker serves only its workers.dev URL.
		// app.<PREVIEW_DOMAIN> serves Worker Previews (pr-<n>.app.<PREVIEW_DOMAIN>)
		// and never production traffic.
		domains: [
			...(WEB_DOMAIN ? [WEB_DOMAIN] : []),
			...(PREVIEW_DOMAIN ? [{ hostname: `app.${PREVIEW_DOMAIN}`, production: false, previews: true }] : []),
		],
		workersDev: true,
		previewUrls: true,
		observability: {
			enabled: true,
			traces: { enabled: traceRate > 0, headSamplingRate: traceRate },
		},
		env: {
			ASSETS: bindings.assets(),
			PUBLIC_SITE_URL: PUBLIC_SITE_URL ? bindings.text(PUBLIC_SITE_URL) : undefined,
			// Its value goes with the deploy (`--secrets-file`), never in the build.
			BETTER_AUTH_SECRET: bindings.secret(),
		},
	},
});
