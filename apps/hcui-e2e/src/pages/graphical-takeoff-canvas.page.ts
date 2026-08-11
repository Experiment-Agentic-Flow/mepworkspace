/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page, type Response as PlaywrightResponse } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Named coordinates for `placeCountAnnotations()`'s click layout, extracted
 * from the previously inline magic numbers so the annotation geometry has
 * a single, documented source of truth.
 */
const CANVAS_ANNOTATION_CONFIG = {
  /** px left of center to start the first annotation in a row. */
  xOffsetFromCenter: 50,
  /** px between annotations in the same row. */
  xStep: 50,
  /** px below center for the first call's row. */
  yOffsetFromCenter: 0,
  /** px between rows across successive calls (keeps re-takeoff clicks clear of prior seed annotations). */
  yRowSpacing: 60,
} as const;

/**
 * Named coordinates for `placeLengthAnnotation()`'s two-click layout.
 * Two clicks separated horizontally across the canvas centre produce one
 * calibrated length segment — verified against the C# Selenium automation
 * (`CanvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick`) which issues
 * a discrete `.Click()` per vertex rather than a ClickAndHold/Release drag.
 */
const CANVAS_LENGTH_ANNOTATION_CONFIG = {
  /** px left of centre for the first click (start vertex). */
  xStartOffsetFromCenter: -80,
  /** px right of centre for the second click (end vertex, ~160 px segment). */
  xEndOffsetFromCenter: 80,
  /** px below centre — same row as count annotations at call 0. */
  yOffsetFromCenter: 0,
  /** px between rows across successive calls. */
  yRowSpacing: 60,
} as const;

/**
 * Page Object for the Fabric.js graphical-takeoff canvas surface.
 *
 * Centralises the repeated canvas interaction pattern shared by:
 *   - graphical-assembly-takeoff.spec.ts
 *   - graphical-estimate-item-takeoff.spec.ts
 *   - graphical-trade-service-takeoff.spec.ts
 *
 * Usage (all specs):
 *   const canvas = new GraphicalTakeoffCanvasPage(page);
 *   await canvas.waitForReady();
 *   // Trade Service / library path only — see waitForCountTool() JSDoc:
 *   await canvas.waitForCountTool();
 *   await canvas.placeCountAnnotations(2);
 *   // Register waitForResponse BEFORE commitViaContextMenu:
 *   const resp = page.waitForResponse(...);
 *   await canvas.commitViaContextMenu();
 */
export class GraphicalTakeoffCanvasPage extends BasePage {
  // Tracks the last annotation click position so commitViaContextMenu()
  // always right-clicks where the final annotation landed, regardless of
  // how many annotations were placed.
  private _lastAnnotationPos: { x: number; y: number } | undefined;

  // Counts how many times placeCountAnnotations() has been called on this
  // instance. Each call gets its own y-row so re-takeoff annotations never
  // land on seed annotation circles from a previous call.
  private _callCount = 0;

  // Counts how many times placeLengthAnnotation() has been called on this
  // instance — same row-separation strategy as _callCount.
  private _lengthCallCount = 0;

  // BasePage requires goto() — the canvas has no standalone URL.
  async goto(): Promise<void> {
    throw new Error(
      'GraphicalTakeoffCanvasPage does not support direct navigation. ' +
        'Navigate to the estimate via AllEstimatesPage and the drawings resolver will route to the canvas.'
    );
  }

  /**
   * Waits for #canvasContainer to be visible and for the toolbar to shed
   * its `.toolbar-disabled` class (drawing background finished loading).
   *
   * Call this after navigating to the graphical-takeoff surface and before
   * any annotation or tool-state checks.
   */
  async waitForReady(): Promise<void> {
    await this.page.locator('#canvasContainer').waitFor({ state: 'visible', timeout: 30_000 });
    await this.page
      .locator('.canvas-toolbar-controls:not(.toolbar-disabled)')
      .waitFor({ state: 'visible', timeout: 60_000 });
  }

