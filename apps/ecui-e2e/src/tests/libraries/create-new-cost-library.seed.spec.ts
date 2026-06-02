/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file create-new-cost-library.seed.spec.ts
 *
 * Seed test for the Playwright Agents loop (planner -> generator -> healer)
 * for the "Create New Cost Library" scenario.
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
 * Authenticates and lands on the Cost Libraries listing page (/libraries).
 * This is the canonical starting state for any UI test that creates / edits /
 * deletes Cost Libraries via the UI.
 */

import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";

test.setTimeout(90_000);

test.describe("Cost Library seed", () => {
  test("lands on the authenticated Cost Libraries page", async ({
    page,
    getLogin,
    envConfig,
  }) => {
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });

    await page.goto("/libraries");
    await page.locator("#content").waitFor({ state: "visible" });

    // Verify we are on the Cost Libraries page
    await expect(page.locator("#section-title")).toHaveText("Cost Libraries");
  });
});
