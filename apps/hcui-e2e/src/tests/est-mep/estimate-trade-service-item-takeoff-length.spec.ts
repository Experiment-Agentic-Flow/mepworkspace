/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-trade-service-item-takeoff-length.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";

/**
 * HON-38343 — Length-based Trade Service item takeoff via UI (with
 * audit-trail validation).
 *
 * Builds on the takeoff infrastructure introduced in HON-38253 / HON-38322
 * (the `sharedTakeoffEstimate` worker-scoped estimate, `EstimatePage`,
 * `AllEstimatesPage`, `AuditTrailGridPage`) and the catalog-search path
 * introduced in HON-38344 (`LibraryTabPage`, `LibraryTakeoffPanelPage`).
 *
 * This spec exercises the **length-based catalog search** path of the
 * takeoff flow — distinct from the **count-based catalog search** path
 * covered by `estimate-trade-service-item-takeoff.spec.ts` (HON-38344)
 * and the **custom item create** path covered by
 * `estimate-item-takeoff.spec.ts` (HON-38253) /
 * `estimate-item-takeoff-length.spec.ts` (HON-38322).
 *
 * The item `THHN-2-RED-STR-AL-1000R` is an Aluminum Building Wire in
 * the Trade Service catalog. Unlike the count-based `TP7102` used in
 * HON-38344, this item defaults to "Length Based" in the measure-type
 * dropdown. The test verifies:
 *   - The measure-type dropdown defaults to (or is set to) "Length Based".
 *   - The length quantity is entered and committed.
 *   - The audit-trail row reflects the catalog-supplied data plus the
 *     length quantity the test entered.
 *
 * The same `/v1/.../components/create` endpoint is exercised — the
 * takeoff orchestrator's no-annotation branch routes both count-based
 * and length-based catalog items through
 * `EstimateTakeoffAction.createLineItem` →
 * `EstimateLineItemService.createComponentLineItem` →
 * `POST /estimatelineitem/v1/{estimateId}/components/create`.
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture. Cleanup (Step 8: Delete the
 * estimate line item via API) runs in `afterEach` so it happens even
 * on test failure.
 *
 * UI steps:
 *   2. Double-click the seeded estimate, open the "Items" tab (the
 *      catalog-search surface — `#estimateTakeoffSearch` toolbar
 *      anchor → `#contentSearchContainer` body; see
 *      `LibraryTabPage` JSDoc for the i18n note that explains why the
 *      visible label is "Items" but the internal codename is
 *      "library").
 *   3. Verify the provider dropdown is on "Trade Service" (the
 *      default) — switch to it if any prior worker-session state
 *      changed it.
 *   4. Type the catalog number ("THHN-2-RED-STR-AL-1000R") into the
 *      search input and click Search.
 *   5. Click the first row in the results grid, then click "Takeoff".
 *   6. Verify the measure-type dropdown is on "Length Based" (the
 *      default for THHN-2-RED-STR-AL-1000R) — switch to it if
 *      needed — type the length quantity, and click Commit.
 *   7. Verify the audit-trail grid shows the new row.
 *   8. (Cleanup) Delete the created line item via API in `afterEach`.
 */

