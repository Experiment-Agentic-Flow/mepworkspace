/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file GraphicalTakeoffFoundation.spec.ts
 *
 * Smoke test for the Graphical Takeoff foundation (HON-38503).
 *
 * Proves the per-worker COPY of the drawing-template estimate is
 * usable end-to-end:
 *
 *   1. `sharedDrawingTakeoffEstimate` fixture clones the template
 *      via `POST /estimateorchestrator/copy` with `copyDrawings: true,
 *      copyEstimateLineItems: false`.
 *   2. Open All Estimates → double-click the copy row → route resolves
 *      to `/graphical-takeoff`.
 *   3. The canvas is visible and a non-No-Scale scale is applied.
 *   4. **Count smoke**: select Count tool → click → right-click →
 *      Commit → assert the commit dispatched (menu closed).
 *   5. **Length smoke**: select Length tool → drag a line →
 *      right-click → Commit → assert the commit dispatched.
 *
 * Out of scope (per the planning spec):
 *   - No audit-trail row assertions. That belongs in the downstream
 *     scenario tickets (HON-38489 etc.) that own a specific
 *     count/length takeoff workflow.
 *   - No annotation cleanup. The fixture deletes the copy estimate
 *     at worker close; in-test annotations go with it.
 *   - No visual regression on the canvas. The scale calibration is
 *     deterministic but the rendered tile output isn't pixel-identical
 *     across runs (Trimble Conversion's PDF→PNG pipeline has minor
 *     non-determinism on edges).
 *
 * Failure modes this test is designed to surface
 * ----------------------------------------------
 * Any failure here means downstream graphical takeoff scenarios will
 * silently fail in the same way. Specifically:
 *   - Copy lost the drawing → fixture throws at setup (loud).
 *   - Copy lost the scale → DrawingsViewPage.expectScaleApplied throws.
 *   - Canvas DOM selector drifted → DrawingsViewPage.waitForReady throws.
 *   - Toolbar test-id changed → CanvasAnnotationActions.selectAnnotationTool throws.
 *   - Context menu DOM changed → CanvasContextMenuPage.openAt throws.
 *   - "Commit" menu item label changed → CanvasContextMenuPage.chooseCommit throws.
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

test.describe("HON-38503 — Graphical Takeoff foundation smoke", () => {
  // Per-worker copy + UI bootstrap + canvas hydration + two annotation
  // gestures. Worst-case budget:
  //   sharedDrawingTakeoffEstimate setup (copy + poll) : 90 s
  //   AllEstimatesPage navigation + grid hydration     : 45 s
  //   goToEstimate (resolver chain, 2 attempts × 90 s) : 180 s
  //   DrawingsViewPage.waitForReady                    : 60 s
  //   Two annotation flows (selectTool + draw + commit): 30 s
  //                                                      ─────
  //                                                      ≤ 405 s
  // 420 s = 7 min gives 15 s headroom.
  test.setTimeout(420_000);

  /**
   * Single test for the smoke — both Count and Length live in the
   * same test so they share the fixture's per-worker copy setup
   * cost. Splitting them would force the saga to run twice for no
   * additional coverage value.
   */
  test("count + length smoke against the per-worker drawing template copy", async ({
    page,
    sharedDrawingTakeoffEstimate,
  }) => {
    // 1. Open All Estimates, find the per-worker copy, double-click.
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
  });
});