  /**
   * Clicks "Draw new" (if the annotation-mode prompt is showing) to leave
   * "select existing" mode and enter a fresh draw run.
   *
   * ### When the "Draw new / Select existing" prompt appears
   *
   * On re-takeoff flows (Estimate Assemblies path), the canvas component
   * `<mep-takeoff-in-progress>` renders a `#toggle-draw-new-annotation`
   * div when it detects existing annotations for the assembly. Clicking
   * "Draw new" (the first `<button>` inside that div) calls
   * `setIsLinkToEstimatingStep(false)`, which:
   *   1. Cancels the current annotation run (`cancelRun(true)`).
   *   2. Restarts the takeoff in draw-new mode (`startTakeoff(...)`).
   *   3. Triggers the NgRx effect chain →
   *      `queueMicrotask(() => setCanvasTool(manualCountTakeoff))` →
   *      `button.selected`.
   *
   * ### Why the prompt is absent for first-time annotation flows
   *
   * For seed / library / trade-service callers `#toggle-draw-new-annotation`
   * either does not appear (no existing annotations) or "Draw new" is
   * already disabled (auto-entered draw mode). The 5 s wait-and-catch
   * is therefore a no-op for those callers.
   *
   * ### CSS selector — why `.selected` and `data-product-id` are on
   * the same `<button>` node
   *
   * `mep-icon-button` binds `[class.selected]="selected()"` and
   * `[attr.data-product-id]="dataProductId()"` in its **inline template**
   * on the rendered `<button>` element — NOT as host bindings (the
   * component's `host` property only carries CSS custom-property styles).
   * Both attributes therefore live on the same `<button>` node and the
   * compound selector `button[data-product-id="..."].selected` is correct.
   * (Verified in
   * `libs/shared/estimating/user-interface/icon-button/src/
   * icon-button.component.ts`.)
   */
  private async dismissDrawNewPromptIfPresent(): Promise<void> {
    const drawNewBtn = this.page.locator('#toggle-draw-new-annotation button').first();
    try {
      await drawNewBtn.waitFor({ state: 'visible', timeout: 5_000 });
      // Guard: only click when enabled — disabled means draw-new is already
      // the active mode (first-time annotation flows auto-enter draw mode,
      // leaving "Draw new" disabled and "Select existing" enabled).
      if (await drawNewBtn.isEnabled()) {
        await drawNewBtn.click();
      }
    } catch {
      // #toggle-draw-new-annotation not present — canvas auto-entered draw mode.
    }
  }

  /** Dismisses the "Draw new" prompt if present, then waits for the count tool button to become active. */
  async waitForCountTool(): Promise<void> {
    await this.dismissDrawNewPromptIfPresent();
    await this.page
      .locator('button[data-product-id="manualCountTakeoffToolbarButton"].selected')
      .waitFor({ state: 'attached', timeout: 30_000 });
  }

  /**
   * Waits for the length draw-tool button to become active (`.selected`).
   *
   * Mirrors `waitForCountTool()` for length-based assembly takeoff flows.
   * `dataProductId` for the length tool is `lengthTakeoffToolbarButton`
   * (confirmed in `toolbar-buttons.config.ts` — `AnnotationGroupType.lengthTakeoff`).
   *
   * For assembly specs `clickTakeoff()` calls `AssemblyTakeoffPanelPage
   * .expectVisible()` which blocks until the panel spinner settles; by that
   * point the NgRx effect chain has already propagated
   * `setCanvasTool(lengthTakeoff)` so this wait typically resolves instantly.
   */
  async waitForLengthTool(): Promise<void> {
    await this.dismissDrawNewPromptIfPresent();
    await this.page
      .locator('button[data-product-id="lengthTakeoffToolbarButton"].selected')
      .waitFor({ state: 'attached', timeout: 30_000 });
  }

