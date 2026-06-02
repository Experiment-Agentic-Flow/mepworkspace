/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file GraphicalTakeoffFoundation.spec.ts
 *
 * Smoke test for the Graphical Takeoff foundation (HON-38503).
 *
 * Proves the **shared, persistent drawing-bearing estimate** (provisioned
 * once per environment by `Drawing.seed.spec.ts`, referenced from env
 * config via `SharedDrawingTakeoffEstimateId` /
 * `SharedDrawingTakeoffProjectId`) is usable end-to-end:
 *
 *   1. `sharedDrawingTakeoffEstimate` fixture resolves the shared
 *      estimate from env config, verifies it is reachable and carries
 *      at least one converted, scaled drawing.
 *   2. Open All Estimates → double-click the shared estimate row →
 *      route resolves to `/graphical-takeoff`.
 *   3. The canvas is visible and a non-No-Scale scale is applied.
 *   4. **Count smoke**: select Count tool → click → right-click →
 *      Commit → assert the commit dispatched (menu closed).
 *   5. **Length smoke**: select Length tool → drag a line →
 *      right-click → Commit → assert the commit dispatched.
 *
 * Reuse model (mirrors `sharedTakeoffEstimate`)
 * --------------------------------------------
 * The shared estimate persists across runs. Every graphical takeoff
 * scenario reuses it. Each test is responsible for cleaning up the
 * line items + linked annotation groups it commits, so the next test
 * starts from a known baseline (drawing + scale present, audit trail
 * empty, canvas free of stale annotations).
 *
 * This smoke test installs a defensive `afterEach` cleanup that
 * captures every successful orchestrator-commit response fired during
 * the test (Count-line-item, Component-line-items, Assembly-line-item,
 * Link annotation) and deletes the resulting line items together with
 * their annotation groups via the same atomic saga the audit-trail
 * "Delete" button uses
 * (`POST /takeofforchestrators/takeofforchestrator/delete`, see
 * `libs/hcui/takeoff/estimate/feature/.../takeoff-audit-trail-grid.component.ts:690`).
 * Scenario tests added in follow-up tickets should adopt the same
 * pattern — copy the listener setup + the afterEach block verbatim.
 *
 * Out of scope (per the planning spec)
 * ------------------------------------
 *   - No audit-trail row assertions. Those belong in the downstream
 *     scenario tickets (HON-38489 etc.) that own a specific
 *     count/length takeoff workflow.
 *   - No visual regression on the canvas. The scale calibration is
 *     deterministic but the rendered tile output isn't pixel-identical
 *     across runs (Trimble Conversion's PDF→PNG pipeline has minor
 *     non-determinism on edges).
 *
 * Failure modes this test is designed to surface
 * ----------------------------------------------
 * Any failure here means downstream graphical takeoff scenarios will
 * silently fail in the same way. Specifically:
 *   - Shared estimate missing or lost the drawing → fixture throws at
 *     setup (loud).
 *   - Shared estimate's drawing lost its scale → fixture throws at
 *     setup, or DrawingsViewPage.expectScaleApplied throws.
 *   - Canvas DOM selector drifted → DrawingsViewPage.waitForReady throws.
 *   - Toolbar test-id changed → CanvasAnnotationActions.selectAnnotationTool throws.
 *   - Context menu DOM changed → CanvasContextMenuPage.openAt throws.
 *   - "Commit" menu item label changed → CanvasContextMenuPage.chooseCommit throws.
 *   - Cleanup saga payload contract changed → afterEach logs a warning
 *     and the next test's "scale applied" precondition fails.
 *
 * Each of those points downstream tests at the right product surface
 * to fix.
 */

import { test, expect } from "../../Fixtures/index";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";
import { DrawingsViewPage } from "../../Pages/drawings-view.page";
import {
  CanvasAnnotationActions,
  type IDrawingPoint,
} from "../../Pages/canvas-annotation-actions.page";
import { CanvasContextMenuPage } from "../../Pages/canvas-context-menu.page";
import type { IEstimateLineItem } from "../../Core/Configuration/types";

/**
 * Static annotation coordinates in **drawing-space pixels** (top-left
 * origin). Chosen so:
 *   - Both points are well inside the canvas at the default zoom
 *     (typical canvas is at least 800 × 600 at default fit).
 *   - The Length line has non-zero pixel length (200 px) so the
 *     gesture renders a real annotation rather than a degenerate dot.
 *   - The Count point and Length midpoint are far enough apart
 *     (~150 px diagonally) that the second test's right-click can't
 *     accidentally land on the first test's annotation.
 *
 * Real-world values these correspond to under the seed's 1 in = 10 ft
 * scale: a 200 px line ≈ 2000 ft of run. Tests that assert on the
 * computed length will use those numbers in downstream tickets.
 */
