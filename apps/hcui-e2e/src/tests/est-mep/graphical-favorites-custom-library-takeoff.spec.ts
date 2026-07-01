/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-favorites-custom-library-takeoff.md
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";
import { FAVOURITE_LIST_DESCRIPTION_PREFIX } from "../../apis/favorites/favorites";

/**
 * UI-rendered label for items whose `source` = `"ItemLibrary"`.
 *
 * Derivation chain (not an arbitrary literal):
 *   `CustomLibraries.ITEM_SOURCE` = `"ItemLibrary"`
 *   → apps/hcui/src/assets/i18n/en-US.json: `"CustomLibrary": "Custom Library"`
 *
 * Single update point if the i18n key changes.
 */
const CATALOG_SOURCE_LABEL = "Custom Library";

/**
 * Origin rendered by the audit-trail grid for items committed via canvas
 * annotation (manual count/length takeoff).
 *
 * "Manual" is the UI translation of the backend `origin` value emitted by
 * the takeoff orchestrator for canvas-committed line items — a stable
 * rendering contract for the canvas annotation path, not an arbitrary string.
 */
const ORIGIN_LABEL = "Manual";

/**
 * Scan the audit-trail grid backwards (newest row last → scan from the end)
 * for a row that matches a count-based Custom Library canvas annotation.
 *
 * Five-field fingerprint:
 *   - catalog           === CATALOG_SOURCE_LABEL  ("Custom Library")
 *   - itemDescription   === expectedItemDescription  (run-scoped)
 *   - drawingId is non-empty and NOT "No drawing"  (canvas link confirmed)
 *   - count             === expectedCount  (driven by placeCountAnnotations)
 *   - length            ≈ 0  (count-based; assemblyLength = 0 on backend)
 *
 * `expectedCount` is a parameter — not hardcoded — so changes to the
 * annotation count in Step 6f propagate via COUNT_PLACED automatically.
 *
 * Extracted at module scope to keep test-body nesting depth ≤ 4.
 * Returns the matched row index, or -1 if not found.
 */
async function findTargetRowIndex(
  auditTrail: AuditTrailGridPage,
  expectedItemDescription: string,
  expectedCount: number
): Promise<number> {
  const normalize = AuditTrailGridPage.normalizeCellText;

  // Batch-read every required column — one `allInnerTexts()` round-trip per
  // column, consistent with graphical-custom-library-takeoff.spec.ts.
  const catalogs = await auditTrail.grid
    .locator('[data-test-field="catalog"]')
    .allInnerTexts();
  const itemDescriptions = await auditTrail.grid
    .locator('[data-test-field="itemDescription"]')
    .allInnerTexts();
  const drawingIds = await auditTrail.grid
    .locator('[data-test-field="drawingId"]')
    .allInnerTexts();
  const counts = await auditTrail.grid
    .locator('[data-test-field="count"]')
    .allInnerTexts();
  const lengths = await auditTrail.grid
    .locator('[data-test-field="length"]')
    .allInnerTexts();

  const rowCount = Math.min(
    catalogs.length,
    itemDescriptions.length,
    drawingIds.length,
    counts.length,
    lengths.length
  );

  // Scan backwards so we always prefer the most recently committed row.
  for (let i = rowCount - 1; i >= 0; i--) {
    const catalog = normalize(catalogs[i]);
    const itemDescription = normalize(itemDescriptions[i]);
    const drawingId = normalize(drawingIds[i]);

    const countRaw = counts[i] ?? "";
    const countNum =
      countRaw === "" ? 0 : Number(countRaw.replace(/,/g, ""));

    const lengthRaw = lengths[i] ?? "";
    const lengthNum =
      lengthRaw === "" ? 0 : Number(lengthRaw.replace(/,/g, ""));

    if (
      catalog === CATALOG_SOURCE_LABEL &&
      itemDescription === expectedItemDescription &&
      drawingId !== "" &&
      drawingId !== "No drawing" &&
      Number.isFinite(countNum) &&
      countNum === expectedCount &&
      Number.isFinite(lengthNum) &&
      Math.abs(lengthNum) < 0.005
    ) {
      return i;
    }
  }
  return -1;
}

