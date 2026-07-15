/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-trade-service-item-drilldown-takeoff.md
// seed: src/tests/est-mep/drawing-seed.spec.ts
// file: src/tests/est-mep/graphical-trade-service-item-drilldown-takeoff.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage, parseGridNumber } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";

/**
 * Number of count-circle annotations placed on the canvas in Step 6.
 *
 * Matches the drilldown graphical specs pattern (HON-38341, HON-38505)
 * so the Two-Stage audit-trail fingerprint scanning strategy is directly
 * comparable across all drawing-bearing graphical specs that use the
 * drilldown navigation path.
 *
 * Declared at module scope so both the `placeCountAnnotations` call and
 * the `findTargetRowIndex` fingerprint derive from the same value — a
 * one-line change propagates automatically.
 */
const COUNT_PLACED = 3;

/**
 * Graphical canvas variant of the Trade Service category drilldown takeoff
 * on a drawing-bearing estimate.
 *
 * This spec is the **graphical + drilldown** combination:
 *
 *   - `estimate-trade-service-item-drilldown-takeoff.spec.ts` (HON-38419)
 *     covers the non-graphical (no-drawing) drilldown path, committing via
 *     form inputs in the Library Takeoff panel.
 *   - `graphical-trade-service-takeoff.spec.ts` covers the graphical path
 *     but locates the item via text search ("TP7102"), not the category tree.
 *   - THIS spec walks the Trade Service category tree to the first leaf
 *     (exactly as HON-38419 does) and then commits via canvas annotation
 *     (exactly as `graphical-trade-service-takeoff.spec.ts` does).
 *
 * Why the category tree walker is content-agnostic
 *   The Trade Service category hierarchy is provider-managed content that
 *   can be reorganised. Pinning to a specific leaf path would silently
 *   break on any reorganisation. The walker always picks the FIRST child
 *   at each level; any reorganisation surfaces as an audit-trail
 *   fingerprint mismatch (clear failure) rather than a silent green run
 *   on the wrong item.
 *
 * Why COUNT_PLACED = 3
 *   Matches HON-38341 and HON-38505 so the fingerprint scanning strategy
 *   is directly comparable between drilldown graphical specs. All three use
 *   count-circle annotations to drive the takeoff quantity.
 *
 * Quantity values (count = 3, length = 0)
 *   Count-based Trade Service items have `assemblyLength = 0` on the
 *   backend; the grid renders the `length` cell empty (normalises to 0).
 *
 * UI steps:
 *   Step 1.  [Via fixture] Drawing-bearing estimate resolved by
 *            `sharedDrawingTakeoffEstimate`. No per-test API creation needed.
 *   Step 2.  Navigate to the estimate; double-click → `/graphical-takeoff`.
 *            Capture `rowCountBefore` from Audit Trail as Stage-1 baseline.
 *   Step 3.  Open the Library (Items) tab; `ensureProvider("Trade Service")`.
 *   Step 4.  `selectFirstDrilldownItem()` — walks the Trade Service
 *            `role="treegrid"` clicking the first row at each aria-level
 *            until `#results-panel-view` contains result rows.
 *   Step 5.  `selectFirstResult()` + `clickTakeoff()` — selects the first
 *            result row and activates canvas annotation mode. Panel POM
 *            discarded; canvas drives the commit.
 *   Step 6.  Canvas: `waitForReady()`; `waitForCountTool()` (library path);
 *            `placeCountAnnotations(COUNT_PLACED)`; `commitViaContextMenu()`.
 *   Step 7.  Verify audit-trail row: Two-Stage polling gate + `drawingId`
 *            assertion.
 *   Step 8.  (afterEach) Delete line item + annotation group via
 *            `estimatesApi.deleteLineItems`.
 */
