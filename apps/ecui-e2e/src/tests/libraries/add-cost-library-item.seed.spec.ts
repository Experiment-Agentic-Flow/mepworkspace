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
import { test, expect, AUTH_FILE } from "../../fixtures/index";
import { extractBearerToken } from "../../auth/token-helper";
import { CostLibraries } from "../../apis/cost-libraries/cost-libraries";
import { CostLibraryItemPage } from "../../pages/cost-library-item.page";

test.setTimeout(90_000);

test.describe("Add Cost Library Item seed", () => {
  let costLibraryId: string | null = null;

  test.afterEach(async ({ request, envConfig }) => {
    if (!costLibraryId) return;
    let token: string;
    try {
      token = extractBearerToken(AUTH_FILE);
    } catch (e) {
      console.warn(`[afterEach] Could not extract bearer token; seed library may be orphaned. ${e instanceof Error ? e.message : String(e)}`);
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
    envConfig,
  }) => {
    const libraryPage = new CostLibraryItemPage(page);

    // Create a Cost Library via API to serve as the seed state
    const token = extractBearerToken(AUTH_FILE);
    const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    const api = new CostLibraries(request, token, apiBaseUrl);
    const costLibraryName = `Automation CL Item ${Date.now()}`;
    costLibraryId = await api.createCostLibrary(costLibraryName);

    // Navigate directly to the cost library detail page
    await page.goto(`/libraries/costs/${costLibraryId}`);

    // Wait for the title to appear with the correct text (proves page loaded)
    await expect(libraryPage.titleHeader).toHaveText(costLibraryName, { timeout: 30_000 });
  });
});
