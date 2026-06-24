/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-custom-library-item-takeoff-length.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";

/**
 * Length-based Custom Library item takeoff via UI (with audit-trail
 * validation).
 *
 * Builds on HON-38417's count-based Custom Library infrastructure (the
 * {@link LibraryTabPage} POM, the {@link LibraryTakeoffPanelPage} POM,
 * the {@link CustomLibraries} API client, and the backend-driven
 * `AuditTrailGridPage.verifyRowFromBackend` validator) and exercises
 * the **length-based** path of the Library Takeoff side panel —
 * distinct from HON-38417's count-based path. Both scenarios route
 * through the same Items-tab catalog search surface, the same Library
 * Takeoff side panel, and the same `/components/create` orchestrator
 * endpoint; the material difference is the `measureType` of the
 * provisioned Custom Library item and the panel input used at commit
 * time.
 *
 * Why an API-driven setup
 *   Same rationale as HON-38417: list-level creation is done via the
 *   List Management API (`POST /contentlistmanager/contentlist/lists`)
 *   rather than driving the Item Library UI, keeping the UI test
 *   focused on the takeoff flow under test. See
 *   `est-mep-estimate-custom-library-item-takeoff-length.md` for the
 *   full provisioning sequence and the residual-cleanup pattern.
 *
 * Per-test setup (Step 1)
 *   1a. Residual cleanup — delete every Custom Library list whose
 *       description starts with `"E2E-CustomLibrary-Length-"`. The
 *       longer prefix avoids accidentally matching and deleting
 *       count-based residuals from HON-38417 runs (which use the
 *       shorter `"E2E-CustomLibrary-"` prefix).
 *   1b. Create a fresh list + single length-based item, both named
 *       `"E2E-CustomLibrary-Length-<runId>"`. Naming the list and
 *       item the same lets the UI search step type one string and
 *       yields a single, unambiguous result row.
 *
 * UI steps (numbered to match the spec doc):
 *   2. Step 2 (Create Estimate via API) — handled by the worker-scoped
 *      `sharedTakeoffEstimate` fixture.
 *   3. Step 3 — Double-click the seeded estimate, open the Items tab.
 *   4. Step 4 — Select "Custom Library" in the provider dropdown.
 *   5. Step 5 — Type the library name into the search input and click
 *      Search.
 *   6. Step 6 — Click the first result row, then click Takeoff.
 *   7. Step 7 — Select Length Based from the measure-type dropdown,
 *      enter the length quantity, click Commit.
 *   8a. Step 8a — Await the create response, assert ok(), parse the
 *       line item id and description.
 *   8b. Step 8b — Open the Audit Trail tab and verify the row.
 *   9. Step 9 — Delete the estimate line item and the Custom Library
 *      list via API. Runs in `afterEach` so it happens even on
 *      mid-test failure.
 */

