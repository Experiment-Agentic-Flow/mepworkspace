/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-custom-library-item-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";

/**
 * HON-38417 — Count-based Custom Library item takeoff via UI (with
 * audit-trail validation).
 *
 * Builds on HON-38344's "Items tab" infrastructure (the
 * {@link LibraryTabPage} POM, the {@link LibraryTakeoffPanelPage} POM,
 * and the backend-driven `AuditTrailGridPage.verifyRowFromBackend`
 * validator) and exercises the **user-owned Custom Library** half of
 * the Item Library feature — distinct from HON-38344's vendor-curated
 * **Trade Service** path. Both scenarios route through the same
 * Items-tab catalog search surface, the same Library Takeoff side
 * panel, and the same `/components/create` orchestrator endpoint; the
 * material difference is the provider dropdown selection (and the
 * audit-trail Source column rendering that follows from it).
 *
 * Why an API-driven setup
 *   The HON-38417 spec instructs us to "Create a Count based Custom
 *   Library via API" before the UI flow starts (Step 1). That puts
 *   list-level creation on the List Management service
 *   (`POST /contentlistmanager/contentlist/lists`) rather than driving
 *   the Item Library UI to add a list manually — keeping the UI test
 *   focused on the takeoff flow under test, not on Item Library
 *   authoring. See `est-mep-estimate-custom-library-item-takeoff.md` for
 *   the full provisioning sequence and the residual-cleanup pattern
 *   that compensates for prior failed runs.
 *
 * Per-test setup (Step 1)
 *   1a. Residual cleanup — delete every Custom Library list whose
 *       description starts with `"E2E-CustomLibrary-"`. The prefix is
 *       guarded inside `CustomLibraries.deleteResidualLists` (≥ 4
 *       characters) so a typo cannot wipe every list the user owns.
 *   1b. Create a fresh list + single count-based item, both named
 *       `"E2E-CustomLibrary-<runId>"`. Naming the list and item the
 *       same lets the UI search step type one string and yields a
 *       single, unambiguous result row.
 *
 * UI steps (numbered to match the spec doc):
 *   2. Step 2 (Create Estimate via API) — handled by the worker-scoped
 *      `sharedTakeoffEstimate` fixture.
 *   3. Step 3 — Double-click the seeded estimate, open the **Items** tab.
 *   4. Step 4 — Select **"Custom Library"** in the provider dropdown.
 *   5. Step 5 — Type the library name into the search input and click
 *      Search.
 *   6. Step 6 — Click the first result row, then click Takeoff.
 *   7. Step 7 — Verify the measure-type dropdown is on Count Based,
 *      type the count quantity, click Commit.
 *   8. Step 8 — Verify the audit-trail row.
 *   9. Step 9 — Delete the estimate line item via API + delete the
 *      Custom Library list via API. Runs in `afterEach` so it happens
 *      even on mid-test failure.
 */