  /**
   * Places `count` left-click annotations on the canvas.
   *
   * Uses `page.mouse` directly
   * overlay that blocks `element.click()`. Each annotation is placed at a
   * unique coordinate (`width/2 - xOffsetFromCenter + i*xStep` px from the
   * upper-canvas center — see `CANVAS_ANNOTATION_CONFIG`) so that a
   * second click never lands on an existing annotation circle and is never
   * interpreted by Fabric.js as a selection/deselection rather than a new
   * annotation.
   *
   * ### Why `canvas.upper-canvas` instead of `#canvasContainer`
   *
   * `#canvasContainer` wraps BOTH the canvas toolbar AND the Fabric.js
   * drawing surface. Using its bounding-box with a fixed y-offset of +100
   * worked on dev (toolbar ~80 px) but fails on stage where the toolbar is
   * slightly taller or a drawing-load indicator adds height, causing every
   * click to land inside the toolbar instead of the drawing area. Fabric
   * never receives the events and no annotation circles are created.
   *
   * `canvas.upper-canvas` is the Fabric.js transparent pointer-events layer.
   * Its bounding-box starts at the TOP of the drawable area (i.e. immediately
   * below the toolbar) regardless of the toolbar height. Using it as the
   * coordinate origin guarantees clicks land on the drawing surface in all
   * environments.
   *
   * Also records the last click position so that `commitViaContextMenu()` can
   * right-click at the exact same coordinate, matching the current canvas
   * context-menu trigger semantics regardless of how many annotations were
   * placed.
   *
   * Each left-click produces one annotation → one unit of count.
   */
  async placeCountAnnotations(count: number): Promise<void> {
    // The upper-canvas is Fabric.js's transparent pointer-events layer.
    // Its bounding-box starts exactly at the top of the drawable area —
    // below the toolbar — making it environment-agnostic (toolbar height
    // varies between dev and stage builds).
    // Stage can retain multiple Fabric.js canvas stacks in the DOM while
    // transitioning views; `#canvasContainer canvas.upper-canvas` then matches
    // several nodes and triggers Playwright strict-mode errors.
    //
    // `#foreground-canvas-container` hosts the currently interactive drawing
    // surface. Anchoring to it yields a single upper-canvas target.
    const upperCanvas = this.page.locator('#foreground-canvas-container canvas.upper-canvas').first();
    await upperCanvas.waitFor({ state: 'attached', timeout: 15_000 });

    const bbox = await upperCanvas.boundingBox();
    if (!bbox) {
      throw new Error('[GraphicalTakeoffCanvasPage] canvas.upper-canvas bounding box not found');
    }

    // Annotations are placed in the CENTER of the upper-canvas so they land
    // in the drawable drawing area regardless of which side panels (Favorites
    // tab on the left, Library Takeoff Panel on the right) are open.
    // Starting at width/2 - CANVAS_ANNOTATION_CONFIG.xOffsetFromCenter and
    // stepping xStep px rightward keeps each annotation close to the center
    // and well clear of either side panel. Each call occupies its own
    // horizontal row (yRowSpacing px apart) so re-takeoff clicks never
    // coincide with seed annotation circles from a prior call.
    const xStart = bbox.x + Math.floor(bbox.width / 2) - CANVAS_ANNOTATION_CONFIG.xOffsetFromCenter;
    const yStart =
      bbox.y +
      Math.floor(bbox.height / 2) +
      CANVAS_ANNOTATION_CONFIG.yOffsetFromCenter +
      this._callCount * CANVAS_ANNOTATION_CONFIG.yRowSpacing;
    const offsets = Array.from({ length: count }, (_, i) => ({
      x: xStart + i * CANVAS_ANNOTATION_CONFIG.xStep,
      y: yStart,
    }));

    for (const { x, y } of offsets) {
      await this.page.mouse.click(x, y);
      this._lastAnnotationPos = { x, y };
    }
    this._callCount++;
  }