test.describe("Estimate Items Tab — Custom Library length-based takeoff (UI)", () => {
  // Same 300 s budget as HON-38417. The length-based scenario adds the
  // same two extra API round-trips on setup (residual cleanup + create
  // list/item) and one extra DELETE on teardown. The dblclick
  // orchestration's worst-case retry budget remains the dominant cost.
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
    // No foreign-key relationship exists between the line item and the
    // source list (the line item snapshots catalog data at takeoff
    // time); this order matches the creation order, making log messages
    // easier to correlate with the test narrative.
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItem(
          estimateIdForCleanup,
          createdLineItemId
        );
      } catch (e) {
        // `console.error` (not warn) — CI log dashboards surface
        // error-level lines prominently while collapsing warnings,
        // and stale line items on the shared seed estimate accumulate
        // and eventually poison audit-trail row validation across
        // worker runs.
        console.error(
          `[EstimateCustomLibraryLengthTakeoff] Failed to delete line item ${createdLineItemId} ` +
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
        // Same error-level logging rationale: residual Custom Library
        // lists left behind accumulate against the test user's catalog
        // and can change the search-result ordering for subsequent
        // runs even when the residual-cleanup step catches them on
        // the next test's setup.
        console.error(
          `[EstimateCustomLibraryLengthTakeoff] Failed to delete Custom Library ` +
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

  test("take off a length-based Custom Library item and verify audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
    customLibrariesApi,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line item if the test throws during navigation. The matching
    // `createdLineItemId` is set later, ONLY after the id-truthy
    // assertion passes.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    const lengthQuantity = "10";

    // Per-invocation runId
    // Custom Library descriptions. Sourced from the shared
    // `generateRunId` helper rather than inlined — the helper's JSDoc
    // explicitly calls out per-spec copies as a DRY trap.
    const runId = generateRunId();
    const customLibraryName = `E2E-CL-Length-${runId}`;

    // Realistic catalog values for the Custom Library item. These
    // populate BOTH the Items-tab results grid (visible BEFORE takeoff)
    // AND the audit-trail row (visible AFTER takeoff), so a headed run
    // shows meaningful pricing / labor data at every step.
    //
    // Why these specific values — mirrors HON-38417's rationale:
    //   - `catalogNumber`: runId-suffixed to avoid residual collisions.
    //   - `size`: typical MEP catalog string — renders verbatim in the
    //     audit-trail `sizeString` cell with no locale-formatting.
    //   - `unitPrice`: 25.50 — non-trivial decimal; exposes
    //     locale-formatting / currency-symbol issues in the validator's
    //     `parseGridNumber` normaliser.
    //   - `netPrice`: derived from `unitPrice * discountMultiplier /
    //     priceQuantity` at setup time. With resolver-default
    //     `discountMultiplier = 1` and `priceQuantity = 1` this
    //     collapses to `unitPrice`. Expressed as a formula so a future
    //     maintainer who edits any of the three inputs cannot silently
    //     drift the cells apart. This is SETUP-DATA derivation, not
    //     an assertion-side formula — the rule against formulas in
    //     test assertions applies to Expected values, not to test data.
    //   - `laborHours`: 0.5 — surfaces in the Items-tab grid and the
    //     audit-trail `labor` column. Produces a non-trivial
    //     `laborTotal` once multiplied by the length quantity.
    const catalogNumber = `CL-LEN-${runId}`;
    const sizeString = "1/2 in";
    const unitPrice = 25.5;
    const discountMultiplier = 1;
    const priceQuantity = 1;
    const netPrice = (unitPrice * discountMultiplier) / priceQuantity;
    const laborHours = 0.5;

    // -------------------------------------------------------------------------
    // Step 1a — Residual cleanup.
    //
    // Deletes every Custom Library list whose description starts with
    // "E2E-CL-Length-". This prefix is intentionally chosen so that
    // neither it nor the count-based prefix ("E2E-CustomLibrary-") is
    // a startsWith of the other — in either direction. This satisfies
    // the `deleteResidualLists` cross-spec isolation rule: no spec's
    // cleanup prefix may be a prefix of another spec's item names.
    // The `deleteResidualLists` method's minimum-prefix guard rejects
    // accidental empty / single-char passes.
    // -------------------------------------------------------------------------
    await customLibrariesApi.deleteResidualLists("E2E-CL-Length-");

    // -------------------------------------------------------------------------
    // Step 1b — Provision the length-based Custom Library: one
    // top-level item list + one length-based item inside it, both
    // named `customLibraryName`.
    //
    // `createLengthBasedCustomLibrary` is the public wrapper added to
    // the CustomLibraries API client that calls the private
    // `createCustomLibraryWithItem(name, "length", overrides)`. The
    // `measureType: "length"` causes the Library Takeoff side panel to
    // mount the Length input instead of the Count input when a user
    // selects this item.
    // -------------------------------------------------------------------------
    const { list, item } = await customLibrariesApi.createLengthBasedCustomLibrary(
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
    // but the assertion message here gives a clearer narrative if the
    // underlying API contract ever shifts to return a 202-style
    // accepted-but-not-ready response. `createdCustomLibraryListId` is
    // assigned ONLY after the truthy check passes so the `afterEach`
    // cleanup guard correctly skips DELETE when the POST returned no id.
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

    // -------------------------------------------------------------------------
    // Step 3 — Land on /all-estimates, wait for the seeded estimate
    // row, and double-click into it. Same orchestration chain HON-38253
    // / HON-38344 / HON-38417 document; see the HON-38253 spec for the
    // full resolver-cancel rationale.
    // -------------------------------------------------------------------------
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // -------------------------------------------------------------------------
    // Step 4 — Open the Items tab (catalog search) and select the
    // Custom Library provider. `ensureProvider` is idempotent: no-ops
    // when the dropdown already shows "Custom Library", recovers when
    // a prior worker test left a different provider selected.
    // -------------------------------------------------------------------------
    const itemsTab = await estimatePage.openLibraryTab();
    await itemsTab.ensureProvider("Custom Library");

    // -------------------------------------------------------------------------
    // Step 5 — Search for the Custom Library by description. With a
    // single item in a single list, this query returns exactly one row.
    // -------------------------------------------------------------------------
    await itemsTab.search(customLibraryName);

    // -------------------------------------------------------------------------
    // Step 6 — Select the first (and only) result row.
    // -------------------------------------------------------------------------
    await itemsTab.selectFirstResult();

    // Register the create-POST listener BEFORE clicking Takeoff so the
    // listener catches the request the Commit click fires
    // (HON-38228 race-prevention pattern; see HON-38253 / HON-38344
    // specs for the original rationale). The predicate matches on URL
    // + method only — asserting `.ok()` after the await surfaces the
    // real server status in the failure message rather than leaving
    // `waitForResponse` blocked indefinitely on a 4xx.
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const takeoffPanel = await itemsTab.clickTakeoff();

    // -------------------------------------------------------------------------
    // Step 7 — Length-based panel interaction.
    //
    // Step 7a: Confirm / switch the measure-type dropdown to
    // "Length Based". `ensureLengthBasedMeasure` is idempotent —
    // no-ops when the dropdown already shows "Length Based" (which is
    // the expected default for a length-based item), recovers cleanly
    // if the panel state ever differs.
    //
    // Step 7b: Enter the length quantity via `fillLength`. The helper
    // handles the DevExtreme `dx-number-box` keyup/Tab dance so the
    // model commits before we click Commit.
    //
    // Step 7c: Submit the takeoff. The Commit click fires the create
    // POST captured above.
    // -------------------------------------------------------------------------
    await takeoffPanel.ensureLengthBasedMeasure();
    await takeoffPanel.fillLength(lengthQuantity);
    await takeoffPanel.clickCommit();

    // -------------------------------------------------------------------------
    // Step 8a — Capture and validate the create response.
    // -------------------------------------------------------------------------
    const createResponse = await createLineItemResponse;
    if (!createResponse.ok()) {
      // Surface the server's real error rather than letting a
      // downstream JSON-parse exception consume the failure with a
      // less-useful trace.
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateCustomLibraryLengthTakeoff] POST /estimatelineitem/v1/.../components/create ` +
          `returned ${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;

    expect(
      created.id,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a line item id for cleanup. Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();
    // `createdLineItemId` is assigned ONLY after the id-truthy
    // assertion passes — that way the `afterEach` cleanup guard
    // correctly skips the DELETE when the POST returned no id.
    createdLineItemId = created.id;

    // Assert the response carries the EXACT description we sent at
    // item creation. Unlike Trade Service specs — where the description
    // is catalog-supplied and unknown at test time — here we created
    // the Custom Library item ourselves, so equality is the right
    // check. `.toBe(customLibraryName)` catches the "wrong-item
    // response" failure class: a residual item that slipped through
    // `deleteResidualLists`, a search hit that returned a different
    // list's item, or a future server-side mutation that strips /
    // rewrites the description on commit.
    expect(
      created.itemDescription,
      `POST .../components/create must return the exact description we sent ` +
        `at item creation ("${customLibraryName}") for audit-trail row matching. ` +
        `Response body: ${JSON.stringify(created)}`
    ).toBe(customLibraryName);

    // The panel auto-closes once the create succeeds — confirm before
    // moving on so the audit-trail poll is not racing the takeoff
    // panel's animation. Stability gate, not a functional assertion.
    await expect(takeoffPanel.panel).toBeHidden({ timeout: 15_000 });

    // -------------------------------------------------------------------------
    // Step 8b — Verify the audit-trail grid was updated.
    //
    // Coverage is driven by the `created` POST response shape — same
    // backend-driven strategy as HON-38417. One per-call invariant
    // overrides a response-derived value:
    //
    //   - `catalog: "Custom Library"` — the Source column's
    //     UI-rendered value is a Transloco translation of the raw
    //     `catalog` field on the response (`"ItemLibrary"` raw →
    //     `"Custom Library"` en-US display). Centralising the
    //     translation in `BACKEND_TO_GRID_FIELD` would force every
    //     provider scenario to share one canonical translation table.
    //     Per-spec `extraInvariants` is the cleaner fit — same
    //     pattern HON-38417 and HON-38344 use.
    // -------------------------------------------------------------------------
    const auditTrail = await estimatePage.openAuditTrailTab();
    await auditTrail.verifyRowFromBackend(created, {
      extraInvariants: {
        catalog: "Custom Library",
        // For length-based items the grid renders the entered quantity
        // in the "length" column (not "count"). The shared
        // BACKEND_TO_GRID_FIELD mapping routes `quantity → count` and
        // `assemblyLength → length`, which is correct for count-based
        // items but inverted for length-based items — the backend
        // returns `count: 0` and `assemblyLength: 10` for this item.
        // extraInvariants entries bypass the null-skip gate in
        // verifyRowFromBackend and go directly into expectedNumericCells,
        // so `count: 0` is an active assertion (not skipped).
        // Same pattern used by estimate-trade-service-item-takeoff-length
        // (HON-38343).
        count: 0,
        length: Number(lengthQuantity), // string → number for the numeric cell assertion
      },
    });

    // WBS stop-gap check — same rationale as HON-38417. Until
    // WBS-aware audit-trail verification exists as a dedicated effort,
    // assert every WBS column that rendered in the grid displays an
    // empty cell for this row. The takeoff flow above never selects a
    // WBS tag, so per the user contract the cell must be empty whether
    // or not the column is present. Remove this call alongside the
    // equivalent call in HON-38417's spec once full WBS coverage lands.
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });
  });
});
