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
import { test, expect } from "../../fixtures/index";
import { CostLibraries } from "../../apis/cost-libraries/cost-libraries";
import { CostLibraryItemPage } from "../../pages/cost-library-item.page";

test.setTimeout(90_000);

test.describe("Add Cost Library Item seed", () => {
  let costLibraryId: string | null = null;

  test.afterEach(async ({ request, bearerToken, apiBaseUrl }) => {
    if (!costLibraryId) return;
    const api = new CostLibraries(request, bearerToken, apiBaseUrl);
    await api.deleteCostLibrary(costLibraryId).catch((e) =>
      console.warn(`[afterEach] Failed to delete seed library: ${e instanceof Error ? e.message : String(e)}`)
    );
  });

  test("lands on the authenticated Cost Library detail page", async ({
    page,
    request,
    bearerToken,
    apiBaseUrl,
  }) => {
    const libraryPage = new CostLibraryItemPage(page);

    // Create a Cost Library via API to serve as the seed state
    const api = new CostLibraries(request, bearerToken, apiBaseUrl);
    const costLibraryName = `Automation CL Item ${Date.now()}`;
    costLibraryId = await api.createCostLibrary(costLibraryName);

    // Navigate directly to the cost library detail page
    await page.goto(`/libraries/costs/${costLibraryId}`);

    // #bcrumb1 is the non-clickable library name span in the breadcrumb
    // ("Cost Libraries > <name>"). It is the reliable readiness gate on the
    // library detail page; #title-header-text only exists inside the Settings panel.
    await expect(libraryPage.breadcrumb).toHaveText(costLibraryName, { timeout: 30_000 });
  });
});
