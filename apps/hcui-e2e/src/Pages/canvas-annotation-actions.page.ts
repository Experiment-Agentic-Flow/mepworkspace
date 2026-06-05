/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { BasePage } from "./base.page";
import type { DrawingsViewPage } from "./drawings-view.page";

/**
 * Annotation tool identifier strings the POM accepts. These map 1:1
 * to the product-side `AnnotationGroupType` enum values surfaced on
 * the canvas toolbar:
 *
 *   - "Count"  → `manualCountTakeoff` (`data-test-id="canvasToolManualCount"`)
 *   - "Length" → `lengthTakeoff`      (`data-test-id="canvasLengthTakeoff"`)
 *   - "Area"   → `areaTakeoff`        (`data-test-id="canvasToolArea"`)
 *
 * Test-id names captured from
 * `libs/shared/estimating/graphical-takeoff/feature/src/lib/components/`
 * `main-graphical-takeoff-toolbar/main-graphical-takeoff-toolbar.component.spec.ts:120-122`.
 */
export type AnnotationToolName = "Count" | "Length" | "Area";

/**
 * Point in **drawing-space** coordinates — pixels measured from the
 * canvas's top-left corner. The `DrawingsViewPage.toCanvasPixel`
 * helper translates these to absolute viewport pixels Playwright's
 * mouse API expects.
 */
export interface IDrawingPoint {
  readonly drawingX: number;
  readonly drawingY: number;
}

/**
 * Page-object for drawing annotations on the graphical takeoff canvas.
 *
 * Hosts the three primitives the foundation smoke test exercises and
 * every downstream graphical takeoff scenario will reuse:
 *
 *   - `selectAnnotationTool` — clicks the toolbar button so the
 *     canvas listens for the right gesture.
 *   - `drawPoint` — single click for Count.
 *   - `drawLine` — two clicks for Length.
 *   - `drawRectangle` — five-step rectangle gesture for Area (Phase 1
 *     for the smoke test; downstream tickets may need a polygon
 *     variant — that's a separate POM extension).
 *
 * Why these are separate methods (not a single `draw(shape, points)`):
 * the underlying mouse gestures are non-trivially different (Count
 * is single-click, Length is two clicks with a hover between, Area
 * is a rectangle-drag), and each carries different post-gesture
 * waits. Folding them into one method would force callers to know
 * shape-specific quirks.
 *
 * Coordinate frame: ALL coordinate-bearing parameters are in
 * **drawing-space** (canvas-local pixels from top-left). Translation
 * to absolute viewport coordinates is handled internally. Tests
 * pass coordinates as static constants; the scale calibration
 * (applied in `Drawing.seed.spec.ts`) maps those pixels to real-world
 * units, but the click coordinates themselves are pixel-space.
 */
export class CanvasAnnotationActions extends BasePage {
  /**
   * Length-takeoff button on the canvas toolbar. Selector grounded
   * against product code (`canvasToolLength` in the toolbar config).
   */
  readonly lengthToolButton: Locator;

  /** Manual-count takeoff button. */
  readonly countToolButton: Locator;

  /** Area takeoff button (visible only when the `areaTool` flag is on). */
  readonly areaToolButton: Locator;

  private readonly drawingsView: DrawingsViewPage;

  constructor(page: Page, drawingsView: DrawingsViewPage) {
    super(page);
    this.drawingsView = drawingsView;
    this.lengthToolButton = page.locator('[data-test-id="canvasLengthTakeoff"]');
    this.countToolButton = page.locator(
      '[data-test-id="canvasToolManualCount"]'
    );
    this.areaToolButton = page.locator('[data-test-id="canvasToolArea"]');
  }

  /**
   * Direct navigation is unsupported — this POM operates on the
   * already-open graphical takeoff view.
   */
  async goto(): Promise<void> {
    throw new Error(
      "CanvasAnnotationActions has no goto(); open the graphical " +
        "takeoff view via DrawingsViewPage.waitForReady() first."
    );
  }

