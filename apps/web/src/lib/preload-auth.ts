// Overlap the download with typing. Submission still imports the client itself
// for autofill, immediate submissions and error handling.
export function preloadAuth(form: HTMLFormElement) {
	form.addEventListener("focusin", () => void import("#lib/auth-client.js").catch(() => {}), { once: true });
}