const COUNT_ANNOTATION_POINT: IDrawingPoint = { drawingX: 200, drawingY: 200 };
const LENGTH_ANNOTATION_FROM: IDrawingPoint = { drawingX: 200, drawingY: 400 };
const LENGTH_ANNOTATION_TO: IDrawingPoint = { drawingX: 400, drawingY: 400 };
const LENGTH_ANNOTATION_MIDPOINT: IDrawingPoint = {
  drawingX: 300,
  drawingY: 400,
};

/**
 * Orchestrator endpoints that create new line items (with or without
 * linked annotations). Captured opportunistically by the `afterEach`
 * listener so each test cleans up after itself regardless of which
 * commit path the canvas drives.
 *
 * Sources:
 *   - `/takeofforchestrator/assembly-line-item` — graphical commit of
 *     an Assembly takeoff.
 *   - `/takeofforchestrator/component-line-items` — graphical commit
 *     of catalog / trade-service / custom-library items.
 *   - `/takeofforchestrator/link` — links an existing annotation to a
 *     line item; the response also carries the new linkage we may
 *     need to undo.
 *
 * See `libs/hcui/takeoff/orchestrator/data-access/src/lib/services/takeoff-orchestrator.service.ts`
 * for the canonical URLs.
 */
const ORCHESTRATOR_CREATE_PATHS = [
  "/takeofforchestrator/assembly-line-item",
  "/takeofforchestrator/component-line-items",
  "/takeofforchestrator/link",
] as const;

/**
 * Walk an arbitrary line-item response payload and stash every
 * `(id, annotationGroupId)` pair we can find — including nested
 * children of assembly parents. The orchestrator responses are
 * loosely-typed (`<any>` on the product side at
 * `takeoff-orchestrator.service.ts`), so we treat the body as a
 * tree of partial `IEstimateLineItem`s and accumulate.
 *
 * Falsy / missing values are silently skipped — the saga response
 * shape varies between Count, Length, Assembly, and Link paths.
 */
function collectIdsFromCommitPayload(
  payload: unknown,
  lineItemIds: Set<string>,
  annotationGroupIds: Set<string>
): void {
  if (!payload || typeof payload !== "object") return;
  const node = payload as Record<string, unknown>;

  if (typeof node["id"] === "string" && node["id"].length > 0) {
    lineItemIds.add(node["id"]);
  } else if (
    typeof node["estimateLineItemId"] === "string" &&
    node["estimateLineItemId"].length > 0
  ) {
    lineItemIds.add(node["estimateLineItemId"]);
  }

  if (
    typeof node["annotationGroupId"] === "string" &&
    node["annotationGroupId"].length > 0
  ) {
    annotationGroupIds.add(node["annotationGroupId"]);
  } else if (
    typeof node["measurementId"] === "string" &&
    node["measurementId"].length > 0
  ) {
    annotationGroupIds.add(node["measurementId"]);
  }

  const children = node["children"];
  if (Array.isArray(children)) {
    for (const child of children) {
      collectIdsFromCommitPayload(child, lineItemIds, annotationGroupIds);
    }
  }
  const componentViews = node["componentViews"];
  if (Array.isArray(componentViews)) {
    for (const child of componentViews) {
      collectIdsFromCommitPayload(child, lineItemIds, annotationGroupIds);
    }
  }
}

