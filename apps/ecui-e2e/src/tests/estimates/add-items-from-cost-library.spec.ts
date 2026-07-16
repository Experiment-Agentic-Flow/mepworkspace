/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/estimates/add-items-from-cost-library.md

import { test, expect } from "../../fixtures/index";
import { EstimateSpreadsheetPage } from "../../pages/estimate-spreadsheet.page";
import { EstimatesPage } from "../../pages/estimates.page";
import { generateRunId } from "../../utils/run-id";
import {
  clearPendingEstimateCleanup,
  registerPendingEstimateCleanup,
} from "../../utils/save-runtime-ids";

const ADD_ESTIMATE_PAYLOAD = {
  laborUnits: "Trimble Labor",
  contentLanguage: "en",
  customPayload: JSON.stringify({
    misc: {},
    jobEstimate: { jobSize: 2000, jobUnit: "sqft" },
    client: {},
    wbs: {},
  }),
} as const;

test.setTimeout(240_000);

test.describe("Estimate - Add items from Cost Library", () => {
  test.describe.configure({ mode: "serial" });

  let estimateId: string | null = null;
  let costLibraryId: string | null = null;

  test.beforeEach(() => {
    estimateId = null;
    costLibraryId = null;
  });

  test.afterEach(async ({ estimatesApi, costLibrariesApi }) => {
    if (estimateId && /^[a-f0-9-]{36}$/i.test(estimateId)) {
      registerPendingEstimateCleanup(estimateId);
      try {
        await estimatesApi.deleteEstimate(estimateId);
        clearPendingEstimateCleanup(estimateId);
      } catch (e) {
        console.warn(
          `[afterEach] Failed to delete estimate ${estimateId}: ${
            e instanceof Error ? e.message : String(e)
          }`
        );
      }
    }

    if (costLibraryId && /^[a-f0-9-]{36}$/i.test(costLibraryId)) {
      try {
        await costLibrariesApi.deleteCostLibrary(costLibraryId);
      } catch (e) {
        console.warn(
          `[afterEach] Failed to delete cost library ${costLibraryId}: ${
            e instanceof Error ? e.message : String(e)
          }`
        );
      }
    }
  });

  test("Create Cost Library item via API, create estimate via API, add item through Add items dialog", async ({
    page,
    getLogin,
    estimatesApi,
    costLibrariesApi,
  }) => {
    const spreadsheetPage = new EstimateSpreadsheetPage(page);
    const estimatesPage = new EstimatesPage(page);
    const runId = generateRunId();

    const estimateName = `${EstimatesPage.generateUniqueName()} CL-${runId}`;
    const costLibraryName = `Automation CL AddItems ${runId}`;
    const itemCode = "1111";
    const itemDescription = "Fencing demolition, remove barbed wire, 5 strands";
    const itemPartNumber = "02";
    const itemTakeoffUnit = "EA";
    const ownerEmail = getLogin("ProjectOwner").userName;

    // Step 1: create Cost Library via API
    costLibraryId = await costLibrariesApi.createCostLibrary(costLibraryName);

    // Step 1b: activate Cost Library via API (isOnline=true)
    await costLibrariesApi.activateCostLibrary(costLibraryId);

    // Step 2: create Cost Library Item via API with the same core fields used by add-cost-library-item
    const createdItem = await costLibrariesApi.createCostLibraryItem({
      libraryId: costLibraryId,
      code: itemCode,
      description: itemDescription,
      takeoffUnit: itemTakeoffUnit,
      partNumber: itemPartNumber,
      keyQuantityType: "",
      priceCode: "",
      note: "",
      memo: "",
      imageId: "",
      imageName: "",
      formulaId: "",
      costs: {},
      workBreakDownIds: {},
      isAssemblyHeader: false,
      isDeleted: false,
      isTaxable: false,
    });

    // Step 2b: set item Cost Type via API (Labor) using the same cost patch shape used by UI updates
    const laborCostType = (await costLibrariesApi.getAllCostTypes()).find(
      (ct) => (ct.name ?? "").toLowerCase() === "labor"
    );
    if (!laborCostType?.id) {
      throw new Error("[add-items-from-cost-library] Could not resolve Labor cost type id from /costlibraries/costtypes");
    }
    const laborCostKey = laborCostType.code?.trim() || "Labor";
    await costLibrariesApi.patchCostLibraryItem(createdItem.id, [
      {
        op: "add",
        path: `/costs/${laborCostKey}`,
        value: { costTypeId: laborCostType.id },
      },
      {
        op: "add",
        path: `/costs/${laborCostKey}/conversion`,
        value: 100,
      },
      {
        op: "add",
        path: `/costs/${laborCostKey}/rate`,
        value: 20,
      },
    ]);

    // Step 3: create Estimate via API
    const estimate = await estimatesApi.addEstimate({
      name: estimateName,
      estimatorName: ownerEmail,
      ...ADD_ESTIMATE_PAYLOAD,
    });
    estimateId = estimate.id;
    expect(estimateId).toMatch(/^[a-f0-9-]{36}$/i);

    // Step 4: open API-created estimate from grid
    let estimateVisible = false;
    for (let attempt = 0; attempt < 4; attempt++) {
      await estimatesPage.goto();
      estimateVisible = await estimatesPage
        .estimateNameCell(estimateName)
        .first()
        .isVisible({ timeout: 8_000 })
        .catch(() => false);
      if (estimateVisible) {
        break;
      }
      await page.reload();
    }
    expect(estimateVisible).toBeTruthy();
    await estimatesPage.estimateNameCell(estimateName).dblclick();
    await page.waitForURL(
      (url) => url.pathname.includes(`/estimates/${estimateId}`),
      { timeout: 30_000 }
    );
    await spreadsheetPage.waitForEstimatePageReady();
    await spreadsheetPage.openAddItemsModal();

    // Step 5: choose cost library, search item, add to takeoff list, commit
    await spreadsheetPage.selectAddItemsCostLibrary(costLibraryName);
    await spreadsheetPage.searchAddItems(itemDescription);
    await spreadsheetPage.addSearchResultToTakeoffByDescription(itemDescription);
    await spreadsheetPage.confirmAddItems();

    // Step 6: verify item appears on estimate spreadsheet
    await spreadsheetPage.scrollColumnIntoView("code");
    const insertedRow = spreadsheetPage.rowByCode(itemCode);
    await expect(page.getByRole("gridcell", { name: itemCode, exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await expect(insertedRow).toContainText(itemDescription, { timeout: 30_000 });
    await expect(insertedRow).toContainText(/100(?:\.0+)?/, { timeout: 30_000 });
    await expect(insertedRow).toContainText(/20(?:\.0+)?/, { timeout: 30_000 });

    // Step 7: manual cleanup in UI — delete the added item row via Delete button
    await spreadsheetPage.selectRowByCode(itemCode);
    await spreadsheetPage.deleteSelectedRow();
    await expect(page.getByRole("gridcell", { name: itemCode, exact: true })).toHaveCount(0, { timeout: 30_000 });

    // Step 8: cleanup via API — delete created estimate
    await estimatesApi.deleteEstimate(estimateId);
    estimateId = null;
  });
});
