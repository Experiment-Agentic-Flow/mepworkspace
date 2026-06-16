/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-trade-service-item-drilldown-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";

/**
 * HON-38419 — Count-based Trade Service item takeoff via category drilldown
 * (with audit-trail validation).
 *
 * Exercises the **category browse / drilldown** path of the Library / Item
 * Search tab — distinct from the **text-search** path covered by
 * `estimate-trade-service-item-takeoff.spec.ts` (HON-38344), which types a
 * catalog number ("TP7102") directly into the search box.
 *
 * This spec navigates the Trade Service provider's hierarchical category
 * browser: it clicks the first drilldown category item rendered after the
 * tab opens (no search term typed) to navigate into that subcategory, then
 * selects the first result row and proceeds with the standard
 * count-based takeoff flow.
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture. Cleanup (Delete the estimate line item
 * via API) runs in `afterEach` so it happens even on test failure.
 *
 * UI steps:
 *   2. Double-click the seeded estimate, open the "Items" tab.
 *   3. Verify the provider dropdown is on "Trade Service" (the default).
 *   4. Click the first drilldown category item (no text search).
 *   5. Click the first result row to select it.
 *   6. Register the create-POST waitForResponse listener, then click "Takeoff".
 *   7. Verify measure type is "Count Based", type the count, click Commit.
 *   8. Verify the audit-trail grid shows the new row.
 *   9. (Cleanup) Delete the created line item via API in `afterEach`.
 */

test.describe("Estimate Items Tab — Trade Service count-based takeoff via drilldown (UI)", () => {
  // Same 300 s budget as the sibling takeoff specs. The drilldown path
  // adds a category-navigation round-trip (similar cost to a text search
  // request) on top of the standard estimate-open / commit / audit-trail
  // polling chain.
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Defensive reset at the start of each test — same rationale as the
  // sibling specs. The `afterEach` below is the primary reset; this
  // `beforeEach` is belt-and-braces so a future test that throws before
  // assigning these vars cannot inherit a stale id from a previous run.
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
          `[EstimateTradeServiceItemDrilldownTakeoff] Failed to delete line item ${createdLineItemId} ` +
            `from estimate ${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("take off a count-based Trade Service item via drilldown and verify audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line item if the test throws during navigation. The matching
    // `createdLineItemId` is set later, ONLY after the id-truthy
    // assertion passes.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    const countQuantity = "3";

    // Step 2 — Land on /all-estimates, wait for the seeded estimate
    // row, and double-click into it.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Step 3 — Open the Items tab and verify the provider dropdown is
    // on "Trade Service". `ensureProvider` is idempotent so it's safe
    // to call even when the default is already correct.
    const itemsTab = await estimatePage.openLibraryTab();
    await itemsTab.ensureProvider("Trade Service");

    // Step 4 — Click the first drilldown category item rendered by the
    // Trade Service category browser (no text search term typed). The
    // POM method waits for the results panel to refresh with the chosen
    // subcategory's contents before returning.
    await itemsTab.selectFirstDrilldownItem();

    // Step 5 — Select the first result row from the drilldown subcategory.
    // This enables the "Takeoff" button via the action panel's selection signal.
    await itemsTab.selectFirstResult();

    // Step 6 — Register the create-POST listener BEFORE clicking Takeoff
    // (HON-38228 race-prevention pattern). The Takeoff click itself only
    // fires a GET against the catalog adapter (`getContentDetails(itemId)` —
    // loads the selected item's full metadata into the takeoff panel state).
    // The create POST fires when the user clicks Commit below. Registering
    // here keeps the listener as close as possible to the boundary after
    // which a POST can appear, without splitting across the select/takeoff
    // steps. 60 s timeout gives comfortable margin for the orchestrator saga
    // on cold network paths (same as HON-38344).
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    // Click Takeoff; wait for the library takeoff panel to open.
    const takeoffPanel = await itemsTab.clickTakeoff();

    // Step 7a — Verify the measure-type dropdown is on "Count Based".
    // Idempotent: no-ops on the happy path.
    await takeoffPanel.ensureCountBasedMeasure();

    // Step 7b — Type the count quantity.
    await takeoffPanel.fillCount(countQuantity);

    // Step 7c — Submit the takeoff. The Commit click fires the create POST
    // captured above.
    await takeoffPanel.clickCommit();

    // Unpack the response and surface server errors before downstream
    // JSON-parse exceptions obscure them.
    const createResponse = await createLineItemResponse;
    if (!createResponse.ok()) {
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateTradeServiceItemDrilldownTakeoff] POST /estimatelineitem/v1/.../components/create ` +
          `returned ${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;

    expect(
      created.id,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a line item id for cleanup. Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();
    // `createdLineItemId` assigned only after id-truthy assertion passes
    // so the afterEach cleanup guard correctly skips when no id was returned.
    createdLineItemId = created.id;

    expect(
      created.itemDescription,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a non-empty itemDescription for audit-trail row matching. ` +
        `Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();

    // Panel auto-closes once the create succeeds — confirm before moving on
    // so the audit-trail poll does not race the takeoff panel's animation.
    await expect(takeoffPanel.panel).toBeHidden({ timeout: 15_000 });

    // Step 8 — Verify the audit-trail grid was updated.
    //
    // The Source column (`data-test-field="catalog"`) is passed as a
    // per-call invariant because it reflects the catalog-source provider
    // selected in the Items-tab dropdown — for this spec always
    // "Trade Service".
    const auditTrail = await estimatePage.openAuditTrailTab();
    await auditTrail.verifyRowFromBackend(created, {
      extraInvariants: { catalog: "Trade Service" },
    });

    // WBS stop-gap check — assert every WBS column that rendered in the
    // grid displays an empty cell for this row. The takeoff flow above
    // never selects a WBS tag. Remove once full WBS coverage exists.
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });
  });
});
