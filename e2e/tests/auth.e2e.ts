import { expect, test } from "@playwright/test";

const PASSWORD = "correct horse battery staple";

test("protects account data through signup, sign-out and login", async ({ page }) => {
	const email = `${crypto.randomUUID()}@example.test`;

	// /signup is prerendered and signs up from the browser: wait for the page to
	// settle so the form is hydrated before it is submitted.
	await page.goto("/signup", { waitUntil: "networkidle" });
	await expect(page.getByRole("button", { name: /Google|GitHub/ })).toHaveCount(0);
	await page.getByLabel("Full Name").fill("E2E Person");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
	await page.getByLabel("Confirm Password").fill(PASSWORD);
	await page.getByRole("button", { name: "Create Account" }).click();

	await expect(page).toHaveURL("/account");
	await expect(page.getByText(email)).toBeVisible();

	// The root layout also renders on error pages.
	const missing = await page.request.get("/missing");
	expect(missing.status()).toBe(404);
	expect(await missing.text()).not.toContain(email);

	// A token without the short-lived cookie should restore the fast path.
	await page.context().clearCookies({ name: "better-auth.session_data" });
	const account = await page.reload();
	expect(account?.headers()["cache-control"]).toContain("no-store");
	await expect(page.getByText(email)).toBeVisible();
	expect((await page.context().cookies()).some(({ name }) => name === "better-auth.session_data")).toBe(true);

	await page.getByRole("button", { name: "Sign out" }).click();
	await expect(page).toHaveURL("/");
	await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();

	// Back used to redisplay the previous user's email without a server request.
	await page.goBack();
	await expect(page).toHaveURL("/signup");
	await expect(page.getByLabel("Full Name")).toHaveValue("");
	await expect(page.getByLabel("Email")).toHaveValue("");

	// Signed out on the server too: the protected route sends the visitor away.
	await page.goto("/account", { waitUntil: "networkidle" });
	await expect(page).toHaveURL("/login");

	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill(PASSWORD);
	await page.getByRole("button", { name: "Login", exact: true }).click();
	await expect(page.getByText(email)).toBeVisible();

	// A leftover cache alone must not restore a session.
	await page.context().clearCookies({ name: "better-auth.session_token" });
	await page.reload();
	await expect(page).toHaveURL("/login");
});
