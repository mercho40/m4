import type { PageServerLoad } from "./$types";

// Keep personal data out of the shared layout, which survives client navigation.
export const load: PageServerLoad = ({ locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	return { email: locals.user?.email };
};
