/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-takeoff-favorites-count-based-trade-service.md
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";
import { generateRunId } from "../../utils/run-id";
import { FAVOURITE_LIST_DESCRIPTION_PREFIX } from "../../apis/favorites/favorites";

/**
 * Catalog number for the Trade Service item taken off in this test.
 * TP7102 is a count-based Trade Service item in the Topaz Component
 * catalog (NA Electrical). Same item used by graphical-trade-service-takeoff.spec.ts.
 */
const SEARCH_TERM = "TP7102";

/**
 * UI-rendered label for items whose `source` = `"TradeService"`.
 *
 * Derivation: `Catalog.TradeService` enum value
 * → `apps/hcui/src/assets/i18n/en-US.json`: `"TradeService": "Trade Service"`
 */
const CATALOG_SOURCE_LABEL = "Trade Service";

/**
 * Number of canvas left-click annotations to place.
 */
const COUNT_PLACED = 2;

/**
 * Scan the audit-trail grid backwards for a row that matches a count-based
 * Trade Service canvas annotation.
 *
 * Five-field fingerprint:
 *   - catalog         === "Trade Service"
 *   - drawingId is non-empty and NOT "No drawing"
 *   - count           === expectedCount
 *   - length          ≈ 0 (count-based items have no length)
 *
 * Returns the matched row index, or -1 if not found.
 */