test.describe("Estimate Items Tab — Custom Library count-based takeoff (UI)", () => {
  // Same 300 s budget as HON-38344. The Custom Library scenario adds
  // two extra API round-trips on setup (residual cleanup + create
  // list/item) — both well under 5 s combined on dev/stg — and one
  // extra DELETE on teardown. The dblclick orchestration's worst-case
  // retry budget remains the dominant cost, so the 300 s ceiling
  // stays unchanged.
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;
  /** Captured from the Custom Library create POST so afterEach can delete it. */
  let createdCustomLibraryListId: string | undefined;

  // Defensive reset at the start of each test — same rationale as the
  // sibling specs. The `afterEach` below is the primary reset; this
  // `beforeEach` is belt-and-braces so a future test that throws
  // before assigning these vars cannot inherit a stale id from a
  // previous run.
  test.beforeEach(() => {
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
    createdCustomLibraryListId = undefined;
  });

  test.afterEach(async ({ estimatesApi, customLibrariesApi }) => {
    // Two independent cleanup paths, each wrapped in its own
    // try/catch so a failure in one does not skip the other.
    //
    // Order: estimate line item first, then the Custom Library list.
    // Either order works in principle (no foreign-key relationship
    // between the line item and the source list — the line item
    // snapshots the catalog data at takeoff time and the source
    // record is denormalised), but this order matches the order
    // resources were created in, which makes log messages easier
    // to correlate with the test narrative.
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItem(
          estimateIdForCleanup,
          createdLineItemId
        );
      } catch (e) {
        // `console.error` (not warn) — same rationale as HON-38344:
        // CI log dashboards surface error-level lines prominently
        // while collapsing warnings, and stale line items on the
        // shared seed estimate are operationally meaningful (they
        // accumulate and eventually poison the audit-trail row
        // validation across worker runs).
        console.error(
          `[EstimateCustomLibraryItemTakeoff] Failed to delete line item ${createdLineItemId} ` +
            `from estimate ${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }

    if (createdCustomLibraryListId) {
      try {
        // DELETE on the list cascades to the item, so we do not
        // need to delete the item separately.
        await customLibrariesApi.deleteList(createdCustomLibraryListId);
      } catch (e) {
        // Same error-level logging rationale: residual Custom
        // Library lists left behind accumulate against the test
        // user's catalog and can change the search-result ordering
        // for subsequent runs even when the residual-cleanup step
        // catches them on the next test's setup.
        console.error(
          `[EstimateCustomLibraryItemTakeoff] Failed to delete Custom Library ` +
            `list ${createdCustomLibraryListId}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }

    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
    createdCustomLibraryListId = undefined;
  });

  test("take off a count-based Custom Library item and verify audit-trail row", async ({
    page,
    envConfig,
    sharedTakeoffEstimate,
    customLibrariesApi,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line item if the test throws during navigation. The matching
    // `createdLineItemId` is set later, ONLY after the id-truthy
    // assertion passes.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    const countQuantity = "5";
    // Per-invocation runId so back-to-back runs (and any concurrent
    // worker, even though the suite currently pins `workers: 1`)
    // never collide on Custom Library descriptions. Sourced from the
    // shared `generateRunId` helper rather than inlined — the helper's
    // JSDoc explicitly calls out per-spec copies as a DRY trap that
    // bites when the generation strategy needs to change (e.g. when
    // the suite is scaled to multiple workers and `workerIndex` needs
    // to be mixed into the prefix).
    const runId = generateRunId();
    const customLibraryName = `E2E-CustomLibrary-${runId}`;

    // Realistic catalog values for the Custom Library item. These
    // populate BOTH the Items-tab results grid (visible BEFORE
    // takeoff via the Custom Library provider search) AND the
    // audit-trail row (visible AFTER takeoff), so a headed run
    // shows meaningful pricing / labor data at every step instead
    // of a wall of zeros.
    //
    // Why these specific values
    //   - `catalogNumber`: runId-suffixed so a residual cleanup miss
    //     never lets two test runs collide on the same value.
    //   - `size`: a typical MEP catalog size string ("1/2 in") that
    //     the audit-trail's `sizeString` cell renders verbatim — no
    //     locale-formatting surprises and the value is short enough
    //     to read in a screenshot.
    //   - `unitPrice`: 25.50 — non-trivial decimal that exposes
    //     locale-formatting / currency-symbol issues in the validator's
    //     `parseGridNumber` normaliser if any creep back in.
    //   - `netPrice`: DERIVED from
    //     `unitPrice * discountMultiplier / priceQuantity` at setup
    //     time. With the resolver-default `discountMultiplier = 1`
    //     and `priceQuantity = 1` the value collapses to `unitPrice`,
    //     but we express it as the formula so a future maintainer
    //     who edits any of the three inputs cannot drift the cells
    //     apart without realising — silent drift between `unitPrice`
    //     and `netPrice` is exactly the silent-pass class the
    //     four-lens prompts call out.
    //
    //     This is SETUP-DATA derivation, NOT an assertion-side
    //     formula. The "no formulas in test code" rule (HON-38344
    //     audit-trail design) applies specifically to EXPECTED
    //     values used in assertions — those must come from the
    //     backend's create-POST response so the test never
    //     hand-rolls the backend's pricing math. The Expected
    //     numbers used by `verifyRowFromBackend` here still come
    //     from `created.netPrice`, `created.priceTotal`, etc., so
    //     deriving the SETUP `netPrice` from `unitPrice` does not
    //     violate the rule.
    //
    //     Why the Items-tab grid needs netPrice populated at all:
    //     the Items-tab Custom Library grid renders the "price"
    //     column from `itemProps.netPrice` (NOT `unitPrice`); see
    //     `ColumnFactory.columns` in
    //     `libs/shared/estimating/content-provider/item-library/`
    //     `feature/src/lib/search-config/columns/column.factory.ts`.
    //     Without this, a headed reviewer would see the item appear
    //     with "0.00" under "price" before takeoff even though the
    //     audit trail (which reads `unitPrice` directly) carries
    //     the right value.
    //   - `laborHours`: 0.5 — a half-hour install time matches typical
    //     light-fixture catalog data and produces a non-trivial
    //     `laborTotal` (0.5 × 5 = 2.5) once multiplied by the count.
    //     For estimates configured with `LaborUnits.TrimbleLabor`
    //     (which `sharedTakeoffEstimate` uses), the Items-tab grid's
    //     "labor" column reads `itemProps.laborHours` directly per
    //     `LaborHelperService.getLaborDataField(LaborUnits.TrimbleLabor)
    //     === LaborCustomDataField.LaborHours`. So 0.5 surfaces both
    //     in the Items-tab grid and in the audit-trail row.
    const catalogNumber = `CL-CAT-${runId}`;
    const sizeString = envConfig.testData.customLibrarySizeString;
    const unitPrice = 25.5;
    // Mirror the resolver defaults so the derivation reads as
    // literally as the formula on paper. If a future change passes
    // overrides for either of these, update both the override AND
    // the literal here so the derivation stays accurate.
    const discountMultiplier = 1;
    const priceQuantity = 1;
    const netPrice = (unitPrice * discountMultiplier) / priceQuantity;
    const laborHours = 0.5;

    // Step 1a — Residual cleanup. Deletes every Custom Library list
    // whose description starts with our test prefix. The
    // `deleteResidualLists` method's minimum-prefix guard rejects
    // accidental empty / single-char passes, and each per-list
    // failure is logged but not thrown so a single stale list with
    // permissions issues cannot block the rest of the cleanup.
    await customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-");

    // Step 1b — Provision the count-based Custom Library: one
    // top-level item list + one count-based item inside it, both
    // named `customLibraryName`. The item is created with realistic
    // catalog data (catalog number, size, unit price, labor hours)
    // so the audit-trail row produced by takeoff carries real
    // values for `verifyRowFromBackend` to validate — see the
    // spec doc's *Expected outcomes* section for the column-by-
    // column rationale.
    //
    // Resolver-default fields we deliberately leave untouched here:
    //   - `material`, `manufacturer`, `itemType`: catalog-metadata
    //     strings the audit-trail validator confirms render as empty
    //     cells via the null → "" rule. Populating them would not
    //     add coverage that isn't already exercised by HON-38344's
    //     non-null catalog data.
    //   - `discountMultiplier`: keeps the 1.0 resolver default
    //     ("no discount applied"). With `netPrice` populated above
    //     the audit-trail grid renders this as its actual numeric
    //     value (`1`), so the backend-driven validator matches
    //     without an override — see the empirical note in step 8.
    //   - `priceQuantity`, `laborQuantity`: keep the 1 default. The
    //     derived totals (`priceTotal = netPrice × count`,
    //     `laborTotal = laborHours × count`) work out to readable
    //     round numbers, which makes a screenshot review fast.
    //   - `labor2Hours`, `labor3Hours`, `necaNormal`, `necaDifficult`,
    //     `necaVeryDifficult`: 0.0 defaults. The customer's labor
    //     model under test uses the primary `labor` column; the
    //     additional labor units are out of scope for this scenario.
    const { list, item } = await customLibrariesApi.createCountBasedCustomLibrary(
      customLibraryName,
      {
        catalogNumber,
        size: sizeString,
        unitPrice,
        netPrice,
        laborHours,
      }
    );

    // Sanity check — the create helper already throws on missing ids
    // but the assertion message here gives a clearer narrative if
    // the underlying API contract ever shifts to return a 202-style
    // accepted-but-not-ready response. The `createdCustomLibraryListId`
    // assignment is deferred until AFTER the truthy check passes so the
    // `afterEach` cleanup guard (`if (createdCustomLibraryListId)`)
    // correctly skips DELETE when the POST returned no id — matching
    // the `createdLineItemId` discipline applied below.
    expect(
      list.id,
      `Custom Library list creation must return a non-empty id. ` +
        `Response: ${JSON.stringify(list)}`
    ).toBeTruthy();
    expect(
      item.id,
      `Custom Library item creation must return a non-empty id. ` +
        `Response: ${JSON.stringify(item)}`
    ).toBeTruthy();
    createdCustomLibraryListId = list.id;

    // Step 3 — Land on /all-estimates, wait for the seeded estimate
    // row, and double-click into it. Same orchestration chain
    // HON-38253 / HON-38344 document; see the HON-38253 spec for
    // the full resolver-cancel rationale.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Step 4 — Open the Items tab (catalog search) and select the
    // **Custom Library** provider. Unlike HON-38344, this provider
    // is rarely the default, so the open + select branch of
    // `ensureProvider` runs every time. The method is idempotent
    // regardless.
    const itemsTab = await estimatePage.openLibraryTab();
    await itemsTab.ensureProvider("Custom Library");

    // Step 5 — Search for the Custom Library by description. The
    // search field is filtered against the item's `description` (and
    // the other configured search fields in the Item Library column
    // factory). With a single item in a single list, this query
    // returns exactly one row.
    await itemsTab.search(customLibraryName);

    // Step 6 — Select the first result row. This enables the
    // "Takeoff" button via the action panel's selection signal.
    await itemsTab.selectFirstResult();

    // Step 6b — Register the create-POST listener BEFORE clicking
    // Takeoff so the listener catches the request the Commit click
    // fires (HON-38228 race-prevention pattern; see HON-38253 /
    // HON-38344 specs for the original rationale).
    //
    // Same 60 s timeout as HON-38344 — the takeoff orchestrator
    // saga's worst-case round-trip is identical between the two
    // providers (it routes through the same effect chain once the
    // catalog details are loaded).
    //
    // The predicate matches on URL + method only, NOT on status —
    // including `resp.status() >= 200 && < 300` would mean a 4xx
    // response keeps `waitForResponse` blocked indefinitely. We
    // assert `response.ok()` AFTER the wait resolves to surface the
    // real status + body in the failure message.
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const takeoffPanel = await itemsTab.clickTakeoff();

    // Step 7a — Verify the measure-type dropdown is on "Count Based"
    // (the default for the count-based item we created via API in
    // step 1b). Idempotent: no-ops on the happy path, recovers
    // cleanly if a future change to the item-library resolver alters
    // the default.
    await takeoffPanel.ensureCountBasedMeasure();

    // Step 7b — Type the count quantity. The `fillCount` helper
    // handles the DevExtreme `dx-number-box` keyup/Tab dance so the
    // model commits before we click Commit.
    await takeoffPanel.fillCount(countQuantity);

    // Step 7c — Submit the takeoff. The Commit click fires the
    // create POST captured above.
    await takeoffPanel.clickCommit();

    // Unpack the response in two steps so the intent is legible at
    // a glance (matches the HON-38253 / HON-38322 / HON-38340 /
    // HON-38344 idiom).
    const createResponse = await createLineItemResponse;
    if (!createResponse.ok()) {
      // Surface the server's real error (validation message, auth
      // hint, etc.) rather than letting a downstream JSON-parse
      // exception consume the failure with a less-useful trace.
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateCustomLibraryItemTakeoff] POST /estimatelineitem/v1/.../components/create ` +
          `returned ${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;

    // Include `JSON.stringify(created)` in the assertion message so
    // a missing id failure shows the full response shape (the
    // Custom Library provider has never historically returned a
    // non-EstimateLineItem error envelope with a 200 status, but
    // an empty id is the canary if that ever changes).
    expect(
      created.id,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a line item id for cleanup. Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();
    // `createdLineItemId` is assigned ONLY after the id-truthy
    // assertion passes — that way the `afterEach` cleanup guard
    // (`if (createdLineItemId && estimateIdForCleanup)`) correctly
    // skips the DELETE when the POST returned no id.
    createdLineItemId = created.id;

    // Assert the response carries the EXACT description we sent at
    // item creation. Unlike the Trade Service spec — where the
    // description is catalog-supplied and unknown at test time —
    // here we created the Custom Library item ourselves with
    // `description: customLibraryName`, so equality is the right
    // check. `.toBe(customLibraryName)` (not `.toBeTruthy()`) catches
    // the "wrong-item response" failure class: a residual item that
    // slipped through `deleteResidualLists`, a search hit that
    // returned a different list's item, or a future server-side
    // mutation that strips/rewrites the description on commit. With
    // equality, any of those produce a focused diff in the failure
    // message rather than a confusing "audit-trail row not found"
    // timeout downstream.
    expect(
      created.itemDescription,
      `POST .../components/create must return the exact description we sent ` +
        `at item creation ("${customLibraryName}") for audit-trail row matching. ` +
        `Response body: ${JSON.stringify(created)}`
    ).toBe(customLibraryName);

    // The panel auto-closes once the create succeeds — confirm
    // before moving on so the audit-trail poll is not racing the
    // takeoff panel's animation. Stability gate, not a functional
    // assertion.
    await expect(takeoffPanel.panel).toBeHidden({ timeout: 15_000 });

    // Step 8 — Verify the audit-trail grid was updated.
    //
    // Coverage is driven by the `created` POST response shape — same
    // backend-driven strategy as HON-38344. One per-call invariant
    // overrides a response-derived value:
    //
    //   - `catalog: "Custom Library"` — the Source column's
    //     UI-rendered value is a Transloco translation of the raw
    //     `catalog` field on the response (`"ItemLibrary"` raw →
    //     `"Custom Library"` en-US display). Centralising the
    //     translation in `BACKEND_TO_GRID_FIELD` would force every
    //     provider scenario to share one canonical translation table,
    //     which collapses different provider keys onto the same
    //     display label. Per-spec `extraInvariants` is the cleaner
    //     fit. (Same pattern HON-38344 uses with
    //     `catalog: "Trade Service"`.)
    //
    // Empirical note (no override needed) — `discountMultiplier`
    //   The earlier "all-zero pricing" iteration of this spec hit
    //   a quirk where the audit-trail grid rendered
    //   `discountMultiplier: 1.0` (the resolver default) as an
    //   empty cell, which the validator's `parseGridNumber("")`
    //   normalised to `0`. The headed-mode iteration that
    //   populated `netPrice` (alongside `unitPrice`) revealed that
    //   the "empty cell" rendering is contingent on the pricing
    //   block being all-zero, not on the multiplier value itself:
    //   once `netPrice` is non-zero, the discountMultiplier cell
    //   renders its actual numeric value (`1`) and the
    //   backend-driven Expected (`Number(created.discountMultiplier)
    //   === 1`) matches without an override. The original
    //   `extraInvariants: { discountMultiplier: 0 }` override has
    //   been removed; the test data is now self-consistent with
    //   the grid's rendering rules.
    const auditTrail = await estimatePage.openAuditTrailTab();
    await auditTrail.verifyRowFromBackend(created, {
      extraInvariants: { catalog: "Custom Library" },
    });

    // WBS stop-gap check — same rationale as HON-38344. Until
    // WBS-aware audit-trail verification exists as a dedicated
    // effort (subscribing the seed estimate to real trees, then
    // promoting `workBreakdown1`…`workBreakdown6` to
    // `BACKEND_TO_GRID_FIELD`), assert every WBS column that DID
    // render in the grid displays an empty cell for this row.
    // The takeoff flow above never selects a WBS tag, so per the
    // user contract the cell must be empty whether or not the
    // column is present. Remove this call alongside the equivalent
    // call in HON-38344's spec once full WBS coverage exists.
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });
  });
});
