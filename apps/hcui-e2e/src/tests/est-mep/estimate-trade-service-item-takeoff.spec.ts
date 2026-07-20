/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-trade-service-item-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";

/**
 * HON-38344 — Count-based Trade Service item takeoff via UI (with
 * audit-trail validation).
 *
 * Builds on the takeoff infrastructure introduced in HON-38253 / HON-38322
 * (the `sharedTakeoffEstimate` worker-scoped estimate, `EstimatePage`,
 * `AllEstimatesPage`, `AuditTrailGridPage`) and exercises the **catalog
 * search** path of the takeoff flow — distinct from the **custom item
 * create** path covered by `estimate-item-takeoff.spec.ts` and the
 * **assembly takeoff** path covered by `estimate-assembly-takeoff.spec.ts`
 * (landed on develop via HON-38340).
 *
 * Why the same `/v1/.../components/create` endpoint as HON-38253
 *   When no annotations are attached to the line item (and our
 *   sharedTakeoffEstimate has no drawings), the takeoff orchestrator
 *   routes BOTH the catalog-search path (HON-38344) and the custom-
 *   item create path (HON-38253) through
 *   `EstimateTakeoffAction.createLineItem` →
 *   `EstimateLineItemService.createComponentLineItem` →
 *   `POST /estimatelineitem/v1/{estimateId}/components/create` (see
 *   `libs/hcui/takeoff/orchestrator/data-access/src/lib/+state/`
 *   `generate-lineitem/generate-lineitem-orchestrator.effect.ts` lines
 *   155-163 for the no-annotation branch). The TWO differences
 *   between the paths are:
 *     1. Custom item: line item is composed from user-typed fields in
 *        the Create panel form (description, count, price, labor).
 *        Catalog item: line item is composed from the selected catalog
 *        entry's metadata (description, catalogNumber, priceOrigin,
 *        unitPrice, laborType, …) plus the count the user types.
 *     2. Custom item: created via the "Estimate Items" tab's "Create"
 *        button. Catalog item: created via the "Items" tab's catalog
 *        search → first-result selection → "Takeoff" button.
 *   This spec exercises path 2.
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture. Cleanup (Step 7: Delete the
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
 *   4. Type the catalog number ("TP7102") into the search input and
 *      click Search.
 *   5. Click the first row in the results grid, then click "Takeoff".
 *   6. Verify the measure-type dropdown is on "Count Based" (the
 *      default for TP7102) — switch to it if needed — type the count
 *      quantity, and click Commit.
 *   7. Verify the audit-trail grid shows the new row.
 *   8. (Cleanup) Delete the created line item via API in `afterEach`.
 */

test.describe("Estimate Items Tab — Trade Service count-based takeoff (UI)", () => {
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
        // `estimate-item-takeoff.spec.ts`, `estimate-item-takeoff-length.spec.ts`,
        // and `estimate-assembly-takeoff.spec.ts` (the latter landed on
        // develop via HON-38340, which also rolled the hardening into
        // the two custom-item specs).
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

  test("take off a count-based Trade Service item and verify audit-trail row", async ({
    page,
    envConfig,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line item if the test throws during navigation. The matching
    // `createdLineItemId` is set later, ONLY after the id-truthy
    // assertion passes (see the dedicated comment near that line).
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // HON-38344's catalog search target. TP7102 is a count-based
    // Trade Service item — searching by catalog number returns a
    // single row whose itemDescription is supplied by the catalog,
    // not by the test. We capture that description from the create
    // POST response (below) and use it to match the audit-trail row.
    const searchTerm = envConfig.testData.tradeServiceCountCatalogNumber;
    const countQuantity = "5";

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
    //
    // `ensureProvider(name)` replaces the prior
    // `ensureTradeServiceProvider()` — generalised in the HON-38417
    // POM refactor so HON-38344 (Trade Service) and HON-38417
    // (Custom Library) share one parameterised method instead of
    // duplicating the open + select flow per provider.
    const itemsTab = await estimatePage.openLibraryTab();
    await itemsTab.ensureProvider("Trade Service");

    // Step 4 — Search for "TP7102" and click Search. The POM also
    // waits for the search spinner overlay to retract before returning
    // so the next step can immediately read results.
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
    // 60 s timeout (rather than 30 s) gives a comfortable margin for
    // the takeoff orchestrator saga to round-trip on cold paths. The
    // sibling assembly spec uses 60 s for the same reason — the
    // saga can hold the request for a moment while WBS suggestion
    // dispatches resolve. Custom-item specs use 30 s because their
    // saga is shorter (no content-details load step).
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
      { timeout: 60_000 }
    );

    const takeoffPanel = await itemsTab.clickTakeoff();

    // Step 6a — Verify the measure-type dropdown is on "Count Based"
    // (the default for TP7102, a count-based Trade Service item).
    // Idempotent: no-ops on the happy path, recovers cleanly if the
    // catalog data ever re-categorises TP7102 or a prior session
    // changed the default.
    await takeoffPanel.ensureCountBasedMeasure();

    // Step 6b — Type the count quantity. The fillCount helper handles
    // the DevExtreme `dx-number-box` keyup/Tab dance so the model
    // commits before we click Commit.
    await takeoffPanel.fillCount(countQuantity);

    // Step 6c — Submit the takeoff. The Commit click fires the
    // create POST captured above.
    await takeoffPanel.clickCommit();

    // Unpack the response in two steps so the intent is legible at a
    // glance (matches the HON-38253 / HON-38322 / HON-38340 idiom).
    const createResponse = await createLineItemResponse;
    if (!createResponse.ok()) {
      // Surface the server's real error (validation message, auth
      // hint, etc.) rather than letting a downstream JSON-parse
      // exception consume the failure with a less-useful trace.
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateTradeServiceItemTakeoff] POST /estimatelineitem/v1/.../components/create ` +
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
    // assertion — the only functional verification HON-38344 needs
    // is the audit-trail grid.)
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
    // `itemsTab.ensureProvider("Trade Service")` above — note the
    // earlier `ensureTradeServiceProvider()` was renamed to the
    // generic `ensureProvider(name)` as part of the HON-38417 POM
    // refactor, see the call site comment block at the top of step 3).
    const auditTrail = await estimatePage.openAuditTrailTab();
    await auditTrail.verifyRowFromBackend(created, {
      extraInvariants: { catalog: "Trade Service" },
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
    // The "if present" qualifier matters: an earlier run revealed
    // `workBreakdown2` rendering even though the seed estimate was
    // believed to have no tree subscriptions — i.e. we cannot
    // pre-commit to a fixed column set. `expectWbsCellsEmpty`
    // discovers the present columns at runtime and asserts emptiness
    // only for those, while still catching the bug class where a
    // rendered WBS cell silently populates with stale data (the
    // data-driven row validator above does NOT cover WBS cells
    // because `workBreakdownN` is intentionally absent from
    // `BACKEND_TO_GRID_FIELD`).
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