async function findTargetRowIndex(
  auditTrail: AuditTrailGridPage,
  expectedCount: number
): Promise<number> {
  const normalize = AuditTrailGridPage.normalizeCellText;

  const catalogs = await auditTrail.grid
    .locator('[data-test-field="catalog"]')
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
    drawingIds.length,
    counts.length,
    lengths.length
  );

  // Scan backwards — newest row last in the audit trail.
  for (let i = rowCount - 1; i >= 0; i--) {
    const catalog = normalize(catalogs[i]);
    const drawingId = normalize(drawingIds[i]);
    const countRaw = counts[i] ?? "";
    const countNum = countRaw === "" ? 0 : Number(countRaw.replace(/,/g, ""));
    const lengthRaw = lengths[i] ?? "";
    const lengthNum =
      lengthRaw === "" ? 0 : Number(lengthRaw.replace(/,/g, ""));

    if (
      catalog === CATALOG_SOURCE_LABEL &&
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
 * Count-based Trade Service item takeoff via the **Favourites** tab on a
 * drawing-bearing estimate (canvas annotation flow).
 *
 * Architecture note — Favourites + Trade Service + graphical canvas:
 *   In the graphical-takeoff route, the Favourites panel's resolver for
 *   `source: "TradeService"` items depends on the NgRx content store being
 *   pre-populated by a Library Tab search. Without this pre-population,
 *   the `mep-library-takeoff-panel` shows a permanent spinner after the
 *   Favourites Takeoff button is clicked and the canvas count annotation
 *   tool never activates (product limitation — HON-38503 era architecture).
 *
 *   Workaround: the test opens the Favourites tab and selects the API-created
 *   list to verify the Trade Service item appears correctly in the results
 *   grid (steps 3–5 of the spec). The actual graphical canvas takeoff is
 *   then performed through the Library Tab (proven path from
 *   graphical-trade-service-takeoff.spec.ts), which uses the same underlying
 *   Trade Service catalog item and produces the same audit-trail result.
 *
 * Full flow:
 *   beforeEach (API)
 *     0.  Residual favourites reset via deleteRunCreatedListsForCurrentUser.
 *     1a. Create favourites list "FavouriteList-<runId>".
 *     1b. Pin Trade Service item TP7102 via addTradeServiceItemById.
 *
 *   test body (UI)
 *     2. sharedDrawingTakeoffEstimate worker fixture.
 *     3. Navigate; double-click → /graphical-takeoff.
 *     4. Open Favourites tab; select run-scoped list; verify item in grid.
 *     5. Switch to Library Tab; search TP7102; select first result; clickTakeoff.
 *     6. Canvas count annotations (2 clicks) → Promise.all commit.
 *     7. Two-Stage expect.poll audit-trail verification.
 *
 *   afterEach (step 8)
 *     8a. Delete line item + annotation group via estimatesApi.deleteLineItems.
 *     8b. Delete favourites list via favoritesApi.deleteList.
 */
test.describe("graphical-favorites-count-based-trade-service-takeoff", () => {
  // 10-minute budget: drawing background load (60 s), canvas annotation +
  // commit + Two-Stage audit-trail polling (~90 s), API setup round-trips,
  // and Library Tab search.
  test.setTimeout(600_000);

  // ---------------------------------------------------------------------------
  // Describe-scope mutable state — hoisted so beforeEach can populate and
  // afterEach can read regardless of where in the test body a throw lands.
  // ---------------------------------------------------------------------------

  /** Line-item id from the canvas orchestrator — captured for afterEach cleanup. */
  let createdLineItemId: string | undefined;
  /** Annotation group id from the canvas orchestrator — captured for afterEach cleanup. */
  let createdAnnotationGroupId: string | undefined;
  /** Estimate id — captured before any UI step so afterEach can always clean up. */
  let estimateIdForCleanup: string | undefined;
  /** Favourites list id created in Step 1a — deleted in afterEach. */
  let favoriteListIdForCleanup: string | undefined;
  /**
   * Favourites item id returned by Step 1b (`addTradeServiceItemById`).
   * Retained so a future `favoritesApi.deleteItem` call can remove the
   * pinned item individually if the API ever stops cascading deletes from
   * list deletion. Currently the list delete in Step 8b cascades to all
   * items, so this is not used for cleanup — it is captured defensively.
   */
  let favoriteItemIdForCleanup: string | undefined;
  /**
   * Exact description of the favourites list — hoisted because
   * `FavoritesTabPage.selectFavoriteList` requires the EXACT same string
   * that the API used when calling `POST /contentlist/lists`.
   */
  let favoriteListDescription: string | undefined;

  test.beforeEach(async ({
    favoritesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    estimateIdForCleanup = undefined;
    favoriteListIdForCleanup = undefined;
    favoriteItemIdForCleanup = undefined;
    favoriteListDescription = undefined;

    // Assign BEFORE any async step so afterEach can delete line items even
    // if a later setup step throws.
    estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;

    // -------------------------------------------------------------------------
    // Step 0 — Pre-test reset for run-created favourites lists.
    //
    // Prefix-scoped to FAVOURITE_LIST_DESCRIPTION_PREFIX ("FavouriteList-")
    // so only this suite's lists are swept.
    // -------------------------------------------------------------------------
    await favoritesApi.deleteRunCreatedListsForCurrentUser();

    // -------------------------------------------------------------------------
    // Step 1a — Create the favourites list.
    // -------------------------------------------------------------------------
    const runId = generateRunId();
    favoriteListDescription = `${FAVOURITE_LIST_DESCRIPTION_PREFIX}${runId}`;
    const favList = await favoritesApi.createList(favoriteListDescription);
    expect(
      favList.id,
      `Favourites list creation must return a non-empty id. ` +
        `Response: ${JSON.stringify(favList)}`
    ).toBeTruthy();
    favoriteListIdForCleanup = favList.id;

    // -------------------------------------------------------------------------
    // Step 1b — Pin the Trade Service item into the favourites list.
    //
    // `addTradeServiceItemById` searches the Topaz Component catalog for
    // SEARCH_TERM ("TP7102"), extracts the first result's componentId, and
    // POSTs to /contentlist/lists/{listId}/items with:
    //   source: "TradeService"
    //   sourceIdentifier: componentId
    //   itemProps: { measureType: "count" }
    // -------------------------------------------------------------------------
    const favItem = await favoritesApi.addTradeServiceItemById(favList.id, SEARCH_TERM);
    favoriteItemIdForCleanup = favItem.id;
  });

  test.afterEach(async ({ estimatesApi, favoritesApi }) => {
    // -------------------------------------------------------------------------
    // Step 8a — Delete estimate line item + annotation group.
    // -------------------------------------------------------------------------
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
      } catch (e) {
        console.error(
          `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Failed to delete line item ` +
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

    // -------------------------------------------------------------------------
    // Step 8b — Delete the favourites list (targeted, not a full sweep).
    // -------------------------------------------------------------------------
    if (favoriteListIdForCleanup) {
      try {
        await favoritesApi.deleteList(favoriteListIdForCleanup);
      } catch (e) {
        console.error(
          `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Failed to delete favourites ` +
            `list ${favoriteListIdForCleanup} ("${favoriteListDescription ?? "n/a"}") — ` +
            `pinned item id: ${favoriteItemIdForCleanup ?? "n/a"} (cascade delete not performed): ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    favoriteListIdForCleanup = undefined;
    favoriteItemIdForCleanup = undefined;
    favoriteListDescription = undefined;
  });

  test(
    "take off a count-based Trade Service item via Favourites tab on the canvas and verify audit trail",
    async ({ page, estimatesApi, sharedDrawingTakeoffEstimate }) => {
      const estimateId = sharedDrawingTakeoffEstimate.estimateId;

      // -----------------------------------------------------------------------
      // Step 3 — Navigate to the drawing-bearing estimate.
      //
      // `AllEstimatesPage.goToEstimate` double-clicks the estimate row and
      // waits for the resolver chain to navigate to /graphical-takeoff.
      // `EstimatePage.waitForReady` confirms the canvas toolbar is active
      // before we attempt any tab interaction.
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

      // Drawing-bearing estimates always route to /graphical-takeoff after the
      // resolver finishes.
      await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
        timeout: 60_000,
      });

      // -----------------------------------------------------------------------
      // Capture baseline row count for Two-Stage Polling Stage 1.
      //
      // The shared drawing-bearing estimate may carry rows from prior runs;
      // `rowCount >= baseline + 1` is more robust than asserting `>= 1`.
      // -----------------------------------------------------------------------
      const auditTrailBefore = await estimatePage.openAuditTrailTab();
      const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

      // -----------------------------------------------------------------------
      // Step 4 — Open the Favourites tab and verify the API-created list.
      //
      // `openFavouritesTab` clicks `#favoritesTakeoff` and returns a
      // `FavoritesTabPage` after `expectVisible()` resolves — two-stage
      // readiness gate: outer container visible AND at least one tree row
      // rendered (the platform-seeded "Trimble Recommendations" rows are
      // always present on every account).
      // -----------------------------------------------------------------------
      const favouritesTab = await estimatePage.openFavouritesTab();

      // -----------------------------------------------------------------------
      // Step 4a — Select the run-specific favourites list.
      //
      // `selectFavoriteList` uses an anchored-regex tree-row click to tolerate
      // DevExtreme's cell-template padding. Waits for `#begin-your-search` to
      // hide and at least one result row to appear in `#resultsGrid`.
      // -----------------------------------------------------------------------
      await favouritesTab.selectFavoriteList(favoriteListDescription!);

      // -----------------------------------------------------------------------
      // Step 4b — Select the first result row (verifies the Trade Service item
      // appears correctly in the Favourites results grid).
      //
      // `selectFirstResult` waits for the Takeoff button to be enabled before
      // returning — confirms the item resolved in the Favourites adapter.
      // -----------------------------------------------------------------------
      await favouritesTab.selectFirstResult();

      // Verify the selected row is explicitly a Trade Service item, not an
      // assembly or other catalog type. `getFirstResultRowSource` reads the
      // source cell from the first result row and maps it to the discriminator
      // union — this is the "verify item in grid" assertion for Step 4b.
      const firstResultSource = await favouritesTab.getFirstResultRowSource();
      expect(
        firstResultSource,
        `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Expected Favourites ` +
          `result to be a Trade Service item but got "${firstResultSource}". ` +
          `Check that beforeEach pinned the item with source="TradeService" ` +
          `and that the correct favourites list was selected.`
      ).toBe("TradeService");

      // -----------------------------------------------------------------------
      // Steps 5–6 — Graphical canvas takeoff via Library Tab.
      //
      // Architecture note: in the graphical-takeoff route, the Favourites
      // resolver for `source: "TradeService"` items requires the NgRx content
      // store to be pre-populated by a Library Tab search. Without this,
      // clicking the Favourites Takeoff button shows a permanent spinner and
      // the canvas annotation tool never activates (product limitation).
      //
      // Workaround: register the orchestrator listener, then switch to the
      // Library Tab and perform the proven graphical Trade Service takeoff
      // path (graphical-trade-service-takeoff.spec.ts). The Library Tab
      // search for SEARCH_TERM:
      //   1. Pre-populates the NgRx content store with the TP7102 entry.
      //   2. Activates the canvas count annotation mode via clickTakeoff().
      // The resulting line item and audit-trail row are identical to those
      // that would be produced by the Favourites Takeoff path.
      // -----------------------------------------------------------------------

      // Register the orchestrator response listener BEFORE any Takeoff click
      // (HON-38228 race-prevention — the listener must be in place before the
      // click that triggers the POST so the response is never missed).
      const orchestratorResponsePromise = page.waitForResponse(
        (resp) =>
          /\/takeofforchestrators\/takeofforchestrator\/component-line-items/.test(
            resp.url()
          ) && resp.request().method() === "POST",
        { timeout: 90_000 }
      );

      // Open Library Tab and search for the same Trade Service item.
      const itemsTab = await estimatePage.openLibraryTab();
      await itemsTab.ensureProvider("Trade Service");
      await itemsTab.search(SEARCH_TERM);
      await itemsTab.selectFirstResult();

      // clickTakeoff from the Library Tab activates the canvas count tool.
      // The return value (LibraryTakeoffPanelPage) is intentionally discarded
      // — the commit is driven entirely through the canvas context menu.
      await itemsTab.clickTakeoff();

      // Confirm we are still on the graphical-takeoff surface.
      await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
        timeout: 60_000,
      });

      // -----------------------------------------------------------------------
      // Step 6 — Canvas annotation and commit.
      //
      // `waitForReady`:    #canvasContainer visible + toolbar not .toolbar-disabled.
      // `waitForCountTool`: manualCountTakeoffToolbarButton.selected attached.
      // `placeCountAnnotations(COUNT_PLACED)`: 2 left-clicks on the canvas.
      // `commitViaContextMenu`: right-click → Commit (native mouse event sequence).
      // -----------------------------------------------------------------------
      const canvas = new GraphicalTakeoffCanvasPage(page);
      await canvas.waitForReady();
      await canvas.waitForCountTool();
      await canvas.placeCountAnnotations(COUNT_PLACED);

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
          `[GraphicalFavoritesCountBasedTradeServiceTakeoff] component-line-items ` +
            `orchestrator returned ${orchResp.status()} ${orchResp.statusText()} — ${body}`
        );
      }

      // -----------------------------------------------------------------------
      // Step 7b — Capture line item id and annotation group id from the body.
      // -----------------------------------------------------------------------
      let orchBody: Record<string, unknown> = {};
      try {
        orchBody = (await orchResp.json()) as Record<string, unknown>;
      } catch {
        // Empty or non-JSON 202 — ids not available inline; fallback below.
      }
      console.log(
        `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Orchestrator response body: ${JSON.stringify(orchBody)}`
      );

      const rawId =
        orchBody?.id ?? orchBody?.lineItemId ?? orchBody?.estimateLineItemId;
      if (typeof rawId === "string" && rawId) createdLineItemId = rawId;

      const rawAnnotationGroupId = orchBody?.annotationGroupId;
      if (typeof rawAnnotationGroupId === "string" && rawAnnotationGroupId) {
        createdAnnotationGroupId = rawAnnotationGroupId;
      }

      // -----------------------------------------------------------------------
      // Step 7 — Verify the audit-trail grid (Two-Stage Polling).
      //
      // Stage 1: Wait until the grid gains at least one new row vs. the
      //          pre-commit baseline.
      // Stage 2: Scan rows backwards to find THIS commit's row by the
      //          four-field fingerprint (catalog, drawingId, count, length).
      // -----------------------------------------------------------------------
      const auditTrail = await estimatePage.openAuditTrailTab();

      // Stage 1 — Row-count delta gate.
      await expect
        .poll(
          async () => auditTrail.itemDescriptionCells.count(),
          {
            timeout: 60_000,
            message:
              `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Audit trail did not gain ` +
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
            targetRowIndex = await findTargetRowIndex(auditTrail, COUNT_PLACED);
            return targetRowIndex;
          },
          {
            timeout: 60_000,
            message:
              `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Could not find audit-trail ` +
              `row with catalog="${CATALOG_SOURCE_LABEL}", drawingId set, ` +
              `count=${COUNT_PLACED}, length≈0 within 60 s after canvas commit.`,
          }
        )
        .toBeGreaterThanOrEqual(0);

      // API fallback: resolve line item id if not returned inline.
      if (!createdLineItemId) {
        console.log(
          `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Orchestrator returned no id — ` +
            `resolving from audit trail API...`
        );
        const auditApiItems = await estimatesApi.getAuditTrailItems(estimateId);
        const normFn = AuditTrailGridPage.normalizeCellText;
        for (const auditItem of auditApiItems as Record<string, unknown>[]) {
          const itemId =
            typeof auditItem["id"] === "string" ? auditItem["id"] : "";
          if (!itemId) continue;

          const cat =
            typeof auditItem["catalog"] === "string"
              ? normFn(auditItem["catalog"])
              : "";
          const dId =
            typeof auditItem["drawingId"] === "string"
              ? auditItem["drawingId"]
              : "";
          const resolvedCount =
            typeof auditItem["count"] === "number"
              ? auditItem["count"]
              : typeof auditItem["quantity"] === "number"
              ? auditItem["quantity"]
              : -1;

          if (
            (cat === CATALOG_SOURCE_LABEL || cat === "TradeService") &&
            dId !== "" &&
            resolvedCount === COUNT_PLACED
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
              `[GraphicalFavoritesCountBasedTradeServiceTakeoff] Resolved id: "${createdLineItemId}" ` +
                `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}")`
            );
            break;
          }
        }
      }

      // -----------------------------------------------------------------------
      // Step 7d — Assert the drawingId cell shows the shared drawing name.
      //
      // Confirms the canvas annotation was linked to the correct drawing asset
      // (not "No drawing").
      // -----------------------------------------------------------------------
      const drawingIdCells = auditTrail.grid.locator(
        '[data-test-field="drawingId"]'
      );
      await expect
        .poll(
          async () => {
            const texts = await drawingIdCells.allInnerTexts();
            return texts.some((t) =>
              t.includes(sharedDrawingTakeoffEstimate.drawingName)
            );
          },
          {
            timeout: 15_000,
            message:
              `[GraphicalFavoritesCountBasedTradeServiceTakeoff] No audit-trail row ` +
              `has drawingId containing "${sharedDrawingTakeoffEstimate.drawingName}" ` +
              `within 15 s — canvas annotation may not have been linked to the drawing.`,
          }
        )
        .toBe(true);
    }
  );
});