test.describe(
  "Graphical Trade Service Item Drilldown Takeoff — Drawing-Bearing Estimate (UI)",
  () => {
    // 10-minute budget: drawing background load can take up to 60 s on first
    // entry; category-tree network round-trips add another ~20 s; canvas
    // annotation + commit + Two-Stage audit-trail polling add ~120 s worst
    // case. Remaining headroom covers the dblclick / provider-settle chain
    // and the audit-trail API ID-resolution scan. Matches HON-38341 and
    // HON-38505.
    test.setTimeout(600_000);

    // -------------------------------------------------------------------------
    // Describe-scope mutable state.
    //
    // All ids are declared here so `beforeEach` can reset them and `afterEach`
    // can read them regardless of where in the test body a throw lands.
    // -------------------------------------------------------------------------
    let createdLineItemId: string | undefined;
    let createdAnnotationGroupId: string | undefined;
    let estimateIdForCleanup: string | undefined;

    // Defensive reset — belt-and-braces so a future test that throws before
    // assigning cannot inherit a stale id from a previous run.
    test.beforeEach(() => {
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
      estimateIdForCleanup = undefined;
    });

    test.afterEach(async ({ estimatesApi }) => {
      if (createdLineItemId && estimateIdForCleanup) {
        try {
          await estimatesApi.deleteLineItems(
            estimateIdForCleanup,
            [createdLineItemId],
            createdAnnotationGroupId ? [createdAnnotationGroupId] : []
          );
        } catch (error) {
          console.error(
            `[graphical-trade-service-item-drilldown-takeoff] afterEach ` +
              `cleanup failed — deleteLineItems(${createdLineItemId}) from ` +
              `estimate ${estimateIdForCleanup}: ${
                error instanceof Error ? error.message : String(error)
              }`
          );
        }
      }
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
      estimateIdForCleanup = undefined;
    });

    test(
      "drills through Trade Service category tree, takes off the first leaf item via canvas annotation, and verifies the audit trail",
      async ({ page, estimatesApi, sharedDrawingTakeoffEstimate }) => {
        // Assign BEFORE any UI step so `afterEach` can still delete the line
        // item if the test throws during navigation (HON-38505 pattern).
        estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;
        const estimateId = sharedDrawingTakeoffEstimate.estimateId;

        // -----------------------------------------------------------------------
        // Step 1 — [Via fixture] Drawing-bearing estimate is pre-provisioned by
        // `sharedDrawingTakeoffEstimate`. No per-test API call is needed because
        // the estimate is seeded once per environment by `drawing-seed.spec.ts`
        // and reused across all workers.
        // -----------------------------------------------------------------------

        // -----------------------------------------------------------------------
        // Step 2 — Navigate to the drawing-bearing estimate.
        //
        // Drawing-bearing estimates auto-route to /graphical-takeoff via the
        // drawings resolver chain. `waitForReady()` primes the NgRx store before
        // any tab interaction so the canvas does not receive a Takeoff click
        // before `selectedEstimate` state is populated.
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

        // Drawing-bearing estimates route directly to /graphical-takeoff.
        await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
          timeout: 60_000,
        });

        // Pre-takeoff baseline: capture the audit-trail row count BEFORE the
        // commit so Stage-1 can assert a delta rather than assuming the shared
        // estimate starts empty (it accumulates rows across worker runs).
        // Mirrors HON-38494 / HON-38505 / HON-38341.
        const auditTrailBefore = await estimatePage.openAuditTrailTab();
        const rowCountBefore =
          await auditTrailBefore.itemDescriptionCells.count();

        // -----------------------------------------------------------------------
        // Step 3 — Open the Library (Items) tab and ensure Trade Service is
        // selected.
        //
        // `ensureProvider` is idempotent: no-ops on the happy path, recovers
        // when a prior worker test left a different provider selected. The
        // Trade Service provider renders a DevExtreme Tree List below the
        // search input — the drilldown target used in Step 4.
        // -----------------------------------------------------------------------
        const itemsTab = await estimatePage.openLibraryTab();
        await itemsTab.ensureProvider("Trade Service");

        // -----------------------------------------------------------------------
        // Step 4 — Navigate the Trade Service category tree to the first leaf
        // category.
        //
        // `selectFirstDrilldownItem()` walks the DevExtreme Tree List
        // (`role="treegrid"`) by clicking the first row at each `aria-level`
        // until `#results-panel-view` contains at least one result row. This
        // mirrors the HON-38419 drilldown flow but runs on a drawing-bearing
        // estimate instead of the no-drawing `sharedTakeoffEstimate`.
        //
        // No search term is typed — this is the pure category-browse path.
        // -----------------------------------------------------------------------
        await itemsTab.selectFirstDrilldownItem();

        // -----------------------------------------------------------------------
        // Step 5 — Select the first result row and click Takeoff.
        //
        // `selectFirstResult()` waits for the DevExtreme LoadPanel to detach,
        // clicks the first row, and gates on the Takeoff button becoming enabled.
        //
        // Register the orchestrator listener BEFORE clicking Takeoff so the
        // response is never missed on a fast connection (HON-38228
        // race-prevention pattern). The POST fires after `commitViaContextMenu`
        // below, not after the Takeoff click itself; early registration is
        // intentional.
        //
        // `clickTakeoff()` returns a `LibraryTakeoffPanelPage` (panel is still
        // opened in the background), but on a drawing-bearing estimate the
        // canvas annotation surface drives the commit — the panel POM is
        // intentionally discarded here. This matches the pattern in
        // `graphical-trimble-recommendations-drilldown-takeoff.spec.ts`
        // (TradeService branch) and `graphical-trade-service-takeoff.spec.ts`.
        // -----------------------------------------------------------------------
        await itemsTab.selectFirstResult();

        const orchestratorResponse = page.waitForResponse(
          (resp) =>
            /\/takeofforchestrators\/takeofforchestrator\/component-line-items/.test(
              resp.url()
            ) && resp.request().method() === "POST",
          { timeout: 90_000 }
        );

        await itemsTab.clickTakeoff();

        // Confirm we are still on the graphical surface after the Takeoff click.
        await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
          timeout: 60_000,
        });

        // -----------------------------------------------------------------------
        // Step 6 — Annotate the canvas and commit.
        //
        // `waitForReady()` — gates on `#canvasContainer` visible + toolbar shed
        //   `.toolbar-disabled` (drawing finished loading, scale calibrated).
        //
        // `waitForCountTool()` — required for the library (Trade Service) path.
        //   The library path activates draw mode via `queueMicrotask` with no
        //   panel spinner to implicitly cover the race — see
        //   `GraphicalTakeoffCanvasPage.waitForCountTool` JSDoc for the full
        //   rationale. Without this call the count-tool button may not be
        //   `.selected` yet and `placeCountAnnotations` would place dots in an
        //   undefined tool state.
        //
        // `placeCountAnnotations(COUNT_PLACED)` — places 3 left-click
        //   count-circle annotations at unique coordinates on the upper-canvas.
        //   Each click increments count by 1.
        //
        // `commitViaContextMenu()` — right-clicks at the last annotation
        //   position and clicks `#commitRunMenuItem`. This fires the orchestrator
        //   POST captured above. IMPORTANT: the `waitForResponse` listener must
        //   be registered BEFORE this call (done above).
        // -----------------------------------------------------------------------
        const canvas = new GraphicalTakeoffCanvasPage(page);
        await canvas.waitForReady();
        await canvas.waitForCountTool();
        await canvas.placeCountAnnotations(COUNT_PLACED);

        await canvas.commitViaContextMenu();

        // Await the orchestrator 202 response.
        const orchResp = await orchestratorResponse;
        if (orchResp.status() !== 202 || !orchResp.ok()) {
          const body = await orchResp.text().catch(() => "<unreadable body>");
          throw new Error(
            `[graphical-trade-service-item-drilldown-takeoff] component-line-items ` +
              `orchestrator returned ${orchResp.status()} ${orchResp.statusText()} — ${body}`
          );
        }

        // Extract line item and annotation group IDs from the orchestrator body.
        // The orchestrator typically returns 202 with { id, annotationGroupId, ... }.
        // Log the full body for diagnostics; an empty-body 202 is equally valid
        // per the orchestrator contract — IDs are resolved from the audit trail
        // API when absent inline. Mirrors HON-38505 / graphical-trade-service-
        // takeoff.spec.ts.
        let orchBody: Record<string, unknown> = {};
        try {
          orchBody = (await orchResp.json()) as Record<string, unknown>;
        } catch {
          // Empty or non-JSON 202 body — IDs not available inline.
        }
        console.log(
          `[graphical-trade-service-item-drilldown-takeoff] Orchestrator ` +
            `response: ${JSON.stringify(orchBody)}`
        );
        const rawId =
          orchBody?.id ?? orchBody?.lineItemId ?? orchBody?.estimateLineItemId;
        if (typeof rawId === "string" && rawId) createdLineItemId = rawId;
        const rawAnnotationGroupId = orchBody?.annotationGroupId;
        if (typeof rawAnnotationGroupId === "string" && rawAnnotationGroupId) {
          createdAnnotationGroupId = rawAnnotationGroupId;
        }

        // -----------------------------------------------------------------------
        // Step 7 — Audit trail — Two-Stage Polling.
        //
        // The component-line-items orchestrator is async (202): the audit-trail
        // row may not appear immediately after the HTTP response settles. The
        // Two-Stage pattern gives deterministic convergence (identical to
        // graphical-trade-service-takeoff.spec.ts and HON-38341):
        //
        //   Stage 1 — Poll until the grid gains at least one new row compared
        //             to the pre-commit baseline. Proves the saga landed WITHOUT
        //             assuming the shared estimate started empty.
        //
        //   Stage 2 — Scan rows backwards (newest-first: audit trail is
        //             oldest-first in the DOM, so index rowCount-1 is the most
        //             recently added row) for the row from THIS commit. Match
        //             criteria:
        //               • catalog = "Trade Service"
        //               • drawingId is set (not "" and not "No drawing") —
        //                 confirms the canvas annotation was linked
        //               • count = COUNT_PLACED (3)
        //               • length ≈ 0 — count-based items: backend sets
        //                 assemblyLength = 0; grid renders empty cell;
        //                 parseGridNumber("") normalises to 0.
        //
        // Scanning newest-to-oldest ensures orphaned rows from prior interrupted
        // runs do not match before the current run's row.
        // -----------------------------------------------------------------------
        const auditTrail = await estimatePage.openAuditTrailTab();

        // Stage 1: Row-count delta gate.
        await expect
          .poll(
            async () => auditTrail.itemDescriptionCells.count(),
            {
              timeout: 60_000,
              message:
                `[graphical-trade-service-item-drilldown-takeoff] Audit trail ` +
                `did not gain a new row within 60 s after canvas commit ` +
                `(baseline=${rowCountBefore}).`,
            }
          )
          .toBeGreaterThanOrEqual(rowCountBefore + 1);

        // Stage 2: Find the specific row for this commit.
        const normalize = AuditTrailGridPage.normalizeCellText;

        const findTargetRowIndex = async (): Promise<number> => {
          // Batch-read every required column — one `allInnerTexts()` round-trip
          // per column. Far cheaper than locating each cell individually inside
          // an `expect.poll` retry loop (same approach as HON-38341 /
          // findParentRowIndex).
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

          // `Math.min` guard: if any column renders fewer cells than the others
          // (e.g. `length` resolves late), rows beyond the shortest column are
          // skipped rather than producing an index-out-of-bounds read.
          const rowCount = Math.min(
            catalogs.length,
            drawingIds.length,
            counts.length,
            lengths.length
          );

          for (let i = rowCount - 1; i >= 0; i--) {
            const catalog = normalize(catalogs[i]);
            const drawingId = normalize(drawingIds[i]);
            const countNum = parseGridNumber(counts[i] ?? "") ?? 0;
            const lengthNum = parseGridNumber(lengths[i] ?? "") ?? 0;

            if (
              catalog === "Trade Service" &&
              drawingId !== "" &&
              drawingId !== "No drawing" &&
              Number.isFinite(countNum) &&
              countNum === COUNT_PLACED &&
              Number.isFinite(lengthNum) &&
              Math.abs(lengthNum) < 0.005
            ) {
              return i;
            }
          }
          return -1;
        };

        let targetRowIndex = -1;
        await expect
          .poll(
            async () => {
              targetRowIndex = await findTargetRowIndex();
              return targetRowIndex;
            },
            {
              timeout: 60_000,
              message:
                `[graphical-trade-service-item-drilldown-takeoff] Could not ` +
                `find audit trail row matching catalog="Trade Service", ` +
                `drawingId set, count=${COUNT_PLACED}, length≈0 within 60 s ` +
                `after canvas commit.`,
            }
          )
          .toBeGreaterThanOrEqual(0);

        // -----------------------------------------------------------------------
        // Step 8 — Resolve line item id for cleanup if the orchestrator body
        // carried no id inline.
        //
        // The API returns rows newest-first; scanning from index 0 picks the
        // most recently committed matching row. Mirrors graphical-trade-service-
        // takeoff.spec.ts and HON-38505.
        // -----------------------------------------------------------------------
        if (!createdLineItemId) {
          console.log(
            `[graphical-trade-service-item-drilldown-takeoff] Orchestrator ` +
              `returned no id — resolving from audit trail API...`
          );
          const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
          for (const item of auditItems as Record<string, unknown>[]) {
            const catalog =
              typeof item["catalog"] === "string"
                ? normalize(item["catalog"])
                : "";
            const drawingId =
              typeof item["drawingId"] === "string" ? item["drawingId"] : "";
            // The API may return the count under `quantity` (component items)
            // or `count`; check both.
            const resolvedCount =
              typeof item["count"] === "number"
                ? item["count"]
                : typeof item["quantity"] === "number"
                ? item["quantity"]
                : -1;
            if (
              catalog === "Trade Service" &&
              drawingId !== "" &&
              resolvedCount === COUNT_PLACED &&
              typeof item["id"] === "string" &&
              item["id"]
            ) {
              createdLineItemId = item["id"] as string;
              if (
                !createdAnnotationGroupId &&
                typeof item["annotationGroupId"] === "string" &&
                item["annotationGroupId"]
              ) {
                createdAnnotationGroupId = item["annotationGroupId"] as string;
              }
              console.log(
                `[graphical-trade-service-item-drilldown-takeoff] Resolved ` +
                  `id: "${createdLineItemId}" ` +
                  `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}")`
              );
              break;
            }
          }
        }

        // Assert the drawingId cell shows the shared drawing name (not
        // "No drawing"), confirming the canvas annotation was linked to the
        // line item.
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
            { timeout: 15_000 }
          )
          .toBe(true);
      }
    );
  }
);