/**
 * Count-based Custom Library item takeoff via the **Favourites** tab on a
 * drawing-bearing estimate (canvas annotation flow).
 *
 * Builds on:
 *   - HON-38417's Custom Library API infrastructure (`CustomLibraries` client,
 *     `createCountBasedCustomLibrary`, `deleteResidualLists`).
 *   - HON-38428's Favourites tab infrastructure (`FavoritesTabPage`,
 *     `Favorites` API client, `FAVOURITE_LIST_DESCRIPTION_PREFIX`,
 *     `deleteRunCreatedListsForCurrentUser`).
 *   - HON-38503's graphical canvas infrastructure (`GraphicalTakeoffCanvasPage`,
 *     `sharedDrawingTakeoffEstimate`, Two-Stage audit-trail polling).
 *
 * The distinguishing combination: routing a Custom Library item through the
 * Favourites tab on a drawing-bearing estimate exercises:
 *   1. `favoritesApi.addCustomLibraryItemById` (new) — pins a Custom Library
 *      item into a Favourites list using `source: "ItemLibrary"` without any
 *      Topaz catalog search.
 *   2. `FavoritesTabPage.clickTakeoffAsLibraryItem()` — opens
 *      `LibraryTakeoffPanelPage` (not `AssemblyTakeoffPanelPage`).
 *   3. LibraryTakeoffPanel + canvas: the measure-type dropdown selects
 *      Count Based; the actual count is driven by canvas annotations.
 *
 * Full flow (mirrors the ticket's 8-step plan):
 *
 *   beforeEach (API)
 *     Step 0a. Residual CL cleanup via `deleteResidualLists("E2E-CustomLibrary-")`.
 *     Step 0b. Create CL list + count-based item `"E2E-CustomLibrary-<runId>"`.
 *     Step 1a. Pre-test favourites reset via `deleteRunCreatedListsForCurrentUser`.
 *     Step 1b. Create favourites list `"FavouriteList-<runId>"`.
 *     Step 1c. Pin CL item into the list via `addCustomLibraryItemById`.
 *
 *   test body (UI)
 *     Step 2. `sharedDrawingTakeoffEstimate` worker fixture (drawing-bearing).
 *     Step 3. Navigate; double-click → /graphical-takeoff.
 *     Step 4. Open Favourites tab; wait for list-picker tree.
 *     Step 5. Select favourites list + first result row.
 *     Step 6. Register waitForResponse; clickTakeoffAsLibraryItem → canvas annotation → Promise.all commit.
 *     Step 7. Two-Stage expect.poll audit-trail verification with normalizeCellText.
 *
 *   afterEach (Step 8)
 *     8a. Delete line item + annotation group via estimatesApi.deleteLineItems.
 *     8b. Delete favourites list via favoritesApi.deleteList.
 *     8c. Delete CL list (cascades to item) via customLibrariesApi.deleteList.
 */
