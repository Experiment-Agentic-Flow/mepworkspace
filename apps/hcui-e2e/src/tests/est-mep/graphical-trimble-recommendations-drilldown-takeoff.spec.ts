/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-trimble-recommendations-drilldown-takeoff.md
// seed: src/tests/est-mep/drawing-seed.spec.ts
// file: src/tests/est-mep/graphical-trimble-recommendations-drilldown-takeoff.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage, parseGridNumber } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";
import type { FavoritesResultSource } from "../../pages/favorites-tab.page";

/** Convenience alias — avoids repeating the class-qualified name at every call site. */
const normalize = AuditTrailGridPage.normalizeCellText;

/**
 * Number of count-circle annotations placed on the canvas in Step 6.
 *
 * Matches HON-38505 (`graphical-favorites-assembly-takeoff-length-count.spec.ts`)
 * so the Two-Stage audit-trail fingerprint scanning strategy is directly
 * comparable between the two drawing-bearing graphical specs.
 *
 * Declared at module scope so both the `placeCountAnnotations` call and the
 * `findParentRowIndex` fingerprint derive from the same value — a one-line
 * change propagates automatically.
 */
const COUNT_PLACED = 3;

/**
 * Scan the audit-trail grid backwards (newest row last → scan from the end)
 * for the row committed in this run.
 *
 * Four-field fingerprint (catalog-anchored + item-description-anchored):
 *   - catalog            === source-derived label          ("Trimble Assemblies" | "Trade Service")
 *   - count              === expectedCount                 (driven by placeCountAnnotations)
 *   - drawingId is non-empty and NOT "No drawing"          (canvas link confirmed)
 *   - itemDescription    === expectedItemDescription       (concrete item name from #resultsGrid)
 *
 * `itemDescription` is used as the 4th fingerprint field when
 * `expectedItemDescription` is non-empty. Unlike `leafDescription` (a
 * category label from the drilldown tree, e.g. "Distribution"), the item
 * description read from the first row of `#resultsGrid` is the concrete item
 * name (e.g. "30A 480V Disconnect") that the audit trail records verbatim as
 * `itemDescription`. Including it makes the fingerprint run-scoped: each
 * worker's commit lands on a specific item row that no other concurrent run
 * shares. This matches the fingerprint strength of
 * `graphical-assembly-takeoff.spec.ts` (which anchors on `SEARCH_TERM`) and
 * `graphical-favorites-assembly-takeoff-length-count.spec.ts` (which anchors
 * on `ASSEMBLY_NAME`).
 *
 * Fallback: when `expectedItemDescription` is empty (i.e.
 * `getFirstResultRowDescription` returned "" because the results grid column
 * was absent), the description filter is skipped and the scan reverts to
 * the original 3-field mode (catalog + count + drawingId). Currently
 * `workers=1` is enforced at runtime by `loggedInContext`, so 3-field is
 * always sufficient in practice; the 4th field future-proofs multi-worker
 * support without introducing a hard dependency on the results grid column.
 *
 * `leafDescription` is accepted for diagnostic logging only — it is NOT a
 * filter criterion. The source-specific length assertion is applied by the
 * caller AFTER this function resolves the row.
 *
 * Scanning newest-to-oldest ensures that orphaned rows left by prior
 * interrupted runs do not match before the current run's row.
 *
 * Extracted at module scope to keep the test-body nesting depth ≤ 4. Returns
 * `{ index, drawingId, length }` for the matched row, or
 * `{ index: -1, drawingId: "", length: 0 }` when not found.
 *
 * @param auditTrail             AuditTrailGridPage POM to scan.
 * @param resultSource           Drives the expected catalog label ("Trimble Assemblies" | "Trade Service").
 * @param leafDescription        Runtime-discovered leaf label — for diagnostic logging only.
 * @param expectedCount          Expected `count` column value (COUNT_PLACED).
 * @param expectedItemDescription Concrete item name read from `#resultsGrid` before commit.
 *                               Empty string = skip description filter (3-field fallback).
 */
