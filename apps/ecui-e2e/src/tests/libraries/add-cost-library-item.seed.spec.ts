/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file add-cost-library-item.seed.spec.ts
 *
 * Seed test for the Playwright Agents loop (planner -> generator -> healer)
 * for the "Add Item in Cost Library" scenario.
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
 * Authenticates, creates a Cost Library via API, and lands on that library's
 * detail page. This is the canonical starting state for any UI test that
 * creates / edits / deletes Cost Library Items via the UI.
 */

import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";
import { extractBearerTokenFromPage } from "../../auth/token-helper";
import { CostLibraries } from "../../apis/cost-libraries/cost-libraries";

test.setTimeout(90_000);

test.describe("Add Cost Library Item seed", () => {
  let costLibraryId: string | null = null;

  test.afterEach(async ({ page, request, envConfig }) => {
    if (!costLibraryId) return;
    const token = await extractBearerTokenFromPage(page);
    if (!token) {
      console.warn("[afterEach] Could not extract bearer token; seed library may be orphaned.");
      return;
    }
    const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    const api = new CostLibraries(request, token, apiBaseUrl);
    try {
      await api.deleteCostLibrary(costLibraryId);
    } catch (e) {
      console.warn(`[afterEach] Failed to delete seed library "${costLibraryId}": ${e instanceof Error ? e.message : String(e)}`);
    }
  });

  test("lands on the authenticated Cost Library detail page", async ({
    page,
    request,
    getLogin,
    envConfig,
  }) => {
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });

    // Create a Cost Library via API to serve as the seed state
    const token = await extractBearerTokenFromPage(page);
    if (!token) throw new Error("[seed] Could not extract bearer token after login.");
    const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    const api = new CostLibraries(request, token, apiBaseUrl);
    const costLibraryName = `Automation CL Item ${Date.now()}`;
    costLibraryId = await api.createCostLibrary(costLibraryName);

    // Navigate directly to the cost library detail page
    await page.goto(`/libraries/costs/${costLibraryId}`);
    // Use the same readiness gate as the main spec: spinner gone = page data loaded
    await page.locator(".spinner-container").waitFor({ state: "hidden", timeout: 30_000 });

    // Verify we are on the correct Cost Library detail page
    // Scope to #title-header-text to avoid strict-mode violation caused by the
    // breadcrumb element also containing the same text.
    await expect(page.locator('#title-header-text')).toHaveText(costLibraryName, { timeout: 15_000 });
  });
});
