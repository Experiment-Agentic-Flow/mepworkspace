/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/EstMep-EstimateTradeServiceItemTakeoff.md
// seed: src/Tests/EstMep/Estimate.seed.spec.ts

import { test, expect } from "../../Fixtures/index";
import type { IEstimateLineItem } from "../../Core/Configuration/types";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";
import { EstimatePage } from "../../Pages/estimate.page";
import type {
  ReplaceItemPanelPage,
  SelectedReplacementCells,
} from "../../Pages/replace-item-panel.page";

/**
 * Strip currency symbols, thousands separators, and whitespace from a
 * formatted grid-cell number string, then convert to a `number`.
 *
 * Mirrors the `parseGridNumber` normalisation used by
 * `AuditTrailGridPage.verifyRowFromBackend` so the values we store from
 * the Selected Replacement grid round-trip correctly through the verifier.
 *
 * Examples: `"1,767.30"` → `1767.3`, `"$2.531"` → `2.531`, `""` → `0`.
 */
function parseCellNum(raw: string): number {
  if (raw === "") return 0;
  const stripped = raw.trim().replace(/[^\d.\-]/g, "");
  if (stripped === "" || stripped === "-") return 0;
  const n = Number(stripped);
  return Number.isFinite(n) ? n : 0;
}



test.describe("Estimate Items Tab — Trade Service count-based takeoff (UI)", () => {
  
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  
  test.beforeEach(() => {
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItem(
          estimateIdForCleanup,
          createdLineItemId
        );
      } catch (e) {
        
        console.error(
          `[EstimateTradeServiceItemTakeoff] Failed to delete line item ${createdLineItemId} ` +
            `from estimate ${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("take off a count-based Trade Service item, select the audit-trail row and click Replace", async ({
    page,
    sharedTakeoffEstimate,
    estimatesApi,
    takeoffApi,
  }) => {
    
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    const searchTerm = "TP7102";
    const countQuantity = "5";

    // Create the Trade Service line item via API BEFORE navigating to the
    // estimate page. This ensures the Angular route resolver fetches fresh
    // data that includes the new item — if we created it AFTER the page
    // loaded, the NgRx store would have cached the empty audit trail and
    // never see the item without a full page reload.
    const created = await takeoffApi.takeoffTradeServiceItem(
      sharedTakeoffEstimate.estimateId,
      searchTerm,
      Number(countQuantity)
    );
    createdLineItemId = created.id;

    // Navigate to the seeded estimate (loads fresh with the item already in DB)
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Open the Audit Trail tab and verify the row exists
    const auditTrail = await estimatePage.openAuditTrailTab();
    await auditTrail.verifyRowFromBackend(created, {
      extraInvariants: { catalog: "Trade Service" },
    });
    // Select the created row in the audit trail via its checkbox cell
    await auditTrail.selectRowByDescription(created.itemDescription!);

    // Click the Replace toolbar button — opens the Replace Item slider panel
    const replacePanel = await auditTrail.clickReplaceItem();

    // Ensure the provider is set to Trade Service and search for a replacement
    const replaceSearchTerm = "TP7152";
    await replacePanel.ensureProvider("Trade Service");
    await replacePanel.search(replaceSearchTerm);

    // Select the first result as the replacement item
    await replacePanel.selectFirstResult();

    // Verify the Selected Replacement grid populated with the chosen item
    // before proceeding — guards against the grid not reflecting the
    // selection (e.g. a timing issue between the click and the NgRx
    // store update that feeds the grid's input binding).
    await replacePanel.verifySelectedReplacement(replaceSearchTerm);

    // Capture ALL cell values from the Selected Replacement grid BEFORE
    // clicking Replace Item. The replace API returns an empty body so the
    // grid is the only reliable source for the replacement item's attributes.
    const replacementCells: SelectedReplacementCells =
      await replacePanel.readSelectedReplacementCells();

    // Register the replace-POST listener BEFORE clicking Replace Item so
    // the listener is in place when the button fires the request
    // (same HON-38228 race-prevention pattern as the initial takeoff POST).
    // The replace endpoint is POST /estimatelineitem/v1/{estimateId}/components/replace.
    const replaceLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/replace/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    // Click the Replace Item button to confirm
    await replacePanel.clickReplaceItem();

    // Validate the replace response
    // NOTE: POST /estimatelineitem/v1/.../components/replace returns an
    // empty body (the effect maps the response to a success action without
    // reading it — see estimate-takeoff.effects.ts replaceEstimateLineItem$).
    // Parsing with .json() would throw "Unexpected end of JSON input".
    // We assert ok() only; post-replace verification is done via the
    // audit trail grid below.
    const replaceResponse = await replaceLineItemResponse;
    if (!replaceResponse.ok()) {
      const body = await replaceResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[ReplaceItemTradeServiceItem] POST /estimatelineitem/v1/.../components/replace ` +
          `returned ${replaceResponse.status()} ${replaceResponse.statusText()} — ${body}`
      );
    }

    // The request PAYLOAD has catalog fields nested under `replacementComponent`:
    //   { isReplaceAllInstances, estimateLineItemId, replacementComponent: { ... } }
    const replacePayload = replaceResponse.request().postDataJSON() as {
      replacementComponent: IEstimateLineItem;
    };
    const rc = replacePayload.replacementComponent as Record<string, unknown>;
    // console.log("[replacementComponent]", JSON.stringify(rc, null, 2));

    // The replace payload sends installationType/material flat on rc —
    // verifyRowAfterReplace uses BACKEND_TO_GRID_FIELD_AFTER_REPLACE which
    // maps them to componentProperties.* without any reshape needed here.

    // Wait for the Replace Item panel to close
    await expect(replacePanel.openPanel).toBeHidden({ timeout: 15_000 });

    // Verify the audit trail row now shows the replacement item.
    await auditTrail.verifyRowAfterReplace(rc, {
      extraInvariants: { catalog: "Trade Service" },
    });
  });
});