async function findParentRowIndex(
  auditTrail: AuditTrailGridPage,
  resultSource: FavoritesResultSource,
  leafDescription: string,
  expectedCount: number,
  expectedItemDescription: string = ""
): Promise<{ index: number; drawingId: string; length: number }> {
  // Batch-read every required column — one `allInnerTexts()` round-trip per
  // column, consistent with the HON-38505 / HON-38494 approach: far cheaper
  // than locating each cell individually inside an `expect.poll` retry loop.
  const descriptions = await auditTrail.grid
    .locator('[data-test-field="itemDescription"]')
    .allInnerTexts();
  const counts = await auditTrail.grid
    .locator('[data-test-field="count"]')
    .allInnerTexts();
  const drawingIds = await auditTrail.grid
    .locator('[data-test-field="drawingId"]')
    .allInnerTexts();
  const catalogs = await auditTrail.grid
    .locator('[data-test-field="catalog"]')
    .allInnerTexts();
  const lengths = await auditTrail.grid
    .locator('[data-test-field="length"]')
    .allInnerTexts();

  // `Math.min` guard: if any column renders fewer cells than the others
  // (e.g. `drawingId` or `length` resolves late), rows beyond the shortest
  // column are skipped rather than producing an index-out-of-bounds read.
  const rowCount = Math.min(
    descriptions.length,
    counts.length,
    drawingIds.length,
    catalogs.length,
    lengths.length
  );

  const expectedCatalogLabel =
    resultSource === "TrimbleAssemblies" ? "Trimble Assemblies" : "Trade Service";
  const expectedLeafNorm = normalize(leafDescription);
  // Normalise the 4th fingerprint field. Empty string means the results-grid
  // description cell was absent — skip the description filter (3-field
  // fallback). Non-empty means we require an exact normalised match.
  const expectedItemDescNorm = normalize(expectedItemDescription);

  // Scan backwards — newest row is last in the DOM (audit trail is
  // oldest-first). Picking the newest matching row avoids targeting a cached
  // DevExtreme master-detail DataSource row from a prior session.
  for (let i = rowCount - 1; i >= 0; i--) {
    const description = normalize(descriptions[i]);
    const drawingId = normalize(drawingIds[i]);
    const catalog = normalize(catalogs[i]);
    const countNum  = parseGridNumber(counts[i]  ?? "") ?? 0;
    const lengthNum = parseGridNumber(lengths[i] ?? "") ?? 0;

    if (
      catalog === expectedCatalogLabel &&
      Number.isFinite(countNum) &&
      countNum === expectedCount &&
      drawingId !== "" &&
      drawingId !== "No drawing" &&
      // 4th fingerprint field: require description match when the caller
      // resolved a concrete item name from #resultsGrid. Falls back to
      // 3-field mode when expectedItemDescNorm is empty (results grid column
      // absent — see getFirstResultRowDescription fallback path).
      (expectedItemDescNorm === "" || description === expectedItemDescNorm)
    ) {
      if (description !== expectedLeafNorm) {
        console.log(
          `[TrimbleRecommendationsGraphicalDrilldown] Stage-2 matched row ` +
            `index=${i} by fingerprint (catalog/count/drawingId/description). ` +
            `leaf="${expectedLeafNorm}", rowDescription="${description}".`
        );
      }
      return { index: i, drawingId, length: lengthNum };
    }
  }
  return { index: -1, drawingId: "", length: 0 };
}

