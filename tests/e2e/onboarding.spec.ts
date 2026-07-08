import { expect, test } from "@playwright/test";

test.describe("public onboarding and auth entry", () => {
  test("marketing funnel answers who, pain, outcome, proof, process, and CTA", async ({ page }) => {
    await page.goto("/marketing");

    await expect(page.getByRole("heading", { name: /turn messy scope calls into client-safe proposals/i })).toBeVisible();
    await expect(page.getByText(/for fractional CTOs, agencies, and technical founders/i)).toBeVisible();
    await expect(page.getByText(/before: scope lives in calls, spreadsheets, and vibes/i)).toBeVisible();
    await expect(page.getByText(/after: a shareable proposal snapshot/i)).toBeVisible();
    await expect(page.getByText(/clerk auth, org-scoped convex data, immutable snapshots/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /create your first proposal/i })).toHaveAttribute("href", "/sign-up");
  });

  test("pricing page presents subscription and deposit CTAs", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.getByRole("heading", { name: /pricing built around proposal trust/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /proposal deposit checkout/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /start with scope playground/i })).toHaveAttribute("href", "/sign-up");
  });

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

  test("new user reaches priced value moment in three primary clicks", async ({ page }) => {
    await page.goto("/onboarding/value-moment");

    let primaryClicks = 0;
    const clickPrimary = async (name: RegExp) => {
      primaryClicks += 1;
      await page.getByRole("button", { name }).click();
    };

    await expect(page.getByRole("heading", { name: /three-click proposal path/i })).toBeVisible();
    await clickPrimary(/choose starter project/i);
    await clickPrimary(/add starter scope/i);
    await clickPrimary(/show priced options/i);

    await expect(page.getByTestId("value-moment")).toContainText(/recommended proposal/i);
    await expect(page.getByTestId("value-moment")).toContainText(/scenario b/i);
    expect(primaryClicks).toBeLessThanOrEqual(3);
  });
});
