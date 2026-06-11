/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/CreateNewCostLibrary.md

import { test, expect, AUTH_FILE } from "../../fixtures/index";
import { extractBearerToken } from "../../auth/token-helper";
import { CostLibraries } from "../../apis/cost-libraries/cost-libraries";

test.setTimeout(90_000);

test.describe("Create New Cost Library", () => {
  let costLibraryName: string;
  let costLibraryId: string | null = null;

  test.beforeEach(() => {
    costLibraryName = `Automation Cl ${Date.now()}`;
    costLibraryId = null;
  });

  test.afterEach(async ({ request, envConfig }) => {
    if (costLibraryId && /^[a-f0-9-]+$/.test(costLibraryId)) {
      let token: string;
      try {
        token = extractBearerToken(AUTH_FILE);
      } catch (e) {
        console.warn(`[afterEach] Could not extract bearer token for API cleanup. ${e instanceof Error ? e.message : String(e)}`);
        return;
      }
      const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
      const api = new CostLibraries(request, token, apiBaseUrl);
      try {
        await api.deleteCostLibrary(costLibraryId);
        console.log(`[afterEach] Successfully deleted cost library "${costLibraryName}"`);
      } catch (e) {
        const safeId = costLibraryId.replace(/[^a-f0-9-]/g, "");
        console.warn(`[afterEach] Failed to delete cost library "${safeId}": ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  });

  test("Create New Cost Library and verify it appears in the list", async ({
    page,
    envConfig,
  }) => {
    // 1. Navigate to /libraries and wait for the page to fully render
    await page.goto("/libraries");
    await page.locator("#add-cost-libraryButton").waitFor({ state: "visible", timeout: 15_000 });

    // 2. Click the Add Cost Library button
    await page.getByRole("button", { name: "Add Cost Library" }).click();

    // 3. In the name field, enter "Automation Cl <timestamp>"
    await page.getByRole("textbox", { name: /name/i }).fill(costLibraryName);

    // 4. Submit/confirm the creation of the new cost library
    await page.getByRole("button", { name: "Create", exact: true }).click();

    // Wait for navigation away from the create page to the detail page
    await page.waitForURL((url) => {
      const path = url.pathname;
      return path.includes("/libraries/costs/") && !path.endsWith("/create");
    });
    const idMatch = new URL(page.url()).pathname.match(/\/libraries\/costs\/([a-f0-9-]{36})/);
    costLibraryId = idMatch?.[1] ?? null;
    expect(costLibraryId, "Expected a valid UUID cost library ID in the URL").toBeTruthy();

    // 5. Wait for any loading spinner to clear, then click Settings
    await page.locator(".spinner-container").waitFor({ state: "hidden", timeout: 30_000 });
    await page.locator('[title="Settings"]').click();

    // 6. Assert: The name displayed in the header matches the created name
    await expect(page.locator("#title-header-text")).toHaveText(costLibraryName);

    // 7. Assert: The page breadcrumb displays the cost library name
    await expect(page.locator("#bcrumb1")).toHaveText(costLibraryName);

    // 8. Navigate back to /libraries
    await page.goto("/libraries");
    await page.locator("#add-cost-libraryButton").waitFor({ state: "visible", timeout: 15_000 });

    // 9. Assert: A card with the cost library name is visible in the libraries list
    await expect(page.getByText(costLibraryName)).toBeVisible();
  });
});
