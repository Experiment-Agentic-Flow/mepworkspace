/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page } from "@playwright/test";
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

  /**
   * `goto()` is intentionally unsupported — `GraphicalTakeoffCanvasPage` has
   * no standalone URL. Navigate to the graphical-takeoff surface via
   * `EstimatePage`, then construct this page object to interact with the
   * canvas. Required by the `BasePage` abstract contract.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  override async goto(): Promise<void> {
    throw new Error(
      "[GraphicalTakeoffCanvasPage] goto() is not supported — navigate via EstimatePage."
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

    // Generate a unique coordinate per annotation. Clamp each offset to
    // 20 px from the canvas edge so clicks always land inside the drawing
    // area even on small/constrained viewports (e.g. CI with a side panel).
    // Throw early if the canvas is genuinely too small — a silent click
    // outside the drawing area would register no annotation and fail later
    // with a misleading audit-trail timeout message.
    const offsets = Array.from({ length: count }, (_, i) => {
      const xOff = Math.min(100 + i * 50, bbox.width - 20);
      const yOff = Math.min(100 + i * 50, bbox.height - 20);
      if (xOff < 20 || yOff < 20) {
        throw new Error(
          `[GraphicalTakeoffCanvasPage] Canvas (${bbox.width}x${bbox.height}) ` +
            `too small to place annotation ${i + 1}`
        );
      }
      return { x: bbox.x + xOff, y: bbox.y + yOff };
    });

    for (const { x, y } of offsets) {
      await this.page.mouse.click(x, y);
      this._lastAnnotationPos = { x, y };
    }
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
}
