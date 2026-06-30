/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-replace-item-trade-service-item.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";

/**
 * Replace a count-based Trade Service item from the audit trail via the
 * Replace Item slider panel.
 *
 * The test creates the line item through the takeoff API first, then opens
 * the audit-trail replace workflow, verifies the selected replacement row,
 * and confirms the replace request updates the audit-trail row. Cleanup runs
 * in afterEach so any created line item is removed even when the test fails.
 */

test.describe("Audit trail - Trade Service Replace Item (Single instance)", () => {
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  test.beforeEach(() => {
    // Reset cleanup state for each test run so afterEach only deletes the
    // line item created by the current scenario.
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
          `[ReplaceItemTradeServiceItem] Failed to delete line item ${createdLineItemId} ` +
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
    takeoffApi,
    estimatesApi,
  }) => {
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // TP7102 is a count-based Trade Service (ElectricalNA) item — the same
    // catalog number used by estimate-trade-service-item-takeoff.spec.ts so
    // the seed row is a known-good count-based item whose audit-trail columns
    // are fully populated by the create-POST response.
    const searchTerm = "TP7102";
    const count = 5;

    // Create the Trade Service line item via API BEFORE navigating to the
    // estimate page. This ensures the Angular route resolver fetches fresh
    // data that includes the new item — if we created it AFTER the page
    // loaded, the NgRx store would have cached the empty audit trail and
    // never see the item without a full page reload.
    const created = await takeoffApi.takeoffTradeServiceItem(
      sharedTakeoffEstimate.estimateId,
      searchTerm,
      count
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
    // WBS stop-gap: assert every WBS column that rendered is empty for
    // this row — mirrors the pattern in estimate-trade-service-item-takeoff.spec.ts.
    // No WBS tag was assigned during the API-based takeoff, so all WBS
    // cells must be empty. See expectWbsCellsEmpty JSDoc for full rationale.
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });

    // Select the created row in the audit trail via its checkbox cell
    await auditTrail.selectRowByDescription(created.itemDescription!);

    // Click the Replace toolbar button — opens the Replace Item slider panel
    const replacePanel = await auditTrail.clickReplaceItem();

    // Ensure the provider is set to Trade Service and search for a replacement.
    // TP7152 is a different count-based Trade Service item from the same
    // ElectricalNA catalog — using a distinct catalog number from TP7102
    // ensures verifyRowAfterReplace asserts a real component swap, not a
    // no-op replace against the same item.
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
    let rawPayload: Record<string, unknown> | undefined;
    try {
      rawPayload = replaceResponse.request().postDataJSON() as Record<string, unknown>;
    } catch (e) {
      throw new Error(
        `[ReplaceItemTradeServiceItem] Could not parse replace request body as JSON: ${
          e instanceof Error ? e.message : String(e)
        }`
      );
    }
    expect(
      rawPayload,
      "Replace request must carry a JSON body with a replacementComponent field"
    ).toBeTruthy();
    expect(
      rawPayload?.["isReplaceAllInstances"],
      "Replace request must target a single instance only"
    ).toBe(false);
    const rc = rawPayload?.["replacementComponent"];
    expect(rc, "replacementComponent must be present in the replace request payload").toBeTruthy();
    const rcObj = rc as Record<string, unknown>;
    expect(
      rcObj["itemDescription"],
      "replacementComponent.itemDescription must be a non-empty string"
    ).toBeTruthy();

    // The replace payload sends installationType/material flat on rc —
    // verifyRowAfterReplace uses BACKEND_TO_GRID_FIELD_AFTER_REPLACE which
    // maps them to componentProperties.* without any reshape needed here.

    // Wait for the Replace Item panel to close
    await expect(replacePanel.openPanel).toBeHidden({ timeout: 15_000 });

    // Verify the audit trail row now shows the replacement item.
    await auditTrail.verifyRowAfterReplace(rcObj, {
      extraInvariants: { catalog: "Trade Service" },
    });

    // Resolve replacement line-item id from audit-trail for cleanup (the replace
    // POST returns an empty body so the server-assigned id may be unknown).
    try {
      const auditItems = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
      const normalize = AuditTrailGridPage.normalizeCellText;
      const targetDesc = normalize(String(rcObj["itemDescription"]));
      for (const item of auditItems as Record<string, unknown>[]) {
        const apiDesc = typeof item["itemDescription"] === "string" ? normalize(item["itemDescription"]) : "";
        if (apiDesc === targetDesc && typeof item["id"] === "string" && item["id"]) {
          createdLineItemId = item["id"] as string;
          break;
        }
      }
      if (!createdLineItemId) {
        console.warn(
          `[ReplaceItemTradeServiceItem] Could not resolve replacement id from audit-trail for description="${targetDesc}". ` +
            `Created original id retained for cleanup: ${createdLineItemId ?? "n/a"}`
        );
      }
    } catch (e) {
      console.warn(
        `[ReplaceItemTradeServiceItem] Failed to resolve replacement id from audit-trail: ${
          e instanceof Error ? e.message : String(e)
        }`
      );
    }
  });
});
