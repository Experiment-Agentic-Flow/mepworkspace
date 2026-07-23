/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-favorites-assembly-takeoff-length-count.md
// seed: src/tests/est-mep/drawing-seed.spec.ts
// file: src/tests/est-mep/graphical-favorites-assembly-takeoff-length-count.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage, parseGridNumber } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";
import { generateRunId } from "../../utils/run-id";
import { FAVOURITE_LIST_DESCRIPTION_PREFIX } from "../../apis/favorites/favorites";

/** Convenience alias — avoids repeating the class-qualified name at every call site. */
const normalize = AuditTrailGridPage.normalizeCellText;

/**
 * The length+count (LnC) Trimble Assembly to search, add to the favorites
 * list, and take off. Same assembly as HON-38428 (`favorites-assembly-takeoff.
 * spec.ts`) so the Topaz catalog id is known to be resolvable for the test
 * customer's region (US/CA Electrical NA).
 *
 * Populated in `test.beforeAll` (not at module scope) so a missing/blank
 * `testData` key in the active environment JSON only fails THIS spec's
 * tests, rather than throwing while Playwright imports every matching spec
 * file during test discovery — which can abort collection for unrelated
 * spec files.
 */
let ASSEMBLY_NAME: string;

/**
 * Number of count-circle annotations placed on the canvas in Step 6.
 *
 * Declared at module scope so the `findParentRowIndex` fingerprint and the
 * `placeCountAnnotations` call both derive from the same value — changing
 * the annotation count is a one-line edit that propagates automatically.
 */
const COUNT_PLACED = 3;

/**
 * Scan the audit-trail grid backwards (newest row last → scan from the end)
 * for the row committed in this run.
 *
 * Four-field fingerprint:
 *   - itemDescription === ASSEMBLY_NAME
 *   - drawingId is non-empty and NOT "No drawing"   (canvas link confirmed)
 *   - count           === COUNT_PLACED               (driven by placeCountAnnotations)
 *   - catalog         === "Trimble Assemblies"        (the Topaz provider label)
 *
 * Scanning newest-to-oldest ensures that orphaned rows left by prior
 * interrupted runs (which share the same description) do not match before
 * the current run's row.
 *
 * Extracted at module scope to keep the test-body nesting depth ≤ 4.
 * Returns `{ index, drawingId }` for the matched row, or `{ index: -1, drawingId: "" }` if
 * not found. Callers use the returned `drawingId` directly — no second DOM read needed.
 */
async function findParentRowIndex(
  auditTrail: AuditTrailGridPage
): Promise<{ index: number; drawingId: string; length: number }> {
  // Batch-read every required column — one `allInnerTexts()` round-trip per
  // column, consistent with `graphical-assembly-takeoff.spec.ts`.
  const descriptions = await auditTrail.grid
    .locator('[data-test-field="itemDescription"]')
    .allInnerTexts();
  const catalogs = await auditTrail.grid
    .locator('[data-test-field="catalog"]')
    .allInnerTexts();
  const counts = await auditTrail.grid
    .locator('[data-test-field="count"]')
    .allInnerTexts();
  const drawingIds = await auditTrail.grid
    .locator('[data-test-field="drawingId"]')
    .allInnerTexts();
  const lengths = await auditTrail.grid
    .locator('[data-test-field="length"]')
    .allInnerTexts();

  // `Math.min` is intentional: if any column renders fewer cells than the
  // others (e.g., `drawingId` or `length` resolves late), rows beyond the
  // shortest column are skipped rather than producing an index-out-of-bounds
  // read.
  const rowCount = Math.min(
    descriptions.length,
    catalogs.length,
    counts.length,
    drawingIds.length,
    lengths.length
  );

  // Scan backwards — newest row is last in the DOM (audit trail is
  // oldest-first). Picking the newest matching row avoids targeting a
  // cached DevExtreme master-detail DataSource from a prior session.
  for (let i = rowCount - 1; i >= 0; i--) {
    const description = normalize(descriptions[i]);
    const catalog = normalize(catalogs[i]);
    const drawingId = normalize(drawingIds[i]);
    const countNum  = parseGridNumber(counts[i]  ?? "") ?? 0;
    const lengthNum = parseGridNumber(lengths[i] ?? "") ?? 0;

    if (
      description === normalize(ASSEMBLY_NAME) &&
      catalog === "Trimble Assemblies" &&
      Number.isFinite(countNum) &&
      countNum === COUNT_PLACED &&
      Number.isFinite(lengthNum) &&
      lengthNum > 0 &&
      drawingId !== "" &&
      drawingId !== "No drawing"
    ) {
      return { index: i, drawingId, length: lengthNum };
    }
  }
  return { index: -1, drawingId: "", length: 0 };
}

