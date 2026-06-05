/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file create-estimate.seed.spec.ts
 *
 * Seed test for the Playwright Agents loop (planner -> generator -> healer)
 * for the "Create Estimate" scenario.
 *
 * What seed tests do
 * ------------------
 * Playwright Agents execute a seed test to bootstrap the browser into the
 * exact state the scenario starts from. The planner runs the seed once to
 * explore from a realistic starting point; the generator includes the seed
 * file as context in the generated `.spec.ts` (`// seed: <path>` comment).
 *
 * What it does
 * ------------
 * Authenticates and lands on the Estimates listing page (/estimates).
 * This is the canonical starting state for any UI test that creates / edits /
 * deletes Estimates via the UI.
 */

import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";

test.setTimeout(90_000);

test.describe("Estimate seed", () => {
  test("lands on the authenticated Estimates page", async ({
    page,
    getLogin,
    envConfig,
  }) => {
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });

    await page.goto("/estimates");
    await page.locator("#content").waitFor({ state: "visible" });

    // Verify we are on the Estimates page
    await expect(page.locator("#content")).toBeVisible();
  });
});
