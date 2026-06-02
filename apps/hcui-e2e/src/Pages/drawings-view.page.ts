/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Page-object for the **Graphical Takeoff** view — the canvas-driven
 * sibling of the grid-based takeoff page modelled by
 * {@link ./estimate.page.EstimatePage}.
 *
 * When the user double-clicks an estimate that carries at least one
 * converted drawing, the resolver routes to `/graphical-takeoff` and
 * the canvas component renders. This POM models that landing state
 * and exposes the primitives downstream tests need:
 *
 *   - `waitForReady`: assert the canvas is on screen and the scale
 *     is applied (the cardinality guard against a fixture handing
 *     back a copy that lost its scale in the orchestrator-copy).
 *   - `getCanvasBoundingBox`: read the on-screen canvas geometry so
 *     annotation POMs can translate drawing-space coordinates into
 *     absolute viewport pixels.
 *   - `toCanvasPixel`: the same translation, captured as a pure
 *     function returning `{ x, y }`. Callers pass the result
 *     verbatim to Playwright's mouse APIs.
 *
 * Selector sources
 * ----------------
 * All selectors grounded against the product templates:
 *   - `#graphicalTakeoffContainer` —
 *     `libs/hcui/takeoff/graphical/feature/src/lib/containers/graphical-takeoff/graphical-takeoff.component.html:6`
 *   - `#canvas` —
 *     `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.html:83-89`
 *
 * The HON-38503 smoke test is the first consumer; downstream graphical
 * takeoff scenario tickets (HON-38489 etc.) extend this POM with
 * scenario-specific assertions (annotation persistence, drawing list,
 * etc.) without modifying its surface.
 */
export class DrawingsViewPage extends BasePage {
  /**
   * Outer wrapper of the graphical takeoff route. Present from the
   * moment the resolver completes navigation; visibility is the
   * cleanest signal that the route is live.
   */
  readonly graphicalTakeoffContainer: Locator;

  /**
   * The `<mep-canvas>` element that hosts the drawing image + the
   * annotation layer. Used by the annotation POMs to compute
   * coordinate translations.
   */
  readonly canvas: Locator;

  /**
   * The drawing scale select shown in the canvas toolbar. We don't
   * use it to CHANGE the scale here — that flow is owned by future
   * tests — but we DO read it as the visible signal that a non-No-Scale
   * value is applied. A drawing that came across the copy with its
   * scale lost shows "No Scale" or empty here, and that's the failure
   * mode the smoke test's `expectScaleApplied` is designed to catch.
   *
   * Falls back to a structural selector against the toolbar's left
   * section because the product template doesn't expose a stable
   * `data-test-id` for the scale picker today (see
   * `main-graphical-takeoff-toolbar.component.html:3-10`).
   */
  readonly scaleSelector: Locator;

  constructor(page: Page) {
    super(page);
    this.graphicalTakeoffContainer = page.locator("#graphicalTakeoffContainer");
    this.canvas = page.locator("#canvas");
    // mep-drawing-scale-select is the first child of #canvas-toolbar's
    // first .control-section in the product template. The selector is
    // intentionally a tag-name reference because the component element
    // is the most stable anchor available — IDs / data-test-ids on the
    // scale picker would be a product-side change.
    this.scaleSelector = page.locator(
      "#canvas-toolbar mep-drawing-scale-select"
    );
  }

  /**
   * `goto()` is intentionally unsupported — the graphical takeoff
   * route is reached by double-clicking a drawing-bearing estimate
   * row in `AllEstimatesPage`, not by a direct URL. Mirrors the
   * same contract as {@link ./estimate.page.EstimatePage.goto}.
   */
  async goto(): Promise<void> {
    throw new Error(
      "DrawingsViewPage is not reachable via direct navigation. " +
        "Open it via AllEstimatesPage.goToEstimate(estimateName) — the " +
        "resolver chain primes selectedDrawing + activeDrawing state " +
        "before the router lands on /graphical-takeoff."
    );
  }

  /**
   * Wait until the graphical takeoff view is rendered and the canvas
   * has non-zero geometry. Throws with diagnostic context if the
   * canvas is invisible after the timeout — the most common cause
   * is a copy whose `copyDrawings: true` orchestrator step silently
   * dropped, which leaves the resolver routing to
   * `/estimate-takeoff` (audit-trail sidebar) instead of
   * `/graphical-takeoff`.
   *
   * @param timeoutMs - Maximum time to wait. Default is 60 s which
   *   matches the takeoff-resolver budget the audit-trail
   *   `EstimatePage.waitForReady` uses.
   */
  async waitForReady(timeoutMs: number = 60_000): Promise<void> {
    await expect(
      this.graphicalTakeoffContainer,
      "[DrawingsViewPage] #graphicalTakeoffContainer never became visible. " +
        "The route may have landed on /estimate-takeoff (audit-trail) " +
        "because the copy lost its drawings — verify the " +
        "sharedDrawingTakeoffEstimate fixture's drawing-cardinality guard " +
        "or inspect the route URL at the failure point."
    ).toBeVisible({ timeout: timeoutMs });

    // The container can become visible before the canvas finishes
    // hydrating (the `<mep-canvas>` waits on the drawing's SVG + PNG
    // tile downloads). Wait for the canvas itself, then for its
    // bounding box to have non-zero size.
    await expect(
      this.canvas,
      "[DrawingsViewPage] #canvas never became visible inside " +
        "#graphicalTakeoffContainer. The drawing asset may have failed " +
        "to download — check the network panel for the conversion " +
        "service tile URLs."
    ).toBeVisible({ timeout: timeoutMs });

    // Final sanity: a zero-size canvas would let downstream
    // toCanvasPixel divisions produce NaN and the annotation clicks
    // would land in the page background instead of the canvas.
    await expect
      .poll(
        async () => {
          const bbox = await this.canvas.boundingBox();
          return bbox ? bbox.width * bbox.height : 0;
        },
        {
          message:
            "[DrawingsViewPage] Canvas has zero rendered area even though " +
            "it is reportedly visible. The layout may not have settled — " +
            "if this trips, increase the polling deadline or add a " +
            "scroll-to-canvas step before the readiness check.",
          timeout: 15_000,
        }
      )
      .toBeGreaterThan(0);
  }