test.describe("HON-38503 — Graphical Takeoff foundation smoke", () => {
  // Shared-estimate setup (envConfig read + reachability check) + UI
  // bootstrap + canvas hydration + two annotation gestures + cleanup
  // saga. Worst-case budget:
  //   sharedDrawingTakeoffEstimate setup (verify only)  :  10 s
  //   AllEstimatesPage navigation + grid hydration      :  45 s
  //   goToEstimate (resolver chain, 2 attempts × 90 s)  : 180 s
  //   DrawingsViewPage.waitForReady                     :  60 s
  //   Two annotation flows (selectTool + draw + commit) :  30 s
  //   afterEach cleanup (deleteLineItems saga, ≤ 2 ids) :  10 s
  //                                                       ─────
  //                                                       ≤ 335 s
  // 360 s = 6 min gives 25 s headroom.
  test.setTimeout(360_000);

  /**
   * Single test for the smoke — both Count and Length live in the
   * same test so they share the fixture's per-worker setup cost.
   * Splitting them would force the resolver chain to re-fire for no
   * additional coverage value.
   */
  test("count + length smoke against the shared drawing-bearing estimate", async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    // Opportunistic listener for any orchestrator commit responses
    // fired during the test. Installed BEFORE any UI gesture so we
    // catch every commit regardless of when the canvas dispatches
    // it. The handler is registered on `page` (long-lived across
    // tests in this worker — see the `loggedInPage` JSDoc) so we
    // must remove it in afterEach to avoid bleed.
    const capturedLineItemIds = new Set<string>();
    const capturedAnnotationGroupIds = new Set<string>();
    const onCommitResponse = async (resp: import("@playwright/test").Response) => {
      if (!resp.ok()) return;
      const url = resp.url();
      const matches = ORCHESTRATOR_CREATE_PATHS.some((p) => url.includes(p));
      if (!matches) return;
      try {
        const body = (await resp.json()) as Partial<IEstimateLineItem> | unknown;
        collectIdsFromCommitPayload(
          body,
          capturedLineItemIds,
          capturedAnnotationGroupIds
        );
      } catch {
        // Some saga responses are empty / 202 — we'll fall back to
        // an audit-trail-driven cleanup path in a future ticket if
        // that turns out to matter. For the smoke test, silent skip
        // is fine.
      }
    };
    page.on("response", onCommitResponse);

    try {
      // 1. Open All Estimates, find the shared estimate row, double-click.
      const allEstimatesPage = new AllEstimatesPage(page);
      await allEstimatesPage.goto();
      await allEstimatesPage.waitForEstimateRow(
        sharedDrawingTakeoffEstimate.estimateName
      );
      await allEstimatesPage.goToEstimate(
        sharedDrawingTakeoffEstimate.estimateName
      );

      // 2. Land on the graphical takeoff view and verify scale.
      const drawingsView = new DrawingsViewPage(page);
      await drawingsView.waitForReady();
      await drawingsView.expectScaleApplied();

      // 3. Construct annotation + context-menu POMs (they need the
      //    `DrawingsViewPage` reference for canvas-pixel translation).
      const annotation = new CanvasAnnotationActions(page, drawingsView);
      const contextMenu = new CanvasContextMenuPage(page, drawingsView);

      // 4. Count smoke: select tool, click, right-click, commit.
      await annotation.selectAnnotationTool("Count");
      await annotation.drawPoint(COUNT_ANNOTATION_POINT);
      await contextMenu.openAt(COUNT_ANNOTATION_POINT);
      await contextMenu.chooseCommit();

      // 5. Length smoke: select tool, draw line, right-click on the
      //    line's midpoint (clicking either endpoint would be fine,
      //    but the midpoint is least likely to overlap a future
      //    handle-style endpoint indicator the product may render).
      await annotation.selectAnnotationTool("Length");
      await annotation.drawLine(LENGTH_ANNOTATION_FROM, LENGTH_ANNOTATION_TO);
      await contextMenu.openAt(LENGTH_ANNOTATION_MIDPOINT);
      await contextMenu.chooseCommit();

      // 6. Closing assertion: the canvas is still visible and the
      //    scale is still applied. If the commit ever crashed the
      //    canvas (e.g. an unhandled error from the takeoff saga),
      //    these would fail and point us at the right area.
      await expect(drawingsView.canvas).toBeVisible();
      await drawingsView.expectScaleApplied();
    } finally {
      // Remove the listener before cleanup so any saga response
      // produced BY the cleanup itself (e.g. the orchestrator's
      // delete-success notification) doesn't loop back into the
      // capture sets.
      page.off("response", onCommitResponse);

      // Defensive cleanup: delete whatever line items + annotation
      // groups the test caused to be created. The shared estimate
      // must look identical to the next test as it did to this one.
      //
      // Mirrors the audit-trail Delete button's payload exactly —
      // `Estimates.deleteLineItems` POSTs to
      // `/takeofforchestrators/takeofforchestrator/delete` with
      // both lists, and the saga atomically wipes line items AND
      // the linked annotations (the canvas's `softDeleteTakeoff`
      // event then keeps any open client's render in sync).
      if (capturedLineItemIds.size > 0) {
        try {
          await estimatesApi.deleteLineItems(
            sharedDrawingTakeoffEstimate.estimateId,
            Array.from(capturedLineItemIds),
            Array.from(capturedAnnotationGroupIds)
          );
          console.log(
            `[GraphicalTakeoffFoundation] afterEach cleanup: deleted ` +
              `${capturedLineItemIds.size} line item(s) and ` +
              `${capturedAnnotationGroupIds.size} annotation group(s) ` +
              `on estimate ${sharedDrawingTakeoffEstimate.estimateId}.`
          );
        } catch (e) {
          console.warn(
            `[GraphicalTakeoffFoundation] afterEach cleanup failed: ` +
              `${e instanceof Error ? e.message : String(e)}. The shared ` +
              `estimate may carry stale line items into the next test. ` +
              `Inspect via the All Estimates audit trail and clean up by ` +
              `hand if needed.`
          );
        }
      } else {
        // Not necessarily a bug — the right-click "Commit" menu item
        // may funnel into a content-item picker that the smoke test
        // doesn't drive. Future scenario tests with a real content
        // selection will exercise the orchestrator-create path.
        console.log(
          `[GraphicalTakeoffFoundation] afterEach cleanup: no orchestrator ` +
            `commit responses captured during the test, nothing to delete. ` +
            `If this is unexpected, verify ORCHESTRATOR_CREATE_PATHS still ` +
            `matches the product code (takeoff-orchestrator.service.ts).`
        );
      }
    }
  });
});
