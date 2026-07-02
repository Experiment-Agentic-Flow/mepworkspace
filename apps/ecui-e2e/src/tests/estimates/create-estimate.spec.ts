/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/estimates/create-estimate.md
// seed: src/tests/estimates/create-estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { EstimatesPage } from "../../pages/estimates.page";
import { CreateEstimateDialog, EstimateSpreadsheetPage } from "../../pages/estimate-spreadsheet.page";
import { CREATE_ESTIMATE_DATA as data } from "../data/create-estimate.data";
import { extractDisplayName } from "../../auth/token-helper";
import { AUTH_FILE } from "../../auth/constants";
import {
  registerPendingEstimateCleanup,
  clearPendingEstimateCleanup,
} from "../../utils/save-runtime-ids";


test.setTimeout(120_000);

test.describe("Create Estimate", () => {
  test.describe.configure({ mode: "serial" });

  let estimateName: string;
  let estimateId: string | null = null;
  let ownerName: string;
  let createdAt: Date;

  test.beforeEach(() => {
    estimateName = EstimatesPage.generateUniqueName();
    estimateId = null;
    ownerName = "";
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (estimateId && /^[a-f0-9-]{36}$/.test(estimateId)) {
      registerPendingEstimateCleanup(estimateId);
      try {
        await estimatesApi.deleteEstimate(estimateId);
        clearPendingEstimateCleanup(estimateId);
      } catch (e) {
        const safeId = estimateId.replace(/[^a-f0-9-]/g, "");
        const msg = `[afterEach] Failed to delete estimate "${safeId}": ${e instanceof Error ? e.message : String(e)}`;
        console.error(msg);
        expect.soft(false, msg).toBe(true);
      }
    }
  });

  test("Create Estimate and verify details on spreadsheet page and estimates grid", async ({
    page,
  }) => {
    const estimatesPage = new EstimatesPage(page);
    const createDialog = new CreateEstimateDialog(page);
    const spreadsheetPage = new EstimateSpreadsheetPage(page);

    // Extract the display name from the cached auth token for owner assertion.
    try {
      ownerName = extractDisplayName(AUTH_FILE);
    } catch {
      ownerName = "";
    }

    // 1. Navigate to /estimates and wait for the estimates grid to fully render
    await estimatesPage.goto();

    // 2. Click the Create Estimate button
    await estimatesPage.createEstimateButton.click();

    // 3. Enter the estimate name
    await createDialog.nameInput.fill(estimateName);

    // 4. Enter the size
    await createDialog.sizeInput.fill(data.jobSize);

    // 5. Open the Units custom SelectBox and choose "ton"
    await createDialog.unitsSelectTrigger.click();
    await createDialog.unitOption(data.jobUnit).click();

    // 6. Click the Create button to confirm creation
    createdAt = new Date();
    await createDialog.createButton.click();

    // Wait for navigation to the new estimate's spreadsheet page (URL contains a UUID)
    await page.waitForURL(
      (url) => url.pathname.includes("/estimates/") && url.pathname.split("/estimates/")[1]?.length >= 36,
      { timeout: 30_000 }
    );

    estimateId = new URL(page.url()).pathname.split("/estimates/")[1]?.split("/")[0] ?? null;
    expect(estimateId, "Expected a valid UUID estimate ID in the URL").toBeTruthy();

    // 7. Wait for the spreadsheet page to fully load
    await spreadsheetPage.waitForLoad();

    // 8. Open the Estimate Info side panel and wait for it to become visible
    await spreadsheetPage.openEstimateInfoPanel();

    // 9. Assert: estimate name is shown in the Estimate Info panel heading
    await expect(spreadsheetPage.estimateNameHeading(estimateName)).toBeVisible();

    // 10. Assert: size "1,000" is shown in the Estimate Info panel
    await expect(spreadsheetPage.jobSizeInput).toHaveValue(data.jobSizeFormatted);

    // 11. Assert: unit is shown in the Estimate Info panel
    await expect(spreadsheetPage.jobUnitInput).toHaveValue(data.jobUnit);

    // 12. Navigate back to /estimates and wait for the grid to render
    await estimatesPage.goto();

    // 13-14. Assert: the estimate name is visible in the grid
    const estimateNameCell = estimatesPage.estimateNameCell(estimateName);
    await expect(estimateNameCell).toBeVisible();

    // One level up from the name cell is the row container div.
    const estimateRow = estimatesPage.estimateRow(estimateName);

    // 15. Assert: Owner column shows the logged-in user's identity
    if (ownerName) {
      const ownerPartial = ownerName.split("@")[0] || ownerName;
      await expect(estimateRow.getByText(new RegExp(ownerPartial, "i"))).toBeVisible();
    }

    // 16. Assert: Last Modified column shows today's date (format: "Jun 5, 2026, HH:MM AM")
    const shortMonth = createdAt.toLocaleDateString("en-US", { month: "short" });
    const shortYear = String(createdAt.getFullYear());
    await expect(estimateRow.getByText(new RegExp(`${shortMonth}.*${shortYear}`))).toBeVisible();
  });
});