  /**
   * Assert that the active drawing has a non-No-Scale scale applied.
   * Reads the scale selector's accessible name (DevExtreme renders
   * the selected value as the dropdown's text content + ARIA label).
   *
   * Cardinality guard rationale: the fixture's
   * `sharedDrawingTakeoffEstimate` is already supposed to reject
   * copies that lost their scale, but the orchestrator-side
   * verification only knows the wire shape. This UI-side check
   * confirms the front-end ALSO sees the scale, which closes the
   * gap if the projection lags the saga.
   */
  async expectScaleApplied(): Promise<void> {
    await expect(
      this.scaleSelector,
      "[DrawingsViewPage] Scale selector not visible in the toolbar."
    ).toBeVisible();
    const text = await this.scaleSelector.textContent();
    if (!text) {
      throw new Error(
        "[DrawingsViewPage] Scale selector has no text content — " +
          "cannot tell if a real scale is applied."
      );
    }
    const trimmed = text.trim();
    // The product labels the unscaled state "No Scale" (see
    // `getDefaultScale` in
    // `libs/shared/estimating/drawing-scales/model/src/lib/models/default-scale.ts`)
    // and the unset state "Not Set" (NOT_SET_SCALE_ID). Anything else
    // means a real scale is applied.
    const lowered = trimmed.toLowerCase();
    if (lowered.includes("no scale") || lowered.includes("not set")) {
      throw new Error(
        `[DrawingsViewPage] Scale selector reports "${trimmed}" — the ` +
          `copy carried the drawing across but lost or never had the ` +
          `calibrated scale applied. Re-run Drawing.seed.spec.ts to ` +
          `rebuild the template, or inspect the orchestrator-copy logs.`
      );
    }
  }

  /**
   * Returns the canvas's on-screen bounding box. Tests that compute
   * annotation coordinates should call this once per test and
   * pass the result to {@link toCanvasPixel}.
   *
   * The bounding box is in viewport-relative pixels — Playwright's
   * mouse APIs accept absolute viewport coordinates, so the returned
   * shape can be used directly without further conversion.
   */
  async getCanvasBoundingBox(): Promise<{
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  }> {
    const bbox = await this.canvas.boundingBox();
    if (!bbox || bbox.width === 0 || bbox.height === 0) {
      throw new Error(
        `[DrawingsViewPage] getCanvasBoundingBox: canvas has no geometry. ` +
          `Did you forget to call waitForReady() first?`
      );
    }
    return bbox;
  }

  /**
   * Translate a drawing-space coordinate `(drawingX, drawingY)`
   * (expressed in **canvas pixels relative to the canvas's top-left
   * corner**) to absolute viewport coordinates suitable for
   * `page.mouse.click(x, y)` / `page.mouse.move(x, y)`.
   *
   * Why drawing-space is the canvas-local frame, not real-world units:
   * the scale calibration determines how many drawing-space pixels
   * equal one foot/metre, but the canvas API is pixel-based. Tests
   * pick coordinates as static constants in pixel-space; the seed
   * applies a known scale (1 in = 10 ft today) that lets downstream
   * assertions reason about real-world distances if they need to,
   * but the click coordinates themselves are pixels.
   *
   * Coordinate origin: `(0, 0)` is the top-left of the canvas (image
   * convention). Pass `(canvas.width, canvas.height)` to click the
   * bottom-right corner.
   */
  async toCanvasPixel(
    drawingX: number,
    drawingY: number
  ): Promise<{ readonly x: number; readonly y: number }> {
    const bbox = await this.getCanvasBoundingBox();
    if (
      drawingX < 0 ||
      drawingY < 0 ||
      drawingX > bbox.width ||
      drawingY > bbox.height
    ) {
      throw new Error(
        `[DrawingsViewPage] toCanvasPixel(${drawingX}, ${drawingY}) is ` +
          `outside the canvas bounds [0, ${bbox.width}] × [0, ${bbox.height}]. ` +
          `Pick coordinates inside the canvas — if you need a different ` +
          `region, scroll or zoom the canvas first.`
      );
    }
    return {
      x: bbox.x + drawingX,
      y: bbox.y + drawingY,
    };
  }
}
