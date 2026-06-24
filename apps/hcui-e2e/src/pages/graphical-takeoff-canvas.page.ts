/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page, type Response as PlaywrightResponse } from "@playwright/test";
import { BasePage } from "./base.page";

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
 *   // Register waitForResponse BEFORE commitViaContextMenu (HON-38228):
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
  // land on seed annotation circles from a previous call (HON-38499).
  private _callCount = 0;

  /**
   * Resets annotation-session state for callers that intentionally reuse the
   * same POM instance across independent flows/retries.
   */
  resetAnnotationSession(): void {
    this._lastAnnotationPos = undefined;
    this._callCount = 0;
  }

  // BasePage requires goto() — the canvas has no standalone URL.
  async goto(): Promise<void> {
    throw new Error(
      "GraphicalTakeoffCanvasPage does not support direct navigation. " +
      "Navigate to the estimate via AllEstimatesPage and the drawings resolver will route to the canvas."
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
    await this.page
      .locator("#canvasContainer")
      .waitFor({ state: "visible", timeout: 30_000 });
    await this.page
      .locator(".canvas-toolbar-controls:not(.toolbar-disabled)")
      .waitFor({ state: "visible", timeout: 60_000 });
  }

  /**
   * Waits for the count draw tool button to become active (`.selected`).
   *
   * Required for library / Trade Service callers. After `clickTakeoff()`,
   * the library path activates draw mode via:
   *   takeoffStarted$ → setTakeoffTool() → startTakeoff() →
   *   queueMicrotask(() => setCanvasTool(manualCountTakeoff))
   *
   * This is asynchronous — at least one microtask + one NgRx dispatch +
   * one Angular change-detection cycle after the panel becomes visible.
   * `waitForReady()` passes immediately because the drawing was already
   * loaded; without this extra gate the mouse clicks in
   * `placeCountAnnotations()` fire before the canvas is in draw mode and
   * no annotations are registered.
   *
   * Assembly tests skip this call: `AssemblyTakeoffPanelPage.expectVisible()`
   * waits for the panel spinner to hide (a multi-second network round-trip
   * for content details). By the time that wait resolves, `setCanvasTool`
   * has long since propagated. The library panel has no such spinner.
   *
   * `mep-icon-button` adds `[class.selected]="selected()"` when the
   * toolbar button's `isActive$` emits `true` — which happens in the same
   * Angular change-detection pass that processes the `setCanvasTool` NgRx
   * action. When this class is present the canvas IS in draw mode; it is
   * the authoritative draw-mode signal, not a cursor heuristic.
   * (`data-product-id` is bound via `[attr.data-product-id]` on the inner
   * `<button>` element — see `icon-button.component.ts`.)
   */
  async waitForCountTool(): Promise<void> {
    await this.page
      .locator(
        'button[data-product-id="manualCountTakeoffToolbarButton"].selected'
      )
      .waitFor({ state: "attached", timeout: 30_000 });
  }

  /**
   * Places `count` left-click annotations on the canvas.
   *
   * Uses `page.mouse` directly — Fabric.js renders a transparent upper-canvas
   * overlay that blocks `element.click()`. Each annotation is placed at a
   * unique coordinate (+100 + i*50 px from the canvas origin) so that a second
   * click never lands on an existing annotation circle and is never interpreted
   * by Fabric.js as a selection/deselection rather than a new annotation.
   *
   * Also records the last click position so that `commitViaContextMenu()` can
   * right-click at the exact same coordinate, matching the current canvas
   * context-menu trigger semantics regardless of how many annotations were
   * placed.
   *
   * Each left-click produces one annotation → one unit of count.
   */
  async placeCountAnnotations(count: number): Promise<void> {
    const bbox = await this.page
      .locator("#canvasContainer")
      .boundingBox();
    if (!bbox) {
      throw new Error(
        "[GraphicalTakeoffCanvasPage] #canvasContainer bounding box not found"
      );
    }

    // Each call occupies its own horizontal row (60 px apart) so that
    // re-takeoff clicks never coincide with seed annotation circles from
    // a prior call on the same canvas instance. A 50 px x-step keeps all
    // annotations inside the drawing area for any reasonable count value.
    const yBase = bbox.y + 100 + this._callCount * 60;
    const offsets = Array.from({ length: count }, (_, i) => ({
      x: bbox.x + 100 + i * 50,
      y: yBase,
    }));

    for (const { x, y } of offsets) {
      await this.page.mouse.click(x, y);
      this._lastAnnotationPos = { x, y };
    }
    this._callCount++;
  }

  /**
   * Opens the canvas context menu via right-click and clicks the Commit item.
   *
   * IMPORTANT: call `page.waitForResponse(...)` BEFORE calling this method so
   * the response listener is registered before the POST is triggered
   * (HON-38228 race-prevention pattern).
   *
   * Uses native mouse events throughout — DevExtreme context menus require the
   * full pointerdown / mousedown / mouseup sequence that `element.click()` does
   * not produce through the Fabric.js upper-canvas overlay.
   */
  async commitViaContextMenu(): Promise<void> {
    if (!this._lastAnnotationPos) {
      throw new Error(
        "[GraphicalTakeoffCanvasPage] commitViaContextMenu() called before placeCountAnnotations()"
      );
    }

    // Right-click at the exact position of the last annotation so the
    // context menu is triggered in the correct canvas state.
    await this.page.mouse.click(
      this._lastAnnotationPos.x,
      this._lastAnnotationPos.y,
      { button: "right" }
    );

    const commitMenuItem = this.page.locator("#commitRunMenuItem");
    await commitMenuItem.waitFor({ state: "visible", timeout: 10_000 });

    const commitBbox = await commitMenuItem.boundingBox();
    if (!commitBbox) {
      throw new Error(
        "[GraphicalTakeoffCanvasPage] #commitRunMenuItem has no bounding box"
      );
    }

    await this.page.mouse.click(
      commitBbox.x + commitBbox.width / 2,
      commitBbox.y + commitBbox.height / 2
    );
  }

  /**
   * Places count-circle annotations on the canvas and commits them via the
   * context menu, returning a Promise for the matching orchestrator response.
   *
   * Encapsulates the common pattern of:
   *   1. `placeCountAnnotations(count)`
   *   2. `page.waitForResponse(...)` (HON-38228 race-prevention registered BEFORE commit)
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
   * `commitViaContextMenu()` is called (HON-38228 race-prevention).
   *
   * @param count Number of count-circle annotations to place
   * @param orchestratorUrlPattern Endpoint matcher used by waitForResponse
   * @param timeoutMs Listener timeout for the matching response
   * @returns Promise<PlaywrightResponse> The matched response
   */
  async placeCountAnnotationsAndCommit(
    count: number,
    orchestratorUrlPattern: RegExp =
      /\/takeofforchestrators\/takeofforchestrator\/assembly-line-item/,
    timeoutMs = 90_000
  ): Promise<PlaywrightResponse> {
    await this.placeCountAnnotations(count);

    // Register response listener BEFORE commitViaContextMenu so the race
    // condition (HON-38228) cannot occur. The orchestrator endpoint is:
    //   POST …/takeofforchestrators/takeofforchestrator/assembly-line-item
    const respPromise = this.page.waitForResponse(
      (resp) =>
        orchestratorUrlPattern.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: timeoutMs }
    );

    await this.commitViaContextMenu();
    return respPromise;
  }
}