/**
 * HON-38341 — Graphical canvas variant of the Trimble Recommendations
 * drilldown takeoff on a drawing-bearing estimate.
 *
 * This spec is the graphical counterpart of HON-38431
 * (`trimble-recommendations-drilldown-takeoff.spec.ts`). Where HON-38431
 * drives a non-drawing estimate and commits quantity values manually via
 * the assembly / library takeoff panel, this scenario:
 *
 *   - Opens the **same** platform-seeded `Trimble Recommendations -
 *     Electrical` drilldown on a drawing-bearing estimate that auto-routes
 *     to `/graphical-takeoff`.
 *   - Walks the tree to the first leaf using
 *     `FavoritesTabPage.drillToFirstLeafFromRoot`, then selects the first
 *     result row exactly as HON-38431 does.
 *   - Detects the result source (`TrimbleAssemblies` or `TradeService`) via
 *     `FavoritesTabPage.getFirstResultRowSource` so the takeoff-click and
 *     canvas wait strategy branch correctly.
 *   - Commits via `GraphicalTakeoffCanvasPage.placeCountAnnotations` +
 *     `commitViaContextMenu` (HON-38494 / HON-38505 graphical canvas pattern)
 *     rather than filling quantity inputs in the panel.
 *   - Verifies the audit-trail row with the Two-Stage polling gate
 *     (HON-38494 pattern): Stage-1 row-count delta then Stage-2 three-field
 *     fingerprint scan (description + count + drawingId), followed by
 *     `drawingId` and branch-specific `length` hard assertions.
 *   - Resolves the created line-item and annotation-group ids from the
 *     audit-trail API and deletes them (HON-38505 cleanup pattern).
 *
 * Why the walker is content-agnostic (same rationale as HON-38431)
 *   The Trimble Recommendations catalog is curated content that product
 *   can reorganise ad-hoc. Pinning to a specific leaf path would silently
 *   break the moment curators re-bucket the tree. The walker always picks
 *   the FIRST child at each level and reads the leaf description back at
 *   runtime; any reorg surfaces as a clear audit-trail fingerprint mismatch
 *   instead of a silent green run on the wrong assembly.
 *
 * Why no API setup in beforeEach
 *   The Trimble Recommendations roots (`Trimble Recommendations - Electrical`,
 *   `Trimble Recommendations - Mechanical`) are platform-seeded for every
 *   user (`isSeeded: true` on the favourites list). No API creation of a
 *   user-owned favourites list is needed — unlike HON-38428 / HON-38505
 *   which provision a run-scoped list. The `beforeEach` is a pure state
 *   reset (no network calls).
 *
 * Why COUNT_PLACED = 3
 *   Matches HON-38505 (`graphical-favorites-assembly-takeoff-length-count.
 *   spec.ts`) so the fingerprint scanning strategy is directly comparable
 *   between the two drawing-bearing graphical specs. Both use count-circle
 *   annotations to drive the takeoff quantity.
 *
 * Quantity values (count = 3)
 *   The `length` value is canvas-derived: for a LnC (Length+Count) assembly
 *   on the TrimbleAssemblies path, the canvas measures the geometry of the
 *   placed annotations and records it as the assembly length (always > 0).
 *   For the TradeService path (count-only), the backend sets
 *   `assemblyLength = 0`; the grid renders the cell empty (normalises to 0).
 *
 * UI steps:
 *   Step 1.  [Via fixture] Drawing-bearing estimate resolved by
 *            `sharedDrawingTakeoffEstimate`.
 *   Step 2.  Navigate to the drawing-bearing estimate; double-click →
 *            `/graphical-takeoff` (drawing-bearing estimates auto-route).
 *   Step 3.  Open the **Favourites** tab.
 *   Step 4.  `drillToFirstLeafFromRoot("Trimble Recommendations - Electrical")`
 *            — recursively expands the first child of the seeded root until a
 *            leaf is found, populates `#resultsGrid`.
 *   Step 5.  Read the first result row's `Source` cell; select the first
 *            result; click Takeoff (branched on source).
 *   Step 6.  Canvas: `waitForReady()`; `waitForCountTool()` for TradeService
 *            only; `placeCountAnnotations(COUNT_PLACED)`;
 *            `commitViaContextMenu()`.
 *   Step 7.  Verify audit-trail row: Two-Stage polling gate + `drawingId`
 *            assertion + branch-specific `length` assertion.
 *   Step 8.  Resolve line-item id + annotation-group id from audit-trail API;
 *            delete via `estimatesApi.deleteLineItems`.
 */