test.describe(
  "graphical-favorites-custom-library-takeoff",
  () => {
    // 10-minute budget: drawing background load can take up to 60 s on first
    // entry; canvas annotation + commit + Two-Stage audit-trail polling add
    // another ~90 s worst-case. The remaining headroom covers both sets of
    // API setup round-trips (CL residual cleanup + CL create + favourites
    // reset + favourites create + addCustomLibraryItemById) and the dblclick /
    // provider-settle chain. Matches graphical-custom-library-takeoff.spec.ts.
    test.setTimeout(600_000);

    // -------------------------------------------------------------------------
    // Describe-scope mutable state.
    // Mirrors the pattern from graphical-custom-library-takeoff.spec.ts and
    // favorites-assembly-takeoff.spec.ts: hoisted here so beforeEach can
    // populate and afterEach can read regardless of where in the test body
    // a throw lands.
    // -------------------------------------------------------------------------

    // -----------------------------------------------------------------------
    // COUNT_PLACED: number of canvas annotations to place in Step 6f.
    // Declared at describe scope so Stage 2 (findTargetRowIndex),
    // Step 7d numeric assertions, and placeCountAnnotations all derive from
    // the same value. Changing the annotation count is a one-line edit here.
    // -----------------------------------------------------------------------
    const COUNT_PLACED = 2;

    /** Line-item id from the canvas orchestrator — captured for afterEach cleanup. */
    let createdLineItemId: string | undefined;
    /** Annotation group id from the canvas orchestrator — captured for afterEach cleanup. */
    let createdAnnotationGroupId: string | undefined;
    /** Estimate id — captured before any UI step so afterEach can always clean up. */
    let estimateIdForCleanup: string | undefined;
    /** Custom Library list id created in Step 0b — deleted in afterEach. */
    let createdCustomLibraryListId: string | undefined;
    /** Favourites list id created in Step 1b — deleted in afterEach. */
    let favoriteListIdForCleanup: string | undefined;
    /**
     * Name shared by the CL list, CL item, and the audit-trail row fingerprint.
     * Hoisted so afterEach error messages can include it without the test body
     * having already thrown.
     */
    let customLibraryName: string | undefined;
    /**
     * Exact description of the favourites list — hoisted because
     * `FavoritesTabPage.selectFavoriteList` requires the EXACT same string
     * that the API used when calling `POST /contentlist/lists`. Any drift
     * between the two produces a "tree row not found" timeout rather than a
     * clear contract error.
     */
    let favoriteListDescription: string | undefined;

    // -----------------------------------------------------------------------
    // Dynamic setup state — ALL values sent to the API in beforeEach are
    // captured here so Step 7d derives expected grid cell values directly
    // from runtime state rather than duplicating literals.
    //
    // `discountMultiplier`, `priceQuantity`, `laborQuantity` are not passed
    // as overrides to `createCountBasedCustomLibrary` but are captured here
    // because they map to rendered grid columns and this spec relies on
    // their addItem resolver defaults. Capturing them makes that reliance
    // a first-class declared contract, not a silent implicit assumption.
    // -----------------------------------------------------------------------

    /** Catalog number stamped on the CL item → `catalogNumber` grid column. */
    let catalogNumber: string | undefined;
    /** Size string stamped on the CL item → `sizeString` grid column. */
    let sizeString: string | undefined;
    /** Unit price stamped on the CL item → `unitPrice` grid column. */
    let unitPrice: number | undefined;
    /**
     * Discount multiplier (resolver default: 1.0, not overridden) →
     * `discountMultiplier` grid column. Explicit capture makes the default
     * reliance a declared contract.
     */
    let discountMultiplier: number | undefined;
    /** Price quantity (resolver default: 1, not overridden) → `priceQuantity` grid column. */
    let priceQuantity: number | undefined;
    /** Labor quantity (resolver default: 1, not overridden) → `laborQuantity` grid column. */
    let laborQuantity: number | undefined;
    /** Net price stamped on the CL item → `netPrice` grid column. */
    let netPrice: number | undefined;
    /**
     * Labor hours stamped on the CL item → `labor` grid column.
     * (Backend field: `laborHours`; grid data-test-field: `labor`.)
     */
    let laborHours: number | undefined;
    /**
     * Backend-computed total price for the committed line item.
     * Extracted from the audit trail API response in Step 7c.
     * MUST NOT be computed via test-side formula (architectural mandate).
     */
    let backendPriceTotal: number | undefined;
    /**
     * Backend-computed total labor for the committed line item.
     * Extracted from the audit trail API response in Step 7c.
     * MUST NOT be computed via test-side formula (architectural mandate).
     */
    let backendLaborTotal: number | undefined;

    // Belt-and-braces reset at the start of each test. The `afterEach` is the
    // primary cleanup; this `beforeEach` guard ensures that a future test that
    // throws before assigning these vars cannot inherit stale ids from a
    // previous run of the same worker.
    test.beforeEach(async ({
      customLibrariesApi,
      favoritesApi,
      sharedDrawingTakeoffEstimate,
    }) => {
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
      estimateIdForCleanup = undefined;
      createdCustomLibraryListId = undefined;
      favoriteListIdForCleanup = undefined;
      customLibraryName = undefined;
      favoriteListDescription = undefined;
      catalogNumber = undefined;
      sizeString = undefined;
      unitPrice = undefined;
      discountMultiplier = undefined;
      priceQuantity = undefined;
      laborQuantity = undefined;
      netPrice = undefined;
      laborHours = undefined;

      // Assign BEFORE any async step so afterEach can delete line items even
      // if a later setup step throws.
      estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;

      // -----------------------------------------------------------------------
      // Step 0a — Residual cleanup for Custom Library lists.
      //
      // Same rationale as HON-38417: delete every CL list whose description
      // starts with "E2E-CustomLibrary-" so artefacts from a prior crashed run
      // cannot pollute the Favourites tab results grid. The 4-character
      // minimum-prefix guard inside `deleteResidualLists` prevents accidental
      // wipe of every list the user owns on a typo.
      // -----------------------------------------------------------------------
      await customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-");

      // -----------------------------------------------------------------------
      // Step 0b — Provision count-based Custom Library list + item.
      //
      // All values assigned to describe-scope variables so Step 7d can derive
      // expected grid cell values from runtime state (Dynamic State-Tracking).
      // Per-invocation runId satisfies the bidirectional prefix-isolation rule:
      //   "E2E-CustomLibrary-" is NOT a startsWith-prefix of "FavouriteList-"
      //   in either direction, so the two cleanup sweeps are independent.
      // -----------------------------------------------------------------------
      const runId = generateRunId();
      customLibraryName = `E2E-CustomLibrary-${runId}`;

      catalogNumber = `CL-CAT-${runId}`;
      sizeString = "1/2 in";
      unitPrice = 25.5;
      // Resolver defaults — not passed as overrides but captured explicitly so
      // assertion side reads from declare-scope state, not from knowledge of
      // what addItem's defaults happen to be today.
      discountMultiplier = 1;  // addItem default: discountMultiplier = 1.0
      priceQuantity = 1;       // addItem default: priceQuantity = 1
      laborQuantity = 1;       // addItem default: laborQuantity = 1
      netPrice = (unitPrice * discountMultiplier) / priceQuantity;
      laborHours = 0.5;
      backendPriceTotal = undefined;
      backendLaborTotal = undefined;

      const { list: clList, item: clItem } =
        await customLibrariesApi.createCountBasedCustomLibrary(
          customLibraryName,
          {
            catalogNumber,
            size: sizeString,
            unitPrice,
            netPrice,
            laborHours,
          }
        );

      expect(
        clList.id,
        `Custom Library list creation must return a non-empty id. ` +
          `Response: ${JSON.stringify(clList)}`
      ).toBeTruthy();
      expect(
        clItem.id,
        `Custom Library item creation must return a non-empty id. ` +
          `Response: ${JSON.stringify(clItem)}`
      ).toBeTruthy();
      // Assign AFTER truthy checks so afterEach only attempts DELETE when the
      // POST actually returned an id — same discipline as HON-38417.
      createdCustomLibraryListId = clList.id;

      // -----------------------------------------------------------------------
      // Step 1a — Pre-test reset for run-created favourites lists.
      //
      // Prefix-scoped to FAVOURITE_LIST_DESCRIPTION_PREFIX ("FavouriteList-")
      // so only this suite's lists are swept. Performed in beforeEach (not
      // afterEach) for the same self-healing rationale HON-38428 documents:
      // the first test in a worker has no prior afterEach to lean on; and a
      // failed afterEach leaves residue that this reset heals on the next run.
      // -----------------------------------------------------------------------
      await favoritesApi.deleteRunCreatedListsForCurrentUser();

      // -----------------------------------------------------------------------
      // Step 1b — Create the favourites list.
      //
      // The description MUST start with FAVOURITE_LIST_DESCRIPTION_PREFIX —
      // `deleteRunCreatedListsForCurrentUser` only sweeps that prefix; any
      // drift orphans the list in the dev tenant. Both ends import the same
      // constant so the drift is a compile error.
      //
      // The runId is reused from Step 0b so the CL list and the favourites list
      // share the same suffix, making logs easy to correlate.
      // -----------------------------------------------------------------------
      favoriteListDescription = `${FAVOURITE_LIST_DESCRIPTION_PREFIX}${runId}`;
      const favList = await favoritesApi.createList(favoriteListDescription);
      expect(
        favList.id,
        `Favourites list creation must return a non-empty id. ` +
          `Response: ${JSON.stringify(favList)}`
      ).toBeTruthy();
      favoriteListIdForCleanup = favList.id;

      // -----------------------------------------------------------------------
      // Step 1c — Pin the Custom Library item into the favourites list.
      //
      // `addCustomLibraryItemById` POSTs to
      // /contentlist/lists/{favoriteListId}/items with:
      //   source        = "ItemLibrary"     (Catalog.ItemLibrary enum value)
      //   sourceIdentifier = clItem.id
      //
      // This causes the HCUI Favourites tab to open LibraryTakeoffPanelPage
      // (not AssemblyTakeoffPanelPage) when the user clicks Takeoff — verified
      // against `libs/hcui/takeoff/favorites/feature/src/lib/container/
      // favorite-takeoff-search.component.ts:48-67` (the `default` arm).
      // -----------------------------------------------------------------------
      await favoritesApi.addCustomLibraryItemById(
        favList.id,
        clItem.id,
        customLibraryName
      );
    });

    test.afterEach(async ({
      estimatesApi,
      favoritesApi,
      customLibrariesApi,
    }) => {
      // -----------------------------------------------------------------------
      // Step 8a — Delete estimate line item + annotation group.
      //
      // `estimatesApi.deleteLineItems` accepts both lists in a single atomic
      // saga POST (the same payload the audit-trail Delete button sends in the
      // UI). Wrapped independently so a failure here does not skip the
      // favourites-list and CL-list cleanups below.
      // -----------------------------------------------------------------------
      if (createdLineItemId && estimateIdForCleanup) {
        try {
          await estimatesApi.deleteLineItems(
            estimateIdForCleanup,
            [createdLineItemId],
            createdAnnotationGroupId ? [createdAnnotationGroupId] : []
          );
        } catch (e) {
          // error level (not warn) — stale line items on the shared drawing
          // estimate accumulate across worker runs and poison the audit-trail
          // row-count baseline for subsequent tests.
          console.error(
            `[GraphicalFavoritesCustomLibraryTakeoff] Failed to delete line item ` +
              `${createdLineItemId} (annotationGroupId=${createdAnnotationGroupId ?? "n/a"}) ` +
              `from estimate ${estimateIdForCleanup}: ${
                e instanceof Error ? e.message : String(e)
              }`
          );
        }
      }
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
      estimateIdForCleanup = undefined;

      // -----------------------------------------------------------------------
      // Step 8b — Delete the favourites list (targeted, not a full sweep).
      //
      // The pre-test reset sweeps residuals; the afterEach delete is the
      // well-behaved targeted cleanup so the user's favourites tree stays
      // clean between runs even when CI turnaround is fast.
      // -----------------------------------------------------------------------
      if (favoriteListIdForCleanup) {
        try {
          await favoritesApi.deleteList(favoriteListIdForCleanup);
        } catch (e) {
          console.error(
            `[GraphicalFavoritesCustomLibraryTakeoff] Failed to delete favourites ` +
              `list ${favoriteListIdForCleanup} ("${favoriteListDescription ?? "n/a"}"): ${
                e instanceof Error ? e.message : String(e)
              }`
          );
        }
      }
      favoriteListIdForCleanup = undefined;
      favoriteListDescription = undefined;

      // -----------------------------------------------------------------------
      // Step 8c — Delete the Custom Library list.
      //
      // DELETE on the list cascades to the item, so a separate item delete is
      // not required (same pattern as HON-38417's afterEach).
      // -----------------------------------------------------------------------
      if (createdCustomLibraryListId) {
        try {
          await customLibrariesApi.deleteList(createdCustomLibraryListId);
        } catch (e) {
          console.error(
            `[GraphicalFavoritesCustomLibraryTakeoff] Failed to delete Custom ` +
              `Library list ${createdCustomLibraryListId} ("${customLibraryName ?? "n/a"}"): ${
                e instanceof Error ? e.message : String(e)
              }`
          );
        }
      }
      createdCustomLibraryListId = undefined;
      customLibraryName = undefined;
      catalogNumber = undefined;
      sizeString = undefined;
      unitPrice = undefined;
      discountMultiplier = undefined;
      priceQuantity = undefined;
      laborQuantity = undefined;
      netPrice = undefined;
      laborHours = undefined;
      backendPriceTotal = undefined;
      backendLaborTotal = undefined;
    });

    test(
      "graphical-favorites-custom-library-takeoff execution",
      async ({ page, estimatesApi, sharedDrawingTakeoffEstimate }) => {
        const estimateId = sharedDrawingTakeoffEstimate.estimateId;

        // -----------------------------------------------------------------------
        // Step 3 — Navigate to the drawing-bearing estimate.
        //
        // `AllEstimatesPage.goToEstimate` double-clicks the estimate row and
        // waits for the resolver chain to navigate to /graphical-takeoff.
        // `EstimatePage.waitForReady` confirms the canvas toolbar is not
        // `.toolbar-disabled` before we attempt any tab interaction.
        // -----------------------------------------------------------------------
        const allEstimatesPage = new AllEstimatesPage(page);
        await allEstimatesPage.goto();
        await allEstimatesPage.waitForEstimateRow(
          sharedDrawingTakeoffEstimate.estimateName
        );
        await allEstimatesPage.goToEstimate(
          sharedDrawingTakeoffEstimate.estimateName
        );

        const estimatePage = new EstimatePage(page);
        await estimatePage.waitForReady();

        // Drawing-bearing estimates always route to /graphical-takeoff after
        // the resolver finishes. Assert the URL so a future change that strips
        // the drawing from the shared estimate surfaces here rather than as a
        // misleading "canvas not visible" timeout 60 s later.
        await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
          timeout: 60_000,
        });

        // -----------------------------------------------------------------------
        // Capture baseline row count for Two-Stage Polling Stage 1.
        //
        // The shared drawing-bearing estimate accumulates line items across test
        // runs (only THIS run's items are cleaned up in afterEach; orphaned
        // items from prior failed afterEach calls stay in the grid). Polling for
        // `rowCount >= baseline + 1` is therefore more robust than `>= 1`.
        // -----------------------------------------------------------------------
        const auditTrailBefore = await estimatePage.openAuditTrailTab();
        const rowCountBefore =
          await auditTrailBefore.itemDescriptionCells.count();

        // -----------------------------------------------------------------------
        // Step 4 — Open the Favourites tab.
        //
        // `openFavouritesTab` clicks `#favoritesTakeoff` and returns a
        // `FavoritesTabPage` after `expectVisible()` resolves — two-stage
        // readiness gate: outer container visible AND at least one tree row
        // rendered (the platform-seeded "Trimble Recommendations" rows are
        // always present on every account).
        // -----------------------------------------------------------------------
        const favouritesTab = await estimatePage.openFavouritesTab();

        // -----------------------------------------------------------------------
        // Step 5 — Select the run-specific favourites list, then the first result.
        //
        // `selectFavoriteList` uses an anchored-regex tree-row click to tolerate
        // DevExtreme's cell-template padding while preventing substring matches
        // against longer sibling row names. See FavoritesTabPage JSDoc for the
        // full rationale on why `getByText(..., { exact: true })` was rejected.
        //
        // `selectFirstResult` waits for the Takeoff button to be enabled before
        // returning so the caller can chain into clickTakeoffAsLibraryItem()
        // without a race on the button's enabled state.
        // -----------------------------------------------------------------------
        await favouritesTab.selectFavoriteList(favoriteListDescription!);
        await favouritesTab.selectFirstResult();

        // -----------------------------------------------------------------------
        // Step 6a — Register the orchestrator response listener (HON-38228).
        //
        // The Promise is created BEFORE any click that could trigger the network
        // request. With `Promise.all` in Step 6g, the `waitForResponse` and
        // `commitViaContextMenu` start at the same JS event-loop tick, so the
        // listener cannot miss the response even on a very fast network path.
        //
        // Predicate: URL + method only (no status check) — including a status
        // check would block indefinitely on a 4xx. `orchResp.ok()` is asserted
        // AFTER the await so the real status appears in the failure message.
        // -----------------------------------------------------------------------
        const orchestratorResponsePromise = page.waitForResponse(
          (resp) =>
            /\/takeofforchestrators\/takeofforchestrator\/component-line-items/.test(
              resp.url()
            ) && resp.request().method() === "POST",
          { timeout: 90_000 }
        );

        // -----------------------------------------------------------------------
        // Step 6b — Click Takeoff → LibraryTakeoffPanel.
        //
        // `clickTakeoffAsLibraryItem()` is the non-assembly Takeoff path: it
        // routes through the `default` branch of `onTakeoffClicked` which mounts
        // `<mep-library-takeoff-panel>` for every catalog except
        // `Assemblies` / `AssemblyLibrary` and `Luckins`.
        // -----------------------------------------------------------------------
        const takeoffPanel = await favouritesTab.clickTakeoffAsLibraryItem();

        // Confirm we are still on the canvas surface — the drawings resolver
        // must not have redirected away on Takeoff click.
        await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
          timeout: 60_000,
        });

        // -----------------------------------------------------------------------
        // Step 6c — Confirm "Count Based" in the measure-type dropdown.
        //
        // `ensureCountBasedMeasure` is idempotent: no-ops on the happy path
        // (count-based CL items default to Count Based), recovers cleanly if a
        // prior session left a different value selected.
        // -----------------------------------------------------------------------
        await takeoffPanel.ensureCountBasedMeasure();

        // -----------------------------------------------------------------------
        // Step 6d–e — Wait for the canvas surface to be ready.
        //
        // `waitForReady`: #canvasContainer visible + toolbar not `.toolbar-disabled`
        //   (drawing background finished loading).
        // `waitForCountTool`: `manualCountTakeoffToolbarButton.selected` attached.
        //   On re-takeoff paths it first clicks "Draw new" if the prompt is
        //   visible; on first-time annotation paths (this spec) the prompt is
        //   absent and the tool becomes active automatically.
        // -----------------------------------------------------------------------
        const canvas = new GraphicalTakeoffCanvasPage(page);
        await canvas.waitForReady();
        await canvas.waitForCountTool();

        // -----------------------------------------------------------------------
        // Step 6f — Place COUNT_PLACED count-circle annotations on the canvas.
        //
        // Two left-clicks at unique coordinates (each call gets its own y-row
        // offset via `_callCount` so re-takeoff clicks never land on existing
        // annotation circles). COUNT_PLACED is the single source of truth:
        // Stage 2 (findTargetRowIndex) and Step 7d both derive expectedCount
        // from the same constant, so changing the annotation count is a
        // one-line edit here that propagates automatically.
        // -----------------------------------------------------------------------
        await canvas.placeCountAnnotations(COUNT_PLACED);

        // -----------------------------------------------------------------------
        // Step 6g — Commit via context menu (concurrent Promise.all).
        //
        // Architectural requirement: `Promise.all` ensures the listener and the
        // commit action execute in the same JS microtask batch.
        // `orchestratorResponsePromise` was already created in Step 6a (the
        // listener is already registered); pairing it here in `Promise.all`
        // with `commitViaContextMenu` satisfies the HON-38228 concurrent-guard
        // requirement without violating the "register before trigger" invariant.
        // -----------------------------------------------------------------------
        const [orchResp] = await Promise.all([
          orchestratorResponsePromise,
          canvas.commitViaContextMenu(),
        ]);

        // -----------------------------------------------------------------------
        // Step 7a — Assert the orchestrator returned 202 Accepted.
        // -----------------------------------------------------------------------
        if (!orchResp.ok()) {
          const body = await orchResp.text().catch(() => "<unreadable body>");
          throw new Error(
            `[GraphicalFavoritesCustomLibraryTakeoff] component-line-items orchestrator ` +
              `returned ${orchResp.status()} ${orchResp.statusText()} — ${body}`
          );
        }

        // -----------------------------------------------------------------------
        // Step 7b — Capture line item id and annotation group id from the body.
        //
        // The 202 body is typically JSON with `id` and optionally
        // `annotationGroupId`. Both are captured for afterEach cleanup. The
        // API fallback scan below handles the rare empty-body 202 case.
        // -----------------------------------------------------------------------
        let orchBody: Record<string, unknown> = {};
        try {
          orchBody = (await orchResp.json()) as Record<string, unknown>;
        } catch {
          // Empty or non-JSON 202 — ids not available inline; fallback below.
        }
        console.log(
          `[GraphicalFavoritesCustomLibraryTakeoff] Orchestrator response body: ${JSON.stringify(orchBody)}`
        );

        const rawId =
          orchBody?.id ?? orchBody?.lineItemId ?? orchBody?.estimateLineItemId;
        if (typeof rawId === "string" && rawId) createdLineItemId = rawId;

        const rawAnnotationGroupId = orchBody?.annotationGroupId;
        if (
          typeof rawAnnotationGroupId === "string" &&
          rawAnnotationGroupId
        ) {
          createdAnnotationGroupId = rawAnnotationGroupId;
        }

        // -----------------------------------------------------------------------
        // Step 7 — Verify the audit-trail grid (Two-Stage polling).
        //
        // Stage 1: Wait until the grid gains at least one new row vs. the
        //          pre-commit baseline. Uses `expect.poll` (NOT
        //          `page.waitForTimeout`) to dynamically observe the row count.
        // Stage 2: Scan rows backwards to find THIS commit's row by the
        //          five-field fingerprint (catalog, itemDescription, drawingId,
        //          count, length) — all values normalized via normalizeCellText.
        // -----------------------------------------------------------------------
        const auditTrail = await estimatePage.openAuditTrailTab();

        // Stage 1 — Row-count delta gate.
        await expect
          .poll(
            async () => auditTrail.itemDescriptionCells.count(),
            {
              timeout: 60_000,
              message:
                `[GraphicalFavoritesCustomLibraryTakeoff] Audit trail did not gain ` +
                `a new row within 60 s after canvas commit ` +
                `(baseline=${rowCountBefore}).`,
            }
          )
          .toBeGreaterThanOrEqual(rowCountBefore + 1);

        // Stage 2 — Find the specific row for this commit.
        let targetRowIndex = -1;
        await expect
          .poll(
            async () => {
              targetRowIndex = await findTargetRowIndex(
                auditTrail,
                customLibraryName!,
                COUNT_PLACED
              );
              return targetRowIndex;
            },
            {
              timeout: 60_000,
              message:
                `[GraphicalFavoritesCustomLibraryTakeoff] Could not find audit-trail ` +
                `row with catalog="${CATALOG_SOURCE_LABEL}", ` +
                `itemDescription="${customLibraryName}", drawingId set, ` +
                `count=${COUNT_PLACED}, length≈0 within 60 s after canvas commit.`,
            }
          )
          .toBeGreaterThanOrEqual(0);

        // -----------------------------------------------------------------------
        // Step 7c — Fetch audit trail items from API (unconditional).
        //
        // Two purposes, both architectural requirements:
        //
        //   1. Extract backend-computed totals (priceTotal, laborTotal).
        //      Per mandate: test code MUST NOT compute formulas for derived
        //      columns. These values are extracted directly from the API
        //      response so Step 7d assertions use backend output, not test
        //      arithmetic.
        //
        //   2. Resolve createdLineItemId + createdAnnotationGroupId when the
        //      orchestrator 202 body carried no id (rare but valid). Previously
        //      a conditional fallback; now unconditional so the totals are
        //      always available regardless of whether the 202 body had an id.
        // -----------------------------------------------------------------------
        {
          const auditApiItems = await estimatesApi.getAuditTrailItems(estimateId);
          const normFn = AuditTrailGridPage.normalizeCellText;
          for (const auditItem of auditApiItems as Record<string, unknown>[]) {
            const itemId =
              typeof auditItem["id"] === "string" ? auditItem["id"] : "";
            if (!itemId) continue;

            // Match strategy:
            //   - If createdLineItemId is already known (from 202 body), match
            //     by exact id — precise and immune to stale-row collision.
            //   - If not known, match by fingerprint (same logic as the former
            //     fallback) so we still find the item on empty-body 202 paths.
            const isIdMatch =
              !!createdLineItemId && itemId === createdLineItemId;
            const isFingerprintMatch =
              !createdLineItemId &&
              (() => {
                const cat =
                  typeof auditItem["catalog"] === "string"
                    ? normFn(auditItem["catalog"])
                    : "";
                const dId =
                  typeof auditItem["drawingId"] === "string"
                    ? auditItem["drawingId"]
                    : "";
                const cnt =
                  typeof auditItem["count"] === "number"
                    ? auditItem["count"]
                    : typeof auditItem["quantity"] === "number"
                    ? auditItem["quantity"]
                    : -1;
                return (
                  (cat === CATALOG_SOURCE_LABEL || cat === "ItemLibrary") &&
                  dId !== "" &&
                  cnt === COUNT_PLACED
                );
              })();

            if (isIdMatch || isFingerprintMatch) {
              // Resolve ids if not yet set (fingerprint path).
              if (!createdLineItemId) {
                createdLineItemId = itemId;
                if (
                  !createdAnnotationGroupId &&
                  typeof auditItem["annotationGroupId"] === "string" &&
                  auditItem["annotationGroupId"]
                ) {
                  createdAnnotationGroupId = auditItem[
                    "annotationGroupId"
                  ] as string;
                }
              }
              // Extract backend-computed totals — no test-side arithmetic.
              backendPriceTotal =
                typeof auditItem["priceTotal"] === "number"
                  ? auditItem["priceTotal"]
                  : undefined;
              backendLaborTotal =
                typeof auditItem["laborTotal"] === "number"
                  ? auditItem["laborTotal"]
                  : undefined;
              console.log(
                `[GraphicalFavoritesCustomLibraryTakeoff] API item resolved: ` +
                  `id="${createdLineItemId}", ` +
                  `priceTotal=${backendPriceTotal ?? "n/a"}, ` +
                  `laborTotal=${backendLaborTotal ?? "n/a"}`
              );
              break;
            }
          }
        }

        // Hard-fail if backend totals could not be extracted — Step 7d requires
        // them and must not fall back to a test-side formula.
        if (backendPriceTotal === undefined || backendLaborTotal === undefined) {
          throw new Error(
            `[GraphicalFavoritesCustomLibraryTakeoff] Could not extract priceTotal or ` +
              `laborTotal from audit trail API for line item ` +
              `"${createdLineItemId ?? "unresolved"}". ` +
              `These values are required for Step 7d assertions — ` +
              `architectural mandate prohibits test-side formulas for derived columns.`
          );
        }

        // -----------------------------------------------------------------------
        // Step 7d — Full audit-trail column snapshot (Dynamic State-Tracking).
        //
        // All expected values flow from describe-scope variables or backend API
        // response — zero hardcoded literals, zero test-side formulas.
        //
        // Column coverage:
        //   A. Setup state (text)    — catalogNumber, sizeString, drawingId, origin.
        //   B. Setup state (numeric) — unitPrice, discountMultiplier, netPrice,
        //                              labor, priceQuantity, laborQuantity.
        //   C. Backend API response  — priceTotal, laborTotal extracted in Step 7c.
        //                              No test-side formula: architectural mandate
        //                              prohibits computing derived totals in test code.
        //   D. Null → empty cell     — installationType, manufacturer, material,
        //                              color, finish (not set at item creation;
        //                              null text → "" rendering contract).
        //   E. Stable UI contracts   — catalog = CATALOG_SOURCE_LABEL,
        //                              count = COUNT_PLACED, length ≈ 0.
        //   F. WBS stop-gap          — workBreakdown1..6 must be empty (no WBS
        //                              tag selected during this takeoff).
        // -----------------------------------------------------------------------
        const normalize = AuditTrailGridPage.normalizeCellText;

        // Inline numeric normaliser — same logic as AuditTrailGridPage's
        // module-private parseGridNumber: strips currency symbols, thousands
        // separators, and parenthetical accounting negatives.
        function parseNum(raw: string): number | null {
          if (raw === "") return 0;
          const t = raw.trim();
          const neg = t.startsWith("(") && t.endsWith(")");
          const s = neg ? "-" + t.replace(/[()]/g, "") : t;
          const stripped = s.replace(/[^\d.\-]/g, "");
          if (stripped === "" || stripped === "-" || stripped === ".") return null;
          const n = Number(stripped);
          return Number.isFinite(n) ? n : null;
        }

        // -----------------------------------------------------------------------
        // Derive all expected values from captured runtime state.
        // Every right-hand side references a describe-scope variable or a
        // named module-scope constant — no bare literals appear as expectations.
        // -----------------------------------------------------------------------
        const expectedDrawingId  = normalize(sharedDrawingTakeoffEstimate.drawingName);
        const expectedCatalogNum = catalogNumber!;
        const expectedSizeStr    = sizeString!;
        const expectedOrigin     = ORIGIN_LABEL;
        const expectedCatalog    = CATALOG_SOURCE_LABEL;
        const expectedUnitPrice  = unitPrice!;
        const expectedDiscount   = discountMultiplier!;
        const expectedNetPrice   = netPrice!;
        const expectedLabor      = laborHours!;
        const expectedPriceQty   = priceQuantity!;
        const expectedLaborQty   = laborQuantity!;
        const expectedCount      = COUNT_PLACED;
        const expectedLength     = 0;   // count-based; length always 0
        const expectedEmpty      = "";  // null text-field → empty cell contract
        // Backend-computed totals — extracted from API response in Step 7c.
        // No test-side formula (architectural mandate: no business logic in tests).
        const expectedPriceTotal = backendPriceTotal!;
        const expectedLaborTotal = backendLaborTotal!;

        // Snapshot fields — single getCellValuesForRow round-trip.
        const SNAPSHOT_FIELDS = [
          "drawingId",
          "catalogNumber",
          "sizeString",
          "origin",
          "catalog",
          "unitPrice",
          "discountMultiplier",
          "netPrice",
          "labor",
          "priceQuantity",
          "laborQuantity",
          "count",
          "length",
          "priceTotal",
          "laborTotal",
          "componentProperties.installationType",
          "manufacturer",
          "componentProperties.material",
          "componentProperties.color",
          "componentProperties.finish",
        ] as const;

        // Poll until the full row snapshot is available — getCellValuesForRow
        // returns null while any column is absent or the row is still hydrating.
        await expect
          .poll(
            async () =>
              auditTrail.getCellValuesForRow(customLibraryName!, [
                ...SNAPSHOT_FIELDS,
              ]),
            {
              timeout: 15_000,
              message:
                `[GraphicalFavoritesCustomLibraryTakeoff] getCellValuesForRow returned null ` +
                `for "${customLibraryName}" after Stage-2 row confirmation. ` +
                `A grid column may still be hydrating.`,
            }
          )
          .not.toBeNull();

        const snapshot = await auditTrail.getCellValuesForRow(
          customLibraryName!,
          [...SNAPSHOT_FIELDS]
        );
        if (!snapshot) {
          throw new Error(
            `[GraphicalFavoritesCustomLibraryTakeoff] getCellValuesForRow null after ` +
              `non-null poll gate — grid state is inconsistent.`
          );
        }

        // --- A: Setup state (text) ---
        expect(normalize(snapshot["drawingId"]), "drawingId")
          .toBe(expectedDrawingId);
        expect(normalize(snapshot["catalogNumber"]), "catalogNumber")
          .toBe(expectedCatalogNum);
        expect(normalize(snapshot["sizeString"]), "sizeString")
          .toBe(expectedSizeStr);
        expect(normalize(snapshot["origin"]), "origin")
          .toBe(expectedOrigin);

        // --- E: Stable UI contracts (text) ---
        expect(normalize(snapshot["catalog"]), "catalog (Source)")
          .toBe(expectedCatalog);

        // --- B: Setup state (numeric) ---
        expect(parseNum(snapshot["unitPrice"]), "unitPrice")
          .toBeCloseTo(expectedUnitPrice, 2);
        expect(parseNum(snapshot["discountMultiplier"]), "discountMultiplier")
          .toBeCloseTo(expectedDiscount, 4);
        expect(parseNum(snapshot["netPrice"]), "netPrice")
          .toBeCloseTo(expectedNetPrice, 2);
        expect(parseNum(snapshot["labor"]), "labor (laborHours)")
          .toBeCloseTo(expectedLabor, 4);
        expect(parseNum(snapshot["priceQuantity"]), "priceQuantity")
          .toBeCloseTo(expectedPriceQty, 4);
        expect(parseNum(snapshot["laborQuantity"]), "laborQuantity")
          .toBeCloseTo(expectedLaborQty, 4);

        // --- E: Stable UI contracts (numeric) ---
        expect(parseNum(snapshot["count"]), "count (Quantity Count)")
          .toBe(expectedCount);
        expect(parseNum(snapshot["length"]), "length (Quantity Length)")
          .toBeCloseTo(expectedLength, 4);

        // --- C: Backend-computed totals (derived from runtime state) ---
        expect(parseNum(snapshot["priceTotal"]), "priceTotal")
          .toBeCloseTo(expectedPriceTotal, 2);
        expect(parseNum(snapshot["laborTotal"]), "laborTotal")
          .toBeCloseTo(expectedLaborTotal, 4);

        // --- D: Null → empty cell contract ---
        for (const field of [
          "componentProperties.installationType",
          "manufacturer",
          "componentProperties.material",
          "componentProperties.color",
          "componentProperties.finish",
        ] as const) {
          expect(
            normalize(snapshot[field]),
            `"${field}" must render empty (null → "" contract: not set at item creation)`
          ).toBe(expectedEmpty);
        }

        // --- F: WBS stop-gap ---
        // Probe workBreakdown1..6; skip absent columns; assert "" for present
        // ones. No WBS tag was selected during this takeoff. Inline equivalent
        // of AuditTrailGridPage.expectWbsCellsEmpty (which takes IEstimateLineItem
        // — unavailable on the graphical canvas orchestrator path).
        const WBS_FIELDS = [
          "workBreakdown1",
          "workBreakdown2",
          "workBreakdown3",
          "workBreakdown4",
          "workBreakdown5",
          "workBreakdown6",
        ] as const;
        const presentWbs: string[] = [];
        for (const wf of WBS_FIELDS) {
          if (
            (await auditTrail.grid
              .locator(`[data-test-field="${wf}"]`)
              .count()) > 0
          ) {
            presentWbs.push(wf);
          }
        }
        if (presentWbs.length > 0) {
          const wbsSnap = await auditTrail.getCellValuesForRow(
            customLibraryName!,
            presentWbs
          );
          if (wbsSnap) {
            for (const wf of presentWbs) {
              expect(
                normalize(wbsSnap[wf]),
                `WBS column "${wf}" must be empty — no WBS tag selected during takeoff`
              ).toBe(expectedEmpty);
            }
          }
        }
      }
    );
  }
);