  /**
   * Draws a single-segment length annotation (polyline) on the canvas.
   *
   * Clicks a start point then an end point on the upper-canvas surface to
   * create a horizontal line segment. The pixel distance is converted to
   * real-world units by the drawing's calibrated scale. Call
   * {@link commitViaContextMenu} after this method — the right-click both
   * finalises the in-progress polyline and opens the DX context menu that
   * exposes the Commit action.
   *
   * Records the end point as {@link _lastAnnotationPos} so
   * {@link commitViaContextMenu} right-clicks at the correct location.
   */
  async placeLengthAnnotation(): Promise<void> {
    const upperCanvas = this.page.locator('#foreground-canvas-container canvas.upper-canvas');
    await upperCanvas.waitFor({ state: 'attached', timeout: 15_000 });

    const bbox = await upperCanvas.boundingBox();
    if (!bbox) {
      throw new Error('[GraphicalTakeoffCanvasPage] canvas.upper-canvas bounding box not found');
    }

    const cx = bbox.x + Math.floor(bbox.width / 2);
    const cy =
      bbox.y +
      Math.floor(bbox.height / 2) +
      CANVAS_LENGTH_ANNOTATION_CONFIG.yOffsetFromCenter +
      this._callCount * CANVAS_LENGTH_ANNOTATION_CONFIG.yRowSpacing;

    const startX = cx + CANVAS_LENGTH_ANNOTATION_CONFIG.xStartOffsetFromCenter;
    const endX = cx + CANVAS_LENGTH_ANNOTATION_CONFIG.xEndOffsetFromCenter;

    await this.page.mouse.click(startX, cy);
    await this.page.mouse.click(endX, cy);
    this._lastAnnotationPos = { x: endX, y: cy };
    this._callCount++;
  }

  /**
   * Opens the canvas context menu via right-click and clicks the Commit item.
   *
   * IMPORTANT: call `page.waitForResponse(...)` BEFORE calling this method so
   * the response listener is registered before the POST is triggered
   * ( race-prevention pattern).
   *
   * Uses native mouse events throughout — DevExtreme context menus require the
   * full pointerdown / mousedown / mouseup sequence that `element.click()` does
   * not produce through the Fabric.js upper-canvas overlay.
   */
  async commitViaContextMenu(): Promise<void> {
    if (!this._lastAnnotationPos) {
      throw new Error(
        '[GraphicalTakeoffCanvasPage] commitViaContextMenu() called before placeCountAnnotations() or placeLengthAnnotation()'
      );
    }

    // Right-click at the exact position of the last annotation so the
    // context menu is triggered in the correct canvas state.
    await this.page.mouse.click(this._lastAnnotationPos.x, this._lastAnnotationPos.y, { button: 'right' });

    const commitMenuItem = this.page.locator('#commitRunMenuItem');
    await commitMenuItem.waitFor({ state: 'visible', timeout: 10_000 });

    const commitBbox = await commitMenuItem.boundingBox();
    if (!commitBbox) {
      throw new Error('[GraphicalTakeoffCanvasPage] #commitRunMenuItem has no bounding box');
    }

    await this.page.mouse.click(commitBbox.x + commitBbox.width / 2, commitBbox.y + commitBbox.height / 2);
  }

  /**
   * Places count-circle annotations on the canvas and commits them via the
   * context menu, returning a Promise for the matching orchestrator response.
   *
   * Encapsulates the common pattern of:
   *   1. `placeCountAnnotations(count)`
   *   2. `page.waitForResponse(...)` ( race-prevention registered BEFORE commit)
   *   3. `commitViaContextMenu()`
   *   4. Await and return the response
   *
   * This method handles the full lifecycle of a canvas-based takeoff,
   * eliminating boilerplate in tests that need to validate an orchestrator
   * response.
   *
   * Usage:
   *   const resp = await canvas.placeCountAnnotationsAndCommit(5);
   *   if (resp.status() !== 202) throw new Error(...);
   *   const body = await resp.json();
   *
   * For non-assembly takeoff flows, pass the matching endpoint pattern, e.g.:
   *   await canvas.placeCountAnnotationsAndCommit(
   *     2,
   *     /\/takeofforchestrators\/takeofforchestrator\/estimate-item-line-item/
   *   );
   *
   * @invariant The response listener MUST be registered before
   * `commitViaContextMenu()` is called ( race-prevention).
   *
   * @param count Number of count-circle annotations to place
   * @param orchestratorUrlPattern Endpoint matcher used by waitForResponse
   * @param timeoutMs Listener timeout for the matching response
   * @returns Promise<PlaywrightResponse> The matched response
   */
  async placeCountAnnotationsAndCommit(
    count: number,
    orchestratorUrlPattern: RegExp = /\/takeofforchestrators\/takeofforchestrator\/assembly-line-item/,
    timeoutMs = 90_000
  ): Promise<PlaywrightResponse> {
    await this.placeCountAnnotations(count);

    // Register response listener BEFORE commitViaContextMenu so the race
    // condition cannot occur. The orchestrator endpoint is:
    //   POST …/takeofforchestrators/takeofforchestrator/assembly-line-item
    const respPromise = this.page.waitForResponse(
      (resp) => orchestratorUrlPattern.test(resp.url()) && resp.request().method() === 'POST',
      { timeout: timeoutMs }
    );

    await this.commitViaContextMenu();
    return respPromise;
  }

