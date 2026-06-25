/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/CreateNewCostLibrary.md

import { test, expect } from "../../fixtures/index";
import { CostLibrariesPage } from "../../pages/cost-libraries.page";
import { CostLibraryItemPage } from "../../pages/cost-library-item.page";
import { CREATE_NEW_COST_LIBRARY_DATA as data } from "../data/create-new-cost-library.data";

test.setTimeout(90_000);

test.describe("Create New Cost Library", () => {
  let costLibraryName: string;
  let costLibraryId: string | null = null;

  test.beforeEach(() => {
    costLibraryName = `${data.namePrefix} ${Date.now()}`;
    costLibraryId = null;
  });

  test.afterEach(async ({ costLibrariesApi }) => {
    if (costLibraryId && /^[a-f0-9-]+$/.test(costLibraryId)) {
      await costLibrariesApi.deleteCostLibrary(costLibraryId)
        .then(() => console.log(`[afterEach] Successfully deleted cost library "${costLibraryName}"`))
        .catch((e: unknown) => {
          const safeId = costLibraryId!.replace(/[^a-f0-9-]/g, "");
          console.warn(`[afterEach] Failed to delete cost library "${safeId}": ${e instanceof Error ? e.message : String(e)}`);
        });
    }
  });

  test("Create New Cost Library and verify it appears in the list", async ({
    page,
  }) => {
    const librariesPage = new CostLibrariesPage(page);
    const libraryItemPage = new CostLibraryItemPage(page);

    // 1. Navigate to /libraries and wait for the page to fully render
    await librariesPage.goto();

    // 2. Click the Add Cost Library button
    await librariesPage.addCostLibraryButton.click();

    // 3. In the name field, enter "Automation Cl <timestamp>"
    await librariesPage.nameInput.fill(costLibraryName);

    // 4. Submit/confirm the creation of the new cost library
    await librariesPage.createLibraryButton.click();

    // Wait for navigation away from the create page to the detail page
    await page.waitForURL((url) => {
      const path = url.pathname;
      return path.includes("/libraries/costs/") && !path.endsWith("/create");
    });
    const idMatch = new URL(page.url()).pathname.match(/\/libraries\/costs\/([a-f0-9-]{36})/);
    costLibraryId = idMatch?.[1] ?? null;
    expect(costLibraryId, "Expected a valid UUID cost library ID in the URL").toBeTruthy();

    // 5. Wait for any loading spinner to clear.
    await libraryItemPage.spinner.waitFor({ state: "hidden", timeout: 30_000 });

    // 6. Assert: The breadcrumb shows the created library name.
    // #bcrumb1 is the non-clickable current-page span in the breadcrumb component.
    // #title-header-text only exists inside the Settings panel, not on the main detail page.
    await expect(libraryItemPage.breadcrumb).toHaveText(costLibraryName);

    // Open the Settings panel to verify the button is accessible.
    await libraryItemPage.settingsButton.click();

    // 7. Assert: The settings panel input shows the library name.
    // titleHeader maps to <input id="name-"> rendered by <text-input [id]="'name-'">,
    // so use toHaveValue() rather than toHaveText().
    await expect(libraryItemPage.titleHeader).toHaveValue(costLibraryName, { timeout: 15_000 });

    // 8. Navigate back to /libraries
    await librariesPage.goto();

    // 9. Assert: A card with the cost library name is visible in the libraries list
    await expect(page.getByText(costLibraryName)).toBeVisible();
  });
});