/**
 * HON-38505 — Take off a length+count (LnC) Trimble Assembly from the
 * Favorites tab on a drawing-bearing estimate via graphical canvas
 * annotation and verify the audit-trail row.
 *
 * This is the graphical-canvas variant of HON-38428
 * (`favorites-assembly-takeoff.spec.ts`). Where HON-38428 enters via a
 * non-drawing estimate and fills length/count manually in the assembly
 * panel, this scenario opens a drawing-bearing estimate (which routes to
 * `/graphical-takeoff`), picks the same LnC Trimble Assembly from a
 * favorites list, and commits via the Fabric.js canvas context-menu
 * commit. The drawing reference (`drawingId`) must be present in the
 * resulting audit-trail row.
 *
 * Full flow:
 *
 *   beforeEach (API)
 *     Step 1a. Prefix-scoped reset of run-created favorites lists via
 *              `favoritesApi.deleteRunCreatedListsForCurrentUser()`.
 *     Step 1b. Create favorites list `"FavoriteList-<runId>"`.
 *     Step 1c. Resolve the Topaz assemblyId for ASSEMBLY_NAME then POST
 *              the assembly to the list via
 *              `favoritesApi.addAssemblyByDescription`.
 *
 *   test body (UI)
 *     Step 2.  Navigate to `sharedDrawingTakeoffEstimate`; double-click →
 *              `/graphical-takeoff` (drawing-bearing estimate auto-routes).
 *     Step 3.  Open the Favorites tab; wait for list-picker tree.
 *     Step 4.  Select `FavoriteList-<runId>` from the filter tree —
 *              the Favorites tab is a list-PICKER, not a free-text search
 *              (see FavoritesTabPage JSDoc and HON-38428 spec).
 *     Step 5.  Select first result row, click Takeoff →
 *              `AssemblyTakeoffPanelPage` opens (assembly route).
 *     Step 6.  Canvas: place COUNT_PLACED count-circle annotations via
 *              `canvas.placeCountAnnotations`; commit via context menu.
 *     Step 7.  Two-Stage audit-trail poll: Stage 1 row-count delta gate,
 *              Stage 2 four-field fingerprint scan (description, catalog,
 *              count, drawingId).
 *
 *   afterEach (Step 8)
 *     8a. Delete estimate line item + annotation group via
 *         `estimatesApi.deleteLineItems`.
 *     8b. Delete the favorites list via `favoritesApi.deleteList`
 *         (targeted, not a full sweep).
 *
 * Why COUNT_PLACED = 3
 *   Matches the annotation count used by HON-38494
 *   (`graphical-assembly-takeoff.spec.ts`) for the same shared drawing
 *   estimate, so the fingerprint scanning strategy (scan newest-first for
 *   count === 2 + drawingId set) is directly comparable between the two
 *   specs.
 *
 * Why `origin` is not asserted on the parent row
 *   Same rationale as HON-38494: for graphical assembly commits the
 *   `origin` audit-trail cell value depends on the product's UI mapping
 *   between the backend `origin` field and the i18n pipe, which can drift
 *   between releases. The fingerprint uses `drawingId ≠ "No drawing"` as
 *   the canonical signal for a canvas commit instead of the origin label.
 */