  /**
   * Places two left-click vertices on the canvas to draw a single length
   * segment, mirroring the C# Selenium automation pattern.
   *
   * ### How the length tool works (Fabric.js polyline mode)
   *
   * - First left-click  → places the START vertex of the polyline run.
   * - Second left-click → places the END vertex, completing one segment.
   * - Right-click       → ends the run and opens the context menu
   *   (`commitViaContextMenu()` provides this step).
   *
   * ### Why NOT a drag (mousedown → mousemove → mouseup)
   *
   * The length tool is a click-to-add-vertex polyline, not a rubber-band
   * drag. This was confirmed against the C# Selenium automation:
   * `CanvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick` issues
   * a `.Click()` at each coordinate — no ClickAndHold/Release involved.
   * A drag would either produce a zero-length segment or be interpreted
   * as a canvas pan, yielding `length = 0` in the audit trail.
   *
   * ### Coordinate strategy
   *
   * Two clicks are placed horizontally across the canvas centre, separated
   * by ~160 px total, so the segment always lands inside the drawable area
   * regardless of side-panel widths. With the seeded `SEED_SCALE`
   * (1 in = 10 ft, Imperial) this produces a non-zero real-world length.
   * Each successive call occupies its own y-row (`yRowSpacing` apart) to
   * prevent overlap with prior annotations.
   */
  async placeLengthAnnotation(): Promise<void> {
    const upperCanvas = this.page.locator('#foreground-canvas-container canvas.upper-canvas').first();
    await upperCanvas.waitFor({ state: 'attached', timeout: 15_000 });

    const bbox = await upperCanvas.boundingBox();
    if (!bbox) {
      throw new Error(
        '[GraphicalTakeoffCanvasPage] canvas.upper-canvas bounding box not found (placeLengthAnnotation)'
      );
    }

    const centerX = bbox.x + Math.floor(bbox.width / 2);
    const y =
      bbox.y +
      Math.floor(bbox.height / 2) +
      CANVAS_LENGTH_ANNOTATION_CONFIG.yOffsetFromCenter +
      this._lengthCallCount * CANVAS_LENGTH_ANNOTATION_CONFIG.yRowSpacing;

    const startX = centerX + CANVAS_LENGTH_ANNOTATION_CONFIG.xStartOffsetFromCenter;
    const endX = centerX + CANVAS_LENGTH_ANNOTATION_CONFIG.xEndOffsetFromCenter;

    // Click 1 — places the START vertex of the polyline run.
    await this.page.mouse.click(startX, y);

    // Click 2 — places the END vertex, completing one segment.
    // The canvas now holds one segment whose pixel length the calibrated
    // scale converts to a non-zero real-world measurement.
    await this.page.mouse.click(endX, y);

    // Record end-point so commitViaContextMenu() right-clicks here
    // to end the run and open the DevExtreme context menu.
    this._lastAnnotationPos = { x: endX, y };
    this._lengthCallCount++;
  }
}
