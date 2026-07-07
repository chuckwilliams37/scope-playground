import { expect, test } from "@playwright/test";

test.describe("public onboarding and auth entry", () => {
  test("sign-in route gives a new user one clear auth action", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().includes("/_next/webpack-hmr")) {
        consoleErrors.push(message.text());
      }
    });

    await page.goto("/sign-in");

    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
    await expect(page.getByText(/continue to your proposal workspace/i)).toBeVisible();
    await expect(page.getByTestId("auth-stub")).toBeVisible();
    await expect(page.getByRole("link", { name: /continue to workspace/i })).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("sign-up route is reachable from a fresh public session", async ({ page }) => {
    await page.goto("/sign-up");

    await expect(page.getByRole("heading", { name: /create account/i })).toBeVisible();
    await expect(page.getByText(/start building client-safe proposal snapshots/i)).toBeVisible();
    await expect(page.getByTestId("auth-stub")).toBeVisible();
    await expect(page.getByRole("link", { name: /start shaping scope/i })).toBeVisible();
  });
});