test.describe(
  "HON-38505 — Graphical Favorites assembly takeoff (length+count LnC assembly)",
  () => {
    // 10-minute budget: drawing background load can take up to 60 s on first
    // entry; canvas annotation + commit + Two-Stage audit-trail polling add
    // another ~90 s worst-case. The remaining headroom covers the API setup
    // round-trips (favorites reset + create + Topaz search + addItem) and
    // the dblclick / provider-settle chain. Matches
    // `graphical-assembly-takeoff.spec.ts` and
    // `graphical-favorites-custom-library-takeoff.spec.ts`.
    test.setTimeout(600_000);

    test.beforeAll(async ({ envConfig }) => {
      ASSEMBLY_NAME = envConfig.testData.trimbleAssemblyNameLength;
    });

    // -------------------------------------------------------------------------
    // Describe-scope mutable state.
    //
    // All ids are declared here so `beforeEach` can assign them and `afterEach`
    // can read them regardless of where in the test body a throw lands.
    // Reset to `undefined` at the START of each `beforeEach` (belt-and-braces:
    // the `afterEach` is the primary cleanup, but a failed `afterEach` in one
    // test must not leak ids into the next).
    // -------------------------------------------------------------------------

    /** Line-item id captured from the orchestrator body or audit trail API — for cleanup. */
    let createdLineItemId: string | undefined;
    /** Annotation group id captured from the orchestrator body or audit trail API — for cleanup. */
    let createdAnnotationGroupId: string | undefined;
    /** Estimate id — captured before any UI step so afterEach can always clean up. */
    let estimateIdForCleanup: string | undefined;
    /**
     * Favorites list id created in Step 1b — deleted in afterEach.
     * Targeted delete (not a full sweep) matches HON-38428's post-test cleanup
     * discipline.
     */
    let favoriteListIdForCleanup: string | undefined;
    /**
     * Exact description of the favorites list created in Step 1b.
     * Hoisted here because `FavoritesTabPage.selectFavoriteList` requires the
     * EXACT same string the API used — any drift between the two produces a
     * silent "tree row not found" timeout rather than a clear contract error.
     */
    let favoriteListDescription: string | undefined;

    test.beforeEach(async ({
      favoritesApi,
      sharedDrawingTakeoffEstimate,
    }) => {
      // Belt-and-braces reset so a failed afterEach in the previous test
      // cannot propagate stale ids into this run.
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
      estimateIdForCleanup = undefined;
      favoriteListIdForCleanup = undefined;
      favoriteListDescription = undefined;

      // Assign the estimate id BEFORE any async step — afterEach must be able
      // to delete line items even if a later setup step throws.
      estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;

      // -----------------------------------------------------------------------
      // Step 1a — Prefix-scoped pre-test reset.
      //
      // Deletes user-deletable favorites lists under the
      // [Estimating:Favorites, <region>] category pair whose description
      // starts with FAVORITE_LIST_DESCRIPTION_PREFIX ("FavoriteList-").
      // Platform-seeded "Trimble Recommendations - …" rows are skipped.
      //
      // Performed in beforeEach (not afterEach) so:
      //   (a) the first test in a worker has no prior afterEach to rely on, and
      //   (b) a failed afterEach leaves residue that this reset heals on the
      //       next run.
      //
      // The sweep is scoped to the suite's own run-prefix so a concurrent
      // sibling worker's freshly-created list (same prefix, different runId
      // suffix) is not deleted — HON-38428 review fix for the "workers > 1"
      // forecast. Both ends import the same constant so any prefix drift is a
      // compile error.
      // -----------------------------------------------------------------------
      await favoritesApi.deleteRunCreatedListsForCurrentUser();

      // -----------------------------------------------------------------------
      // Step 1b — Create the favorites list.
      //
      // Description MUST start with FAVORITE_LIST_DESCRIPTION_PREFIX —
      // `deleteRunCreatedListsForCurrentUser` only sweeps that prefix.
      // Unique-per-run suffix ensures a pathological case where the reset above
      // silently skipped a row cannot collide on create.
      // -----------------------------------------------------------------------
      favoriteListDescription = `${FAVOURITE_LIST_DESCRIPTION_PREFIX}${generateRunId()}`;
      const list = await favoritesApi.createList(favoriteListDescription);
      expect(
        list.id,
        `Favorites list creation must return a non-empty id. ` +
          `Response: ${JSON.stringify(list)}`
      ).toBeTruthy();
      favoriteListIdForCleanup = list.id;

      // -----------------------------------------------------------------------
      // Step 1c — Resolve the Topaz assemblyId and add the assembly to the list.
      //
      // `addAssemblyByDescription` internally runs:
      //   1. POST to Topaz catalog search (60 s timeout, cold-start tolerance).
      //   2. POST /contentlistmanager/contentlist/lists/{listId}/items with
      //      source = "Assemblies" and sourceIdentifier = <assemblyId>.
      // The spec only sees a single call — the two-step is owned by the
      // Favorites API client.
      // -----------------------------------------------------------------------
      await favoritesApi.addAssemblyByDescription(list.id, ASSEMBLY_NAME);
    });

    test.afterEach(async ({ estimatesApi, favoritesApi }) => {
      // -----------------------------------------------------------------------
      // Step 8a — Delete estimate line item + annotation group.
      //
      // Best-effort: log the failure but do not throw so the favorites-list
      // delete below still runs.
      // -----------------------------------------------------------------------
      if (createdLineItemId && estimateIdForCleanup) {
        try {
          await estimatesApi.deleteLineItems(
            estimateIdForCleanup,
            [createdLineItemId],
            createdAnnotationGroupId ? [createdAnnotationGroupId] : []
          );
        } catch (e) {
          // Error level — stale line items on the shared drawing estimate
          // accumulate across worker runs and poison the audit-trail row-count
          // baseline for subsequent tests.
          console.error(
            `[FavoritesAssemblyTakeoffLengthCount] Failed to delete line item ` +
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
      // Step 8b — Delete the specific favorites list this test created.
      //
      // Targeted (not a full sweep) — the beforeEach reset already nukes
      // residuals; the afterEach delete is the well-behaved targeted cleanup
      // that keeps the user's favorites tree clean between runs even when CI
      // turnaround is fast.
      // -----------------------------------------------------------------------
      if (favoriteListIdForCleanup) {
        try {
          await favoritesApi.deleteList(favoriteListIdForCleanup);
        } catch (e) {
          console.error(
            `[FavoritesAssemblyTakeoffLengthCount] Failed to delete favorites ` +
              `list ${favoriteListIdForCleanup} ("${favoriteListDescription ?? "n/a"}"): ${
                e instanceof Error ? e.message : String(e)
              }`
          );
        }
      }
      favoriteListIdForCleanup = undefined;
      favoriteListDescription = undefined;
    });

    test(
      "takes off a length+count Trimble assembly from a favorites list on a drawing-bearing estimate and verifies the audit trail",
      async ({ page, estimatesApi, sharedDrawingTakeoffEstimate }) => {
        const estimateId = sharedDrawingTakeoffEstimate.estimateId;

        // ---------------------------------------------------------------------
        // Step 2 — Navigate to the drawing-bearing estimate.
        //
        // Because the shared estimate carries a converted drawing with a
        // calibrated scale, the drawings resolver auto-selects the first digital
        // drawing and routes to `/graphical-takeoff` without any modal prompt.
        // ---------------------------------------------------------------------
        const allEstimatesPage = new AllEstimatesPage(page);
        await allEstimatesPage.goto();
        await allEstimatesPage.waitForEstimateRow(
          sharedDrawingTakeoffEstimate.estimateName
        );
        await allEstimatesPage.goToEstimate(
          sharedDrawingTakeoffEstimate.estimateName
        );

        // Confirm the graphical-takeoff route loaded before any tab interaction.
        // A future change that strips the drawing from the shared estimate would
        // surface here (as a URL mismatch) rather than as a misleading
        // "canvas not visible" timeout 60 s later.
        await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
          timeout: 60_000,
        });

        const estimatePage = new EstimatePage(page);
        // Wait for the Angular NgRx store to settle before opening any tabs —
        // the graphical-takeoff route initialises synchronously but the store
        // population is async. Opening a tab before the store settles can cause
        // silent failures on the commit action. Mirrors the rationale in
        // `graphical-assembly-takeoff.spec.ts` and
        // `graphical-favorites-custom-library-takeoff.spec.ts`.
        await estimatePage.waitForReady();

        // Capture baseline row count for Stage-1 polling (delta assertion).
        // The shared drawing estimate accumulates rows across worker runs;
        // `rowCount >= baseline + 1` is more robust than `>= 1`.
        const auditTrailBefore = await estimatePage.openAuditTrailTab();
        const rowCountBefore =
          await auditTrailBefore.itemDescriptionCells.count();

        // ---------------------------------------------------------------------
        // Step 3 — Open the Favorites tab.
        //
        // `openFavoritesTab` clicks `#favoritesTakeoff` and returns
        // `FavoritesTabPage` after `expectVisible()` resolves — two-stage
        // readiness gate: outer container visible AND at least one filter-tree
        // row rendered. Platform-seeded "Trimble Recommendations - …" rows are
        // always present so an empty tree indicates a load failure.
        // ---------------------------------------------------------------------
        const favouritesTab = await estimatePage.openFavouritesTab();

        // ---------------------------------------------------------------------
        // Step 4 — Select the run-specific favorites list from the filter tree.
        //
        // The Favorites tab is a LIST-PICKER, not a free-text search.
        // `keywordSearchSupported = false` on the ListManagementSearchAdapter
        // hides the keyword search panel entirely; the left filter tree IS the
        // search trigger — clicking a list row loads its items into the right
        // results grid. There is no "Search" button (see spec for the
        // product-code pointer chain).
        //
        // `selectFavoriteList` uses an anchored-regex tree-row click to tolerate
        // DevExtreme's cell-template padding while preventing substring matches.
        // After the click it waits for `#begin-your-search` to hide AND at
        // least one row to appear in `#resultsGrid`.
        // ---------------------------------------------------------------------
        if (!favoriteListDescription) {
          throw new Error(
            "[FavoritesAssemblyTakeoffLengthCount] beforeEach did not populate " +
              "`favoriteListDescription`. Check the beforeEach for early-throw paths."
          );
        }
        await favouritesTab.selectFavoriteList(favoriteListDescription);

        // ---------------------------------------------------------------------
        // Step 5 — Select the first (and only) result, click Takeoff.
        //
        // `selectFirstResult` waits for the DevExtreme LoadPanel overlay to
        // detach and the Takeoff button to be enabled before returning.
        //
        // `clickTakeoff()` opens the assembly takeoff side panel
        // (`AssemblyTakeoffPanelPage`) — verified against
        // `libs/hcui/takeoff/favorites/feature/src/lib/container/
        // favorite-takeoff-search.component.ts:48-67` (the
        // `Catalog.Assemblies` switch arm). On a drawing-bearing estimate the
        // panel IS visible briefly after the click (content-details loads
        // async); `expectVisible()` waits for the length input and for the
        // panel spinner to retract before returning. The returned
        // `AssemblyTakeoffPanelPage` is intentionally discarded — the canvas
        // route does not interact with the panel directly.
        // ---------------------------------------------------------------------
        await favouritesTab.selectFirstResult();
        // Return value (AssemblyTakeoffPanelPage) not used on the canvas route;
        // panel is fully primed internally via clickTakeoff() → expectVisible().
        await favouritesTab.clickTakeoff();

        // Confirm we are still on the canvas surface — Takeoff must not
        // navigate away from graphical-takeoff.
        await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
          timeout: 60_000,
        });

        // ---------------------------------------------------------------------
        // Step 6 — Annotate the canvas and commit.
        //
        // `waitForReady()` gates on #canvasContainer visible + toolbar shed
        // `.toolbar-disabled` (drawing background finished loading and scale
        // is calibrated). Must be called before any annotation.
        //
        // `waitForCountTool()` is intentionally skipped — `clickTakeoff()`
        // calls `AssemblyTakeoffPanelPage.expectVisible()` which blocks until
        // the panel chrome is interactive; by that point the NgRx effect chain
        // has already propagated `setCanvasTool(manualCountTakeoff)` so the
        // count tool is already active. (Library / Trade Service specs DO call
        // `waitForCountTool()` because those paths have no panel
        // `expectVisible()` gate.)
        //
        // `placeCountAnnotations(COUNT_PLACED)` places COUNT_PLACED
        // left-click count-circle annotations via native `page.mouse` events.
        // Uses the `#foreground-canvas-container canvas.upper-canvas` bounding
        // box so annotations land on the drawing area regardless of toolbar
        // height differences between dev/stage builds.
        //
        // `commitViaContextMenu()` right-clicks at the last annotation
        // position to open the DX context menu and native-clicks
        // `#commitRunMenuItem`. Native pointer events are required throughout
        // (see repo memory: synthetic `element.click({ force: true })` fails
        // silently on Fabric.js upper-canvas and DX context menus).
        // ---------------------------------------------------------------------
        const canvas = new GraphicalTakeoffCanvasPage(page);
        await canvas.waitForReady();
        await canvas.placeCountAnnotations(COUNT_PLACED);
        // The graphical assembly orchestrator POST body is always {} (async
        // saga) — IDs are resolved exclusively via the audit-trail API poll
        // below, so intercepting the orchestrator response adds no value and
        // was a prior source of TimeoutError (see graphical-assembly-takeoff.
        // spec.ts commit message). No waitForResponse listener is registered.
        await canvas.commitViaContextMenu();
        console.log(
          `[FavoritesAssemblyTakeoffLengthCount] Commit clicked; ` +
            `waiting for audit-trail row.`
        );

        // ---------------------------------------------------------------------
        // Step 7 — Verify the audit-trail grid (Two-Stage polling).
        //
        // Stage 1: row-count delta gate — proves at least one new row was added
        //   by this run regardless of prior orphaned rows from failed cleanups.
        // Stage 2: four-field fingerprint scan — locks onto THIS run's row
        //   (description + catalog + count + drawingId set) scanning newest-
        //   to-oldest so the most recent commit is always preferred.
        // ---------------------------------------------------------------------
        const auditTrail = await estimatePage.openAuditTrailTab();

        // Stage 1 — Row-count delta gate.
        await expect
          .poll(
            async () => auditTrail.itemDescriptionCells.count(),
            {
              timeout: 120_000,
              message:
                `[FavoritesAssemblyTakeoffLengthCount] Audit trail did not gain ` +
                `a new row within 120 s after canvas commit ` +
                `(baseline=${rowCountBefore}). ` +
                `The orchestrator saga may still be processing, or the row ` +
                `failed to materialise.`,
            }
          )
          .toBeGreaterThanOrEqual(rowCountBefore + 1);

        // Stage 2 — Locate the specific row for this run.
        let parentRow: { index: number; drawingId: string; length: number } = { index: -1, drawingId: "", length: 0 };
        await expect
          .poll(
            async () => {
              parentRow = await findParentRowIndex(auditTrail);
              return parentRow.index;
            },
            {
              timeout: 60_000,
              message:
                `[FavoritesAssemblyTakeoffLengthCount] Could not find audit-trail row ` +
                `with itemDescription="${ASSEMBLY_NAME}", ` +
                `catalog="Trimble Assemblies", count=${COUNT_PLACED}, ` +
                `length > 0, drawingId set (not "No drawing") within 60 s after Stage-1 gate.`,
            }
          )
          .toBeGreaterThanOrEqual(0);

        // Hard assertion on the resolved index so a test failure surfaces a
        // clear message rather than a cascade of null-ref errors below.
        expect(
          parentRow.index,
          `[FavoritesAssemblyTakeoffLengthCount] parentRowIndex is -1 after ` +
            `expect.poll resolved — the poll should have thrown first. ` +
            `This indicates an internal state inconsistency.`
        ).toBeGreaterThanOrEqual(0);

        // Assert that the drawingId cell (the most important graphical-context
        // field) renders the shared drawing's name rather than "No drawing".
        // `parentRow.drawingId` is taken from the `findParentRowIndex` batch
        // read — no second allInnerTexts() fetch is needed.
        const rowDrawingId = parentRow.drawingId;
        expect(
          rowDrawingId,
          `[FavoritesAssemblyTakeoffLengthCount] drawingId at row ${parentRow.index} ` +
            `must match the shared drawing's name ` +
            `("${sharedDrawingTakeoffEstimate.drawingName}"). ` +
            `Actual: "${rowDrawingId}". ` +
            `drawingId="No drawing" indicates the row was committed without a ` +
            `canvas annotation (non-graphical path).`
        ).toBe(
          AuditTrailGridPage.normalizeCellText(
            sharedDrawingTakeoffEstimate.drawingName
          )
        );

        // Assert that the length cell is > 0 — a LnC assembly committed via
        // canvas polyline annotations must carry a positive length value.
        // `parentRow.length` is already parsed from the `findParentRowIndex`
        // batch read (Stage-2 fingerprint requires `length > 0` to match),
        // so this hard assertion surfaces a clear message rather than a
        // silent zero propagating to the API cleanup scan.
        expect(
          parentRow.length,
          `[FavoritesAssemblyTakeoffLengthCount] length at row ${parentRow.index} ` +
            `must be > 0 for a LnC assembly committed via canvas polyline annotations. ` +
            `Actual: ${parentRow.length}.`
        ).toBeGreaterThan(0);

        // ---------------------------------------------------------------------
        // Step 8 (ID resolution + API delete)
        //
        // The graphical assembly orchestrator (POST .../assembly-line-item) is
        // async (202 Accepted) and typically returns {} with no inline ids.
        // Resolve createdLineItemId + createdAnnotationGroupId from the audit
        // trail API before deleting. Scanning newest-first (index 0 = newest)
        // so the most recently committed row is found first.
        // ---------------------------------------------------------------------
        const auditApiItems = await estimatesApi.getAuditTrailItems(estimateId);
        for (const auditItem of auditApiItems as Record<string, unknown>[]) {
          const itemId =
            typeof auditItem["id"] === "string" ? auditItem["id"] : "";
          if (!itemId) continue;

          const desc =
            typeof auditItem["itemDescription"] === "string"
              ? normalize(auditItem["itemDescription"])
              : "";
          const drawingId =
            typeof auditItem["drawingId"] === "string"
              ? auditItem["drawingId"]
              : "";
          const assemblyCount =
            typeof auditItem["assemblyCount"] === "number"
              ? auditItem["assemblyCount"]
              : -1;

          // NOTE: `catalog` in the API is "Assemblies"; `assemblyCount` holds
          // the count (not `count`). The drawingId must be non-empty to
          // distinguish this graphical commit from non-graphical leftovers.
          if (
            desc === normalize(ASSEMBLY_NAME) &&
            assemblyCount === COUNT_PLACED &&
            drawingId !== ""
          ) {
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
            console.log(
              `[FavoritesAssemblyTakeoffLengthCount] Resolved line item id: ` +
                `"${createdLineItemId}" ` +
                `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}")`
            );
            break;
          }
        }

        if (!createdLineItemId) {
          throw new Error(
            `[FavoritesAssemblyTakeoffLengthCount] Could not resolve createdLineItemId ` +
              `from audit trail API after the Stage-2 UI poll confirmed the row exists. ` +
              `The API response did not contain a row matching ` +
              `itemDescription="${ASSEMBLY_NAME}", assemblyCount=${COUNT_PLACED}, ` +
              `drawingId set. ` +
              `API returned ${auditApiItems.length} rows total.`
          );
        }

        // Step 8 — Delete the estimate line item via API (afterEach also
        // runs this as a safety net; deleting here clears createdLineItemId
        // so afterEach skips the redundant call).
        await estimatesApi.deleteLineItems(
          estimateId,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
        console.log(
          `[FavoritesAssemblyTakeoffLengthCount] Line item "${createdLineItemId}" ` +
            `deleted successfully.`
        );
        // Clear so afterEach does not attempt a double-delete.
        createdLineItemId = undefined;
        createdAnnotationGroupId = undefined;
      }
    );
  }
);