test.describe("Estimate Items Tab — Trade Service length-based takeoff (UI)", () => {
  // Same 300 s budget as the sibling takeoff specs. The catalog-search
  // path has slightly different costs than the custom-item path:
  // it adds the provider-config network round-trip + the Topaz search
  // adapter round-trip (10-15 s on cold network paths) but saves the
  // Create panel form-fill time. Net effect is comparable; the 300 s
  // budget mainly covers `goToEstimate`'s 2×90 s dblclick retry
  // window on the first worker use of `sharedTakeoffEstimate`.
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Defensive reset at the start of each test — same rationale as the
  // sibling specs. The `afterEach` below is the primary reset; this
  // `beforeEach` is belt-and-braces so a future test that throws
  // before assigning these vars cannot inherit a stale id from a
  // previous run.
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
        // `console.error` rather than `console.warn`: CI log dashboards
        // (Bitbucket Pipelines, Jenkins console-log filters, etc.)
        // commonly de-emphasize / collapse warn-level lines by default
        // but surface error-level lines prominently. Cleanup failures
        // (orphaned line items in a shared seed estimate) are
        // operationally meaningful — they accumulate across worker
        // runs and will eventually exhaust list-projection limits or
        // poison subsequent test runs that target the same estimate.
        // Logging at error level makes them visible in the same triage
        // pass developers use for genuine test failures. Matches the
        // pattern now in place on every sibling takeoff spec —
        // `estimate-trade-service-item-takeoff.spec.ts` (HON-38344),
        // `estimate-item-takeoff.spec.ts`, and
        // `estimate-assembly-takeoff.spec.ts`.
        console.error(
          `[EstimateTradeServiceItemTakeoffLength] Failed to delete line item ${createdLineItemId} ` +
            `from estimate ${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("take off a length-based Trade Service item and verify audit-trail row", async ({
    page,
    envConfig,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line item if the test throws during navigation. The matching
    // `createdLineItemId` is set later, ONLY after the id-truthy
    // assertion passes (see the dedicated comment near that line).
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // HON-38343's catalog search target. THHN-2-RED-STR-AL-1000R is a
    // length-based Trade Service item (Aluminum Building Wire) —
    // searching by catalog number returns results whose
    // itemDescription is supplied by the catalog, not by the test.
    // We capture that description from the create POST response
    // (below) and use it to match the audit-trail row.
    const searchTerm = envConfig.testData.tradeServiceLengthCatalogNumber;
    // Numeric constant so fillLength(String(lengthQuantity)) and
    // extraInvariants: { length: lengthQuantity } share a single
    // source of truth — no Number("...") conversion needed.
    const lengthQuantity = 10;

    // Step 2 — Land on /all-estimates, wait for the seeded estimate
    // row, and double-click into it. Same orchestration chain HON-38253
    // documents in depth; see `estimate-item-takeoff.spec.ts` for the
    // full resolver-cancel rationale and the
    // /all-estimates-vs-/projects choice.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Step 3 — Open the Items tab (catalog search) and verify the
    // provider dropdown is on "Trade Service". The dropdown should
    // default to Trade Service for ProjectOwner / NA Electrical
    // users, but `ensureProvider` is idempotent so it's safe to call
    // even when the default is already correct.
    const itemsTab = await estimatePage.openLibraryTab();
    await itemsTab.ensureProvider("Trade Service");

    // Step 4 — Search for "THHN-2-RED-STR-AL-1000R" and click Search.
    // The POM also waits for the search spinner overlay to retract
    // before returning so the next step can immediately read results.
    await itemsTab.search(searchTerm);

    // Step 5a — Select the first result row. This enables the
    // "Takeoff" button via the action panel's selection signal.
    await itemsTab.selectFirstResult();

    // Step 5b/6 — Register the create-POST listener BEFORE clicking
    // Takeoff so the listener catches the request the Commit click
    // fires (HON-38228 race-prevention pattern; see HON-38253 spec
    // for the original rationale).
    //
    // Note: the Takeoff click itself only fires a GET against the
    // catalog adapter (`getContentDetails(itemId)` — loads the
    // selected item's full metadata into the takeoff panel state).
    // The create POST fires when the user clicks Commit on the
    // takeoff panel below. We register the listener here so a
    // future refactor that consolidates the two clicks into one
    // step does not need to revisit the predicate placement.
    //
    // 30 s: this path goes through the library-takeoff saga
    // (content-details GET → generateLineItem → createLineItem) but
    // does NOT dispatch WBS suggestion actions, so it settles faster
    // than the assembly path (which uses 60 s). Matches the timeout
    // used by the sibling count-based spec (HON-38344).
    //
    // The predicate matches on URL + method only, NOT on status —
    // including `resp.status() >= 200 && < 300` would mean a 4xx
    // response keeps `waitForResponse` blocked indefinitely. We
    // assert `response.ok()` AFTER the wait resolves to surface the
    // real status + body in the failure message (see the `if
    // (!createResponse.ok())` block below).
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 30_000 }
    );

    const takeoffPanel = await itemsTab.clickTakeoff();

    // Step 6a — Verify the measure-type dropdown is on "Length Based"
    // (the default for THHN-2-RED-STR-AL-1000R, a length-based Trade
    // Service item). Idempotent: no-ops on the happy path, recovers
    // cleanly if the catalog data ever re-categorises the item or a
    // prior session changed the default.
    await takeoffPanel.ensureLengthBasedMeasure();

    // Step 6b — Type the length quantity. The fillLength helper handles
    // the DevExtreme `dx-number-box` keyup/Tab dance so the model
    // commits before we click Commit.
    await takeoffPanel.fillLength(String(lengthQuantity));

    // Step 6c — Submit the takeoff. The Commit click fires the
    // create POST captured above.
    await takeoffPanel.clickCommit();

    // Unpack the response in two steps so the intent is legible at a
    // glance (matches the HON-38253 / HON-38322 / HON-38340 / HON-38344
    // idiom).
    const createResponse = await createLineItemResponse;
    if (!createResponse.ok()) {
      // Surface the server's real error (validation message, auth
      // hint, etc.) rather than letting a downstream JSON-parse
      // exception consume the failure with a less-useful trace.
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateTradeServiceItemTakeoffLength] POST /estimatelineitem/v1/.../components/create ` +
          `returned ${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;

    // Include `JSON.stringify(created)` in the assertion message so a
    // missing id failure shows the full response shape (catalog
    // adapters sometimes return non-EstimateLineItem error envelopes
    // with a 200 status, and an empty id is the canary).
    expect(
      created.id,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a line item id for cleanup. Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();
    // `createdLineItemId` is assigned ONLY after the id-truthy
    // assertion passes — that way the `afterEach` cleanup guard
    // (`if (createdLineItemId && estimateIdForCleanup)`) correctly
    // skips the DELETE when the POST returned no id, while still
    // acting on every other failure path (see the
    // `estimateIdForCleanup` setup note at the top of this test).
    createdLineItemId = created.id;

    // Assert the catalog-supplied description is present on the
    // response. `verifyRowFromBackend` performs its own non-empty check
    // before locating the row, but doing it here too produces a focused
    // failure message that includes the full response body when the
    // catalog adapter returns an unexpected envelope shape (a class of
    // failure the validator's own message — which only carries
    // `lineItem.itemDescription` — can't surface as cleanly).
    expect(
      created.itemDescription,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a non-empty itemDescription for audit-trail row matching. ` +
        `Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();

    // The panel auto-closes once the create succeeds — confirm before
    // moving on so the audit-trail poll is not racing the takeoff
    // panel's animation. (This is a stability gate, not a functional
    // assertion — the only functional verification HON-38343 needs
    // is the audit-trail grid.)
    // 15 s: panel closes synchronously on the success signal from the
    // saga; shorter than the Playwright default (30 s) because no
    // additional network round-trip occurs after the create POST.
    await expect(takeoffPanel.panel).toBeHidden({ timeout: 15_000 });

    // Step 7 — Verify the audit-trail grid was updated.
    //
    // Coverage is driven by the `created` POST response shape: every
    // field the backend supplies that maps to a visible grid column
    // gets verified; null text-typed fields are asserted as empty
    // cells (the grid's documented null→empty rendering contract);
    // null numeric-typed fields are skipped. No formulas, no
    // test-side arithmetic. See `audit-trail-fields.ts` for the
    // field mapping and the null-handling policy, and
    // `AuditTrailGridPage.verifyRowFromBackend` for the full
    // validator contract.
    //
    // The Source column (user-facing label of `data-test-field="catalog"`)
    // is passed as a per-call invariant because it is not derivable
    // from the response — it reflects the catalog-source provider
    // selected in the Items-tab dropdown before searching. For this
    // spec the selection is always "Trade Service" (the dropdown's
    // default; idempotently re-asserted via
    // `itemsTab.ensureProvider("Trade Service")` above).
    const auditTrail = await estimatePage.openAuditTrailTab();
    await auditTrail.verifyRowFromBackend(created, {
      extraInvariants: {
        catalog: "Trade Service",
        // For length-based items the grid renders the entered quantity
        // in the "length" column (not "count"). The shared
        // BACKEND_TO_GRID_FIELD mapping routes `quantity → count` and
        // `assemblyLength → length`, which is correct for count-based
        // items but inverted here. Override both columns so the
        // validator matches what the grid actually displays.
        //
        // count: 0 — the backend returns count: 0 (not null) for
        // length-based components; verified against the POST response
        // shape during HON-38343 acceptance testing. extraInvariants
        // entries bypass the null-skip gate in verifyRowFromBackend
        // (they go directly into expectedNumericCells — line 783 of
        // audit-trail-grid.page.ts), so 0 is an active assertion.
        count: 0,
        length: lengthQuantity,
      },
    });

    // WBS stop-gap check — until WBS-aware audit-trail verification
    // exists as a dedicated effort (subscribing the seed estimate to
    // real trees, then promoting `workBreakdown1`…`workBreakdown6` to
    // `BACKEND_TO_GRID_FIELD`), assert every WBS column that DID
    // render in the grid displays an empty cell for this row. The
    // takeoff flow above never selects a WBS tag, so per the user
    // contract the cell must be empty whether or not the column is
    // present.
    //
    // 10 s timeout: `verifyRowFromBackend` above has already polled
    // the row to full equality, so the grid is fully hydrated by
    // the time this method runs. The empty-cell read should
    // resolve in well under a second on the happy path; 10 s is a
    // generous-but-not-pessimistic budget that preserves the
    // 300 s `test.setTimeout` headroom for the earlier dblclick /
    // search / takeoff retries.
    //
    // Remove this call once full WBS coverage exists (see the
    // "What full WBS coverage would take" block in
    // `audit-trail-fields.ts`).
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });
  });
});
