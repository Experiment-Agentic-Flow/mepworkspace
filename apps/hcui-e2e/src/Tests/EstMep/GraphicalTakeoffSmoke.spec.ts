/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file GraphicalTakeoffSmoke.spec.ts
 *
 * Smoke test for graphical takeoff — Count + Length annotation → Commit.
 *
 * Uses the `graphicalEstimate` worker-scoped fixture which:
 *   - Creates a fresh project + estimate + drawing + scale via API at suite start
 *   - Tears down (deletes) everything at suite end
 *
 * No per-test cleanup is needed since the estimate is disposable.
 */

import { test, expect } from "../../Fixtures/graphical-estimate.fixture";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";
import { DrawingsViewPage } from "../../Pages/drawings-view.page";
import {
  CanvasAnnotationActions,
  type IDrawingPoint,
} from "../../Pages/canvas-annotation-actions.page";
import { CanvasContextMenuPage } from "../../Pages/canvas-context-menu.page";

// Annotation coordinates in drawing-space pixels (canvas top-left origin).
const COUNT_POINT: IDrawingPoint = { drawingX: 200, drawingY: 200 };
const LENGTH_FROM: IDrawingPoint = { drawingX: 200, drawingY: 400 };
const LENGTH_TO: IDrawingPoint = { drawingX: 400, drawingY: 400 };
const LENGTH_MIDPOINT: IDrawingPoint = { drawingX: 300, drawingY: 400 };

test.describe("Graphical Takeoff Smoke — per-suite estimate", () => {
  // Budget: fixture setup (~55s) + navigation (~45s) + canvas ready (~60s) +
  // annotation gestures (~30s) = ~190s. Give 300s (5 min) headroom.
  test.setTimeout(300_000);

  test("count annotation → right-click → commit", async ({
    graphicalEstimate,
    page,
  }) => {
    // 1. Navigate to the estimate in the All Estimates grid.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(graphicalEstimate.estimateName);
    await allEstimatesPage.goToEstimate(graphicalEstimate.estimateName);

    // 2. Wait for the graphical takeoff view + canvas.
    const drawingsView = new DrawingsViewPage(page);
    await drawingsView.waitForReady();
    // NOTE: expectScaleApplied() skipped — dev conversion worker is
    // non-functional so the scale toolbar shows "No Scale Set" even
    // though the scale is applied at the API level. Annotations still work.

    // 3. Count: select tool → click point → right-click → commit.
    const annotation = new CanvasAnnotationActions(page, drawingsView);
    const contextMenu = new CanvasContextMenuPage(page, drawingsView);

    await annotation.selectAnnotationTool("Count");
    await annotation.drawPoint(COUNT_POINT);
    await contextMenu.openAt(COUNT_POINT);
    await contextMenu.chooseCommit();

    // Canvas should still be stable after commit.
    await expect(drawingsView.canvas).toBeVisible();
  });

  test("length annotation → right-click → commit", async ({
    graphicalEstimate,
    page,
  }) => {
    // 1. Navigate to the estimate.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(graphicalEstimate.estimateName);
    await allEstimatesPage.goToEstimate(graphicalEstimate.estimateName);

    // 2. Wait for the graphical takeoff view.
    const drawingsView = new DrawingsViewPage(page);
    await drawingsView.waitForReady();

    // 3. Length: select tool → draw line → right-click midpoint → commit.
    const annotation = new CanvasAnnotationActions(page, drawingsView);
    const contextMenu = new CanvasContextMenuPage(page, drawingsView);

    await annotation.selectAnnotationTool("Length");
    await annotation.drawLine(LENGTH_FROM, LENGTH_TO);
    await contextMenu.openAt(LENGTH_MIDPOINT);
    await contextMenu.chooseCommit();

    // Canvas should still be stable after commit.
    await expect(drawingsView.canvas).toBeVisible();
  });
});
