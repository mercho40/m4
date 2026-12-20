import { getSiteOrigin } from "#lib/server/site-url.js";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = ({ url }) => ({
	siteUrl: getSiteOrigin(url),
});