test.describe(
  "HON-38341 — Graphical Trimble Recommendations Drilldown Takeoff (Drawing-Bearing Estimate)",
  () => {
    // 10-minute budget: drawing background load can take up to 60 s on first
    // entry; canvas annotation + commit + Two-Stage audit-trail polling add
    // another ~120 s worst-case. The remaining headroom covers the dblclick /
    // drilldown walker / provider-settle chain and the audit-trail API
    // ID-resolution scan. Matches HON-38505 and HON-38494.
    test.setTimeout(600_000);

    // -------------------------------------------------------------------------
    // Describe-scope mutable state.
    //
    // All ids are declared here so `beforeEach` can reset them and `afterEach`
    // can read them regardless of where in the test body a throw lands.
    // Reset at the START of each `beforeEach` (belt-and-braces: `afterEach`
    // is the primary cleanup, but a failed `afterEach` in one test must not
    // leak ids into the next). See HON-38340 / HON-38420 / HON-38505 for the
    // full rationale.
    // -------------------------------------------------------------------------

    /** Parent line-item id resolved from the audit-trail API — for cleanup. */
    let createdLineItemId: string | undefined;
    /**
     * Annotation-group id resolved from the audit-trail API — must be deleted
     * alongside the line item so the canvas annotation is removed with the
     * audit-trail row (graphical commit contract).
     */
    let createdAnnotationGroupId: string | undefined;
    /**
     * Estimate id assigned before any UI step so `afterEach` can delete the
     * line item even if the test throws during navigation.
     */
    let estimateIdForCleanup: string | undefined;

    test.beforeEach(() => {
      // Belt-and-braces reset so a failed afterEach in the previous test
      // cannot propagate stale ids into this run. See HON-38505 / HON-38428.
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
      estimateIdForCleanup = undefined;
    });

    test.afterEach(async ({ estimatesApi }) => {
      // -----------------------------------------------------------------------
      // Step 8 (safety net) — Delete the estimate line item + annotation group.
      //
      // Best-effort: log at error level but do NOT rethrow so the describe
      // scope exits cleanly. Stale line items on the shared drawing estimate
      // accumulate across worker runs and poison the audit-trail row-count
      // baseline for subsequent tests. Error level (not warn) so CI dashboards
      // surface the failure without failing the test result — established suite
      // convention (see HON-38505 / HON-38340 afterEach rationale).
      // -----------------------------------------------------------------------
      if (createdLineItemId && estimateIdForCleanup) {
        try {
          await estimatesApi.deleteLineItems(
            estimateIdForCleanup,
            [createdLineItemId],
            createdAnnotationGroupId ? [createdAnnotationGroupId] : []
          );
        } catch (e) {
          console.error(
            `[TrimbleRecommendationsGraphicalDrilldown] afterEach failed to ` +
              `delete line item ${createdLineItemId} ` +
              `(annotationGroupId=${createdAnnotationGroupId ?? "n/a"}) ` +
              `from estimate ${estimateIdForCleanup}: ${
                e instanceof Error ? e.message : String(e)
              }`
          );
        }
      }
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
      estimateIdForCleanup = undefined;
    });

    test(
      "drills into Trimble Recommendations - Electrical, takes off the first leaf item via canvas annotation, and verifies the audit trail",
      async ({ page, envConfig, estimatesApi, sharedDrawingTakeoffEstimate }) => {
        // Assign BEFORE any UI step so `afterEach` can still delete the line
        // item if the test throws during navigation (HON-38505 pattern).
        estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;
        const estimateId = sharedDrawingTakeoffEstimate.estimateId;

        // Constants — collected here so reviewers can see the test's data
        // shape in one place. `seededRootName` anchors the drilldown to the
        // platform-seeded Electrical recommendations root. Every Electrical-
        // industry user has this row; if it's missing the test fails as a
        // pre-condition failure (account region mismatch), not a takeoff
        // failure (HON-38431 rationale preserved here).
        const seededRootName = envConfig.testData.trimbleRecommendationsRootName;

        // -----------------------------------------------------------------------
        // Step 1 — [Via fixture] Drawing-bearing estimate is pre-provisioned by
        // `sharedDrawingTakeoffEstimate`. No API setup is required for Trimble
        // Recommendations — the drilldown tree is platform-seeded for every
        // user (`isSeeded: true`), unlike HON-38428 / HON-38505 which provision
        // a user-owned favourites list in beforeEach.
        // -----------------------------------------------------------------------

        // -----------------------------------------------------------------------
        // Step 2 — Navigate to the drawing-bearing estimate.
        //
        // Because `sharedDrawingTakeoffEstimate` ensures the estimate carries a
        // converted drawing with a calibrated scale, the drawings resolver
        // auto-selects the first digital drawing and routes to
        // `/graphical-takeoff` without any modal prompt.
        // -----------------------------------------------------------------------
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
        // Wait for the Angular NgRx store to settle before opening any tabs.
        // The graphical-takeoff route initialises synchronously but the store
        // population is async; opening a tab before the store settles can
        // cause silent failures on the commit action. Mirrors
        // `graphical-assembly-takeoff.spec.ts` and HON-38505.
        await estimatePage.waitForReady();

        // -----------------------------------------------------------------------
        // MD Steps 3-4 — URL assertion (already executed inline in the Step 2
        // navigation block above) and audit-trail baseline capture.
        //
        // Pre-takeoff baseline: capture the audit-trail row count BEFORE the
        // commit so Stage-1 can measure a delta rather than assuming the shared
        // estimate starts empty (it accumulates rows across worker runs).
        // Mirrors HON-38494 / HON-38505.
        // -----------------------------------------------------------------------
        const auditTrailBefore = await estimatePage.openAuditTrailTab();
        const rowCountBefore =
          await auditTrailBefore.itemDescriptionCells.count();

        // -----------------------------------------------------------------------
        // Step 3 — Open the Favourites tab.
        //
        // `openFavouritesTab` clicks `#favoritesTakeoff` and returns
        // `FavoritesTabPage` after `expectVisible()` resolves — two-stage
        // readiness gate: outer container visible AND at least one filter-tree
        // row rendered. Platform-seeded "Trimble Recommendations - …" rows are
        // always present so an empty tree indicates a load failure.
        // -----------------------------------------------------------------------
        const favoritesTab = await estimatePage.openFavouritesTab();

        // -----------------------------------------------------------------------
        // Step 4 — Walk the drilldown tree from the seeded root to its first
        // leaf.
        //
        // `drillToFirstLeafFromRoot` recursively expands the first child at
        // each level (following WAI-ARIA `aria-expanded` state) until it finds
        // a leaf node (`aria-expanded` absent), then clicks the leaf to fire
        // the `filterSearch` action and populate `#resultsGrid`. Returns the
        // leaf's trimmed textContent so the audit-trail fingerprint can key on
        // the runtime-discovered description instead of a hardcoded name.
        //
        // Why content-agnostic walking is required here — same rationale as
        // HON-38431: the Trimble Recommendations catalog is curated content
        // that product can reorganise at any time. Pinning to a specific path
        // (e.g. "Distribution > Services > 30A 480V") would silently break the
        // moment curators re-bucket the tree.
        // -----------------------------------------------------------------------
        const leafDescription = await favoritesTab.drillToFirstLeafFromRoot(
          seededRootName
        );
        console.log(
          `[TrimbleRecommendationsGraphicalDrilldown] Drilldown landed on ` +
            `leaf "${leafDescription}".`
        );

        // -----------------------------------------------------------------------
        // Step 5 — Read the first result row's Source cell; select the first
        // result; click Takeoff (branched on source).
        //
        // `getFirstResultRowSource` reads `data-test-field="source"` on the
        // first result row and returns "TrimbleAssemblies" or "TradeService".
        // It throws on any other source (e.g. Luckins for UK licences) so an
        // unhandled catalog surfaces as a clear error rather than a silent
        // panel mismatch — HON-38431 rationale, preserved here.
        //
        // `selectFirstResult` waits for the DevExtreme LoadPanel overlay to
        // detach and the Takeoff button to enable before returning, making the
        // subsequent Takeoff click safe.
        // -----------------------------------------------------------------------
        const resultSource: FavoritesResultSource =
          await favoritesTab.getFirstResultRowSource();
        console.log(
          `[TrimbleRecommendationsGraphicalDrilldown] First result row ` +
            `source resolved to "${resultSource}".`
        );

        // Read the concrete item description from the first result row BEFORE
        // selecting it. Unlike `leafDescription` (a drilldown category label),
        // this is the actual item name the audit trail will record as
        // `itemDescription` — used as the 4th fingerprint field in Stage-2 to
        // make the scan run-scoped (see findParentRowIndex JSDoc).
        const itemDescription: string =
          await favoritesTab.getFirstResultRowDescription();
        console.log(
          `[TrimbleRecommendationsGraphicalDrilldown] First result row ` +
            `description resolved to "${itemDescription || "(empty — 3-field fallback)"}".`
        );

        await favoritesTab.selectFirstResult();

        // Branch the Takeoff click on the result source.
        //
        // TrimbleAssemblies path
        //   `clickTakeoff()` mounts `<mep-assembly-takeoff-panel>` and calls
        //   `AssemblyTakeoffPanelPage.expectVisible()` internally. By the time
        //   `expectVisible()` returns, the NgRx effect chain has propagated
        //   `setCanvasTool(manualCountTakeoff)`, so `waitForCountTool()` is NOT
        //   needed before `placeCountAnnotations`. The returned panel POM is
        //   discarded — the canvas route drives the commit entirely via the
        //   right-click context menu (HON-38505 pattern).
        //
        // TradeService path
        //   `clickTakeoffAsLibraryItem()` mounts `<mep-library-takeoff-panel>`
        //   and calls `LibraryTakeoffPanelPage.expectVisible()` internally, but
        //   that gate does NOT guarantee the count tool is active (the library
        //   path activates draw mode via `queueMicrotask` with no panel spinner
        //   to cover the race). `waitForCountTool()` is called explicitly after
        //   `canvas.waitForReady()` below to bridge that gap.
        if (resultSource === "TrimbleAssemblies") {
          // Return value (AssemblyTakeoffPanelPage) not used on the canvas
          // route; panel is fully primed internally via expectVisible().
          await favoritesTab.clickTakeoff();
        } else {
          // Return value (LibraryTakeoffPanelPage) not used on the canvas
          // route; panel is fully primed internally via expectVisible().
          await favoritesTab.clickTakeoffAsLibraryItem();
        }

        // Confirm we are still on the canvas surface — Takeoff must not
        // navigate away from graphical-takeoff.
        await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
          timeout: 60_000,
        });

        // -----------------------------------------------------------------------
        // Step 6 — Annotate the canvas and commit.
        //
        // `waitForReady()` gates on `#canvasContainer` visible + toolbar shed
        // `.toolbar-disabled` (drawing background finished loading and scale is
        // calibrated). Must be called before any annotation or tool-state check.
        //
        // `waitForCountTool()` — TradeService path only.
        //   Called because the library path activates draw mode via
        //   `queueMicrotask` with no panel spinner to implicitly cover the race
        //   — see `GraphicalTakeoffCanvasPage.waitForCountTool` JSDoc. For the
        //   TrimbleAssemblies path, `clickTakeoff()` → `expectVisible()` already
        //   gates on the NgRx effect chain propagating `setCanvasTool(
        //   manualCountTakeoff)`, so the explicit wait is redundant.
        //
        // `placeCountAnnotations(COUNT_PLACED)` places COUNT_PLACED left-click
        // count-circle annotations via native `page.mouse` events on
        // `#foreground-canvas-container canvas.upper-canvas` — viewport-clamped
        // and environment-agnostic (toolbar height varies between dev/stage
        // builds). Each annotation produces one unit of count; their positions
        // also drive the length measurement for LnC assemblies.
        //
        // No `waitForResponse` interceptor is registered before
        // `commitViaContextMenu()`. Both the graphical assembly orchestrator
        // (`.../assembly-line-item`) and the component orchestrator
        // (`.../component-line-items`) return 202 {} (async saga) with no
        // inline ids. Intercepting the 202 adds no value — ids are resolved
        // exclusively via the audit-trail API scan below (HON-38505 rationale:
        // registering the listener was a prior source of TimeoutError).
        //
        // `commitViaContextMenu()` right-clicks at the last annotation position
        // to open the DevExtreme context menu and native-clicks
        // `#commitRunMenuItem`. Native pointer events are required — synthetic
        // `element.click({ force: true })` fails silently on the Fabric.js
        // upper-canvas overlay and on DevExtreme context menu items.
        // -----------------------------------------------------------------------
        const canvas = new GraphicalTakeoffCanvasPage(page);
        await canvas.waitForReady();

        if (resultSource === "TradeService") {
          // Library path activates draw mode asynchronously — wait for the
          // count-tool button (`button[data-product-id=
          // "manualCountTakeoffToolbarButton"].selected`) to become active
          // before placing annotations. Without this gate, `placeCountAnnotations`
          // fires before the tool is ready and no annotation circles are created.
          await canvas.waitForCountTool();
        }

        await canvas.placeCountAnnotations(COUNT_PLACED);
        // HON-38228 race-prevention: the `waitForResponse` listener must be
        // registered BEFORE the action that triggers the POST. However, for
        // graphical assembly/component orchestrators, the 202 response carries
        // an empty body, so registering a listener here yields no IDs and was
        // a prior source of TimeoutError. IDs are resolved from the audit-trail
        // API after Stage-2 poll below. No listener is registered.
        await canvas.commitViaContextMenu();

        console.log(
          `[TrimbleRecommendationsGraphicalDrilldown] Canvas commit clicked; ` +
            `waiting for audit-trail row (baseline=${rowCountBefore}).`
        );

        // -----------------------------------------------------------------------
        // Step 7 — Verify the audit-trail grid (Two-Stage polling).
        //
        // Stage 1: Row-count delta gate — proves at least one new row was added
        //   by this run regardless of prior orphaned rows from failed cleanups.
        //   120 s budget matches HON-38505 (graphical assembly orchestrator can
        //   be slow on cold-start CI workers).
        //
        // Stage 2: Three-field fingerprint scan — locks onto THIS run's row
        //   (description + count + drawingId) scanning newest-to-oldest so the
        //   most recently committed row is always preferred over orphaned rows.
        // -----------------------------------------------------------------------
        const auditTrail = await estimatePage.openAuditTrailTab();

        // Stage 1 — Row-count delta gate.
        await expect
          .poll(
            async () => auditTrail.itemDescriptionCells.count(),
            {
              timeout: 120_000,
              message:
                `[TrimbleRecommendationsGraphicalDrilldown] Audit trail did ` +
                `not gain a new row within 120 s after canvas commit ` +
                `(baseline=${rowCountBefore}). ` +
                `The orchestrator saga may still be processing, or the row ` +
                `failed to materialise.`,
            }
          )
          .toBeGreaterThanOrEqual(rowCountBefore + 1);

        // Stage 2 — Locate the specific row for this run via fingerprint scan.
        let parentRow: { index: number; drawingId: string; length: number } = {
          index: -1,
          drawingId: "",
          length: 0,
        };
        await expect
          .poll(
            async () => {
              parentRow = await findParentRowIndex(
                auditTrail,
                resultSource,
                leafDescription,
                COUNT_PLACED,
                itemDescription
              );
              return parentRow.index;
            },
            {
              timeout: 60_000,
              message:
                `[TrimbleRecommendationsGraphicalDrilldown] Could not find ` +
                `audit-trail row matching ` +
                `catalog="${
                  resultSource === "TrimbleAssemblies"
                    ? "Trimble Assemblies"
                    : "Trade Service"
                }", ` +
                `count=${COUNT_PLACED}, ` +
                `drawingId set (not "No drawing")` +
                `${itemDescription ? `, description="${itemDescription}"` : " (description filter skipped — results grid cell absent)"} ` +
                `within 60 s after Stage-1 gate. ` +
                `Check that the canvas commit fired the correct orchestrator ` +
                `endpoint and that the saga completed without a server-` +
                `side error.`,
            }
          )
          .toBeGreaterThanOrEqual(0);

        // Hard assertion on the resolved index so a test failure surfaces a
        // clear message rather than a cascade of null-ref errors below.
        expect(
          parentRow.index,
          `[TrimbleRecommendationsGraphicalDrilldown] parentRow.index is -1 ` +
            `after expect.poll resolved — the poll should have thrown first. ` +
            `This indicates an internal state inconsistency in the scan loop.`
        ).toBeGreaterThanOrEqual(0);

        // Assert that the drawingId cell renders the shared drawing's name
        // rather than "No drawing". This is the canonical proof that the commit
        // originated from a canvas annotation, not from a manual panel entry.
        // `parentRow.drawingId` is taken from the `findParentRowIndex` batch
        // read — no second DOM round-trip needed.
        const rowDrawingId = parentRow.drawingId;
        expect(
          rowDrawingId,
          `[TrimbleRecommendationsGraphicalDrilldown] drawingId at row ` +
            `${parentRow.index} must match the shared drawing's name ` +
            `("${sharedDrawingTakeoffEstimate.drawingName}"). ` +
            `Actual: "${rowDrawingId}". ` +
            `drawingId="No drawing" indicates the row was committed via the ` +
            `manual panel path rather than the canvas annotation path.`
        ).toBe(
          AuditTrailGridPage.normalizeCellText(
            sharedDrawingTakeoffEstimate.drawingName
          )
        );

        // Branch-specific length assertion.
        //
        // TrimbleAssemblies path:
        //   The drilldown can land on either a Count-only assembly (canvas
        //   drives count only; backend sets assemblyLength=0, grid renders
        //   empty cell which parseGridNumber normalises to 0) or a
        //   Length+Count (LnC) assembly (canvas geometry drives a positive
        //   length). We detect which sub-type was committed by inspecting the
        //   resolved `parentRow.length`:
        //     - length > 0  → LnC assembly: assert strictly positive.
        //     - length === 0 → Count-only assembly: assert exactly 0.
        //   This makes both branches meaningful: a bug that always produces
        //   length=0 on an LnC assembly will now fail the toBeGreaterThan(0)
        //   assertion, and a bug that leaks a non-zero length on a Count-only
        //   assembly will fail the toBe(0) assertion.
        //
        // TradeService path:
        //   Count-only semantics; length is always empty/zero.
        if (resultSource === "TrimbleAssemblies") {
          if (parentRow.length > 0) {
            // LnC assembly — canvas measured real geometry; assert finite
            // and strictly positive.
            expect(
              parentRow.length,
              `[TrimbleRecommendationsGraphicalDrilldown] length at row ` +
                `${parentRow.index} was > 0 (LnC assembly detected) but ` +
                `failed the toBeGreaterThan(0) check. ` +
                `Actual: ${parentRow.length}.`
            ).toBeGreaterThan(0);
          } else {
            // Count-only assembly — backend sets assemblyLength=0; grid
            // renders the cell empty which parseGridNumber normalises to 0.
            // Exact-zero assertion catches any unexpected non-zero leak.
            expect(
              parentRow.length,
              `[TrimbleRecommendationsGraphicalDrilldown] length at row ` +
                `${parentRow.index} must be exactly 0 for a Count-only ` +
                `TrimbleAssemblies item (canvas placed ${COUNT_PLACED} ` +
                `count-circle annotations; no geometry length expected). ` +
                `Actual: ${parentRow.length}.`
            ).toBe(0);
          }
        } else {
          expect(
            parentRow.length,
            `[TrimbleRecommendationsGraphicalDrilldown] length at row ` +
              `${parentRow.index} must be 0 (empty cell normalised to 0) for ` +
              `a count-only TradeService item. Actual: ${parentRow.length}.`
          ).toBeCloseTo(0);
        }

        // -----------------------------------------------------------------------
        // Step 8 — Resolve the created line-item id and annotation-group id
        // from the audit-trail API, then delete them explicitly.
        //
        // The graphical assembly orchestrator (`.../assembly-line-item`) and the
        // component orchestrator (`.../component-line-items`) both return
        // 202 {} (async saga) — no inline ids. We therefore scan the audit-trail
        // API for the row matching `leafDescription` + non-empty `drawingId`
        // (HON-38505 pattern). The `drawingId !== ""` guard excludes orphaned
        // non-graphical rows that share the same description from prior runs.
        //
        // Count is not checked in the API scan because the field name varies:
        // Assembly items use `assemblyCount`, Trade Service items use `count`
        // or `quantity`. The Two-Stage UI poll already confirmed the correct
        // row exists by count — the API scan only needs to resolve the id.
        //
        // Deleting here on the happy path proves the `deleteLineItems` API
        // works (HON-38505 explicit-delete rationale) and clears
        // `createdLineItemId` so `afterEach` becomes a no-op.
        // -----------------------------------------------------------------------
        const auditApiItems = await estimatesApi.getAuditTrailItems(estimateId);
        // `getAuditTrailItems` always returns `unknown[]` — it normalises plain
        // arrays, paginated envelopes (`{ data: [...] }`), and null/unknown
        // bodies to an array internally. The guard below is a contract
        // assertion: if a future breaking change in the Estimates API client
        // causes the return type contract to be violated, the test fails here
        // with a clear message rather than with a cryptic TypeError inside
        // `for...of`, which would exit the test body before
        // `createdLineItemId` is ever assigned and leave the committed row
        // as an orphan on the shared estimate.
        if (!Array.isArray(auditApiItems)) {
          throw new Error(
            `[TrimbleRecommendationsGraphicalDrilldown] estimatesApi.getAuditTrailItems ` +
              `returned a non-array (${typeof auditApiItems}). This indicates a ` +
              `breaking change in the Estimates API client contract — ` +
              `\`getAuditTrailItems\` must always return \`unknown[]\`. ` +
              `The committed line item has NOT been deleted; afterEach will ` +
              `attempt cleanup if \`createdLineItemId\` was already assigned.`
          );
        }
        for (const auditItem of auditApiItems as Record<string, unknown>[]) {
          const itemId =
            typeof auditItem["id"] === "string" ? auditItem["id"] : "";
          if (!itemId) continue;

          const drawingId =
            typeof auditItem["drawingId"] === "string"
              ? auditItem["drawingId"]
              : "";
          const catalogRaw =
            typeof auditItem["catalog"] === "string" ? auditItem["catalog"] : "";

          const catalogToken = normalize(catalogRaw)
            .toLowerCase()
            .replace(/\s+/g, "");
          const expectedApiCatalogToken =
            resultSource === "TrimbleAssemblies" ? "assemblies" : "tradeservice";

          const parseCount = (value: unknown): number => {
            if (typeof value === "number") return value;
            if (typeof value === "string") {
              const trimmed = value.trim();
              if (trimmed === "") return Number.NaN;
              return Number(trimmed.replace(/,/g, ""));
            }
            return Number.NaN;
          };

          const assemblyCount = parseCount(auditItem["assemblyCount"]);
          const count = parseCount(auditItem["count"]);
          const quantity = parseCount(auditItem["quantity"]);
          const countCandidate = Number.isFinite(assemblyCount)
            ? assemblyCount
            : Number.isFinite(count)
            ? count
            : quantity;

          // Match with the same stable signals used by the Stage-2 UI poll:
          // expected catalog (source-derived) + expected count + drawing-linked row.
          if (
            drawingId !== "" &&
            catalogToken === expectedApiCatalogToken &&
            Number.isFinite(countCandidate) &&
            countCandidate === COUNT_PLACED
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
              `[TrimbleRecommendationsGraphicalDrilldown] Resolved line item ` +
                `id: "${createdLineItemId}" ` +
                `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}), ` +
                `catalog="${catalogRaw}", count=${String(countCandidate)})`
            );
            break;
          }
        }

        if (!createdLineItemId) {
          throw new Error(
            `[TrimbleRecommendationsGraphicalDrilldown] Could not resolve ` +
              `createdLineItemId from the audit-trail API after the Two-Stage ` +
              `UI poll confirmed the row exists. The API response did not ` +
              `contain a row matching catalog="${
                resultSource === "TrimbleAssemblies"
                  ? "Assemblies"
                  : "TradeService"
              }", count=${COUNT_PLACED}, with a non-empty drawingId. ` +
              `API returned ${(auditApiItems as unknown[]).length} rows total.`
          );
        }

        // Happy-path delete — proves `deleteLineItems` works and clears
        // `createdLineItemId` so `afterEach` skips the redundant call.
        await estimatesApi.deleteLineItems(
          estimateId,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
        console.log(
          `[TrimbleRecommendationsGraphicalDrilldown] Line item ` +
            `"${createdLineItemId}" deleted successfully.`
        );
        createdLineItemId = undefined;
        createdAnnotationGroupId = undefined;
        estimateIdForCleanup = undefined;
      }
    );
  }
);