  /**
   * Click the toolbar button that activates the named annotation
   * tool. Asserts the button became visible (the product hides
   * area-takeoff behind a feature flag, so callers that pick
   * `"Area"` in a flag-off env get a clear error).
   *
   * Doesn't assert "tool is active" because the product's active-tool
   * indicator is a CSS class on the button (`.active`) whose exact
   * name has changed between releases — over-asserting on that would
   * make this POM brittle across versions. Downstream tests confirm
   * activation indirectly: a wrong-tool click on the canvas produces
   * no annotation, which the right-click-commit step then fails on.
   */
  async selectAnnotationTool(tool: AnnotationToolName): Promise<void> {
    let button: Locator;
    switch (tool) {
      case "Count":
        button = this.countToolButton;
        break;
      case "Length":
        button = this.lengthToolButton;
        break;
      case "Area":
        button = this.areaToolButton;
        break;
    }
    await expect(
      button,
      `[CanvasAnnotationActions] Toolbar button for tool "${tool}" not visible. ` +
        `For Area: verify the areaTool feature flag is enabled in the active env. ` +
        `For Count/Length: the toolbar may not have hydrated yet — call ` +
        `DrawingsViewPage.waitForReady() before selecting a tool.`
    ).toBeVisible({ timeout: 15_000 });
    await button.click();
  }

  /**
   * Place a single Count annotation at the given drawing-space point.
   *
   * Sequence: hover (to nudge the canvas's pointer-tracking state out
   * of any "no-tool" mode) → click. The product's count gesture is
   * literally `mousedown` + `mouseup` at the same pixel, which the
   * synthetic `click` produces.
   *
   * Must be called AFTER `selectAnnotationTool("Count")` — see that
   * method's doc for why this POM doesn't assert tool activation.
   */
  async drawPoint(point: IDrawingPoint): Promise<void> {
    const { x, y } = await this.drawingsView.toCanvasPixel(
      point.drawingX,
      point.drawingY
    );
    await this.page.mouse.move(x, y);
    await this.page.mouse.click(x, y);
  }

  /**
   * Draw a Length annotation from `from` to `to` (two-point line).
   *
   * Sequence: hover at `from` → click `from` → move to `to` → click
   * `to`. The intermediate `mouse.move` matters because the product's
   * length gesture renders a rubber-band line that follows the
   * cursor between the two clicks; tests that observe that line
   * (visual regression, hover-tooltip assertions) need it to actually
   * be drawn during the gesture, not appear post-hoc.
   *
   * For the HON-38503 smoke test the rubber-band is invisible, but
   * keeping the move in place future-proofs the helper.
   */
  async drawLine(from: IDrawingPoint, to: IDrawingPoint): Promise<void> {
    const start = await this.drawingsView.toCanvasPixel(
      from.drawingX,
      from.drawingY
    );
    const end = await this.drawingsView.toCanvasPixel(
      to.drawingX,
      to.drawingY
    );
    await this.page.mouse.move(start.x, start.y);
    await this.page.mouse.click(start.x, start.y);
    // Steps > 1 so the rubber-band has multiple positions to interpolate
    // through, mirroring a user's natural mouse motion. 10 steps is the
    // Playwright default for `mouse.move` with `steps` provided.
    await this.page.mouse.move(end.x, end.y, { steps: 10 });
    await this.page.mouse.click(end.x, end.y);
  }

  /**
   * Draw an Area (rectangle) annotation between `topLeft` and
   * `bottomRight`. Implemented as a four-corner click sequence
   * because the product's area gesture closes the polygon on the
   * fourth click — a click-drag-release would produce a "freehand"
   * tool gesture instead.
   *
   * NOTE: the smoke test for HON-38503 does NOT use area annotations
   * (only Count + Length). This method exists for downstream tickets
   * that need it. If the gesture turns out to be different (e.g. a
   * single drag), refactor here; the smoke test will not catch a
   * regression in this method.
   */
  async drawRectangle(
    topLeft: IDrawingPoint,
    bottomRight: IDrawingPoint
  ): Promise<void> {
    const tl = await this.drawingsView.toCanvasPixel(
      topLeft.drawingX,
      topLeft.drawingY
    );
    const tr = await this.drawingsView.toCanvasPixel(
      bottomRight.drawingX,
      topLeft.drawingY
    );
    const br = await this.drawingsView.toCanvasPixel(
      bottomRight.drawingX,
      bottomRight.drawingY
    );
    const bl = await this.drawingsView.toCanvasPixel(
      topLeft.drawingX,
      bottomRight.drawingY
    );
    await this.page.mouse.click(tl.x, tl.y);
    await this.page.mouse.click(tr.x, tr.y);
    await this.page.mouse.click(br.x, br.y);
    await this.page.mouse.click(bl.x, bl.y);
    // Double-click on the last corner to close, mirroring the
    // product's polygon-close gesture. If a downstream test reveals
    // the area tool uses a different close action (e.g. press Enter,
    // single-click on start), update here.
    await this.page.mouse.dblclick(bl.x, bl.y);
  }
}
