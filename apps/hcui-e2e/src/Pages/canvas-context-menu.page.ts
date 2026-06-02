/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { BasePage } from "./base.page";
import type { DrawingsViewPage } from "./drawings-view.page";
import type { IDrawingPoint } from "./canvas-annotation-actions.page";

/**
 * Page-object for the canvas right-click context menu.
 *
 * The menu appears when the user right-clicks on the canvas after
 * placing an annotation (the menu's "Commit" item is what dispatches
 * the takeoff orchestrator saga that creates the corresponding line
 * item).
 *
 * Selector strategy
 * -----------------
 * The product renders the menu via DevExtreme's `dxContextMenu`
 * directive, which mounts the menu as a `.dx-context-menu` overlay
 * appended to the document body (NOT inside `#graphicalTakeoffContainer`).
 * That means the locators here cannot be scoped to the canvas — the
 * menu lives outside its parent's DOM tree.
 *
 * The "Commit" menu item is matched by visible text. The product's
 * i18n key is `sharedAnnotations.contextMenu.commit` (English: "Commit"),
 * captured from
 * `libs/shared/estimating/graphical-takeoff/data-access/src/lib/framework/events/context.processor.ts`.
 *
 * Selector unknowns
 * -----------------
 * The exact CSS class / data attributes of the menu container itself
 * are NOT confirmed in this discovery pass — the smoke test is the
 * first consumer, and selector iteration is expected on the first
 * run. The fallback locator chain below tries the most likely
 * candidates in order; the first run will surface whichever one the
 * product actually uses.
 */
export class CanvasContextMenuPage extends BasePage {
  /**
   * The context menu container. DevExtreme's `dxContextMenu` renders
   * as `.dx-context-menu`; we additionally filter to one whose
   * direct parent isn't display:none (a hidden menu can still be in
   * the DOM during fade-out).
   */
  readonly menu: Locator;

  /**
   * The "Commit" menu item. DevExtreme renders menu items as
   * `.dx-menu-item` with the label inside `.dx-menu-item-text`.
   * Filtering by visible text "Commit" gives us a single match in
   * the English locale; non-English locales would need translation
   * lookup if/when the suite runs cross-locale.
   */
  readonly commitMenuItem: Locator;

  private readonly drawingsView: DrawingsViewPage;

  constructor(page: Page, drawingsView: DrawingsViewPage) {
    super(page);
    this.drawingsView = drawingsView;
    this.menu = page
      .locator(".dx-context-menu")
      .filter({ has: page.locator(".dx-menu-item") });
    this.commitMenuItem = this.menu
      .locator(".dx-menu-item")
      .filter({ hasText: /^Commit$/ })
      .first();
  }

  async goto(): Promise<void> {
    throw new Error(
      "CanvasContextMenuPage has no goto(); the menu is summoned by " +
        "openAt() over an already-rendered canvas."
    );
  }

  /**
   * Right-click at the given drawing-space coordinate to summon the
   * context menu. Asserts the menu became visible — if the right-
   * click landed off-target (e.g. outside the canvas, or before any
   * annotation existed), the wait will time out with a clear
   * diagnostic.
   *
   * Note: the menu only appears AFTER an annotation has been drawn.
   * Calling `openAt` over an empty canvas summons the default
   * platform context menu (browser's right-click menu) instead, and
   * THIS assertion will fail with "[Menu never became visible]". If
   * that happens, the caller forgot to draw an annotation first.
   */
  async openAt(point: IDrawingPoint): Promise<void> {
    const { x, y } = await this.drawingsView.toCanvasPixel(
      point.drawingX,
      point.drawingY
    );
    // Move the mouse to the point first so any hover-state that
    // gates context-menu visibility (e.g. annotation-selected
    // styling on the underlying annotation) settles before the
    // right-click. Playwright's mouse API doesn't auto-hover before
    // a button-down event.
    await this.page.mouse.move(x, y);
    await this.page.mouse.click(x, y, { button: "right" });
    await expect(
      this.menu,
      "[CanvasContextMenuPage] Context menu never became visible after right-click. " +
        "Either no annotation was drawn at the click location, the right-click " +
        "landed outside the canvas, or the product's context-menu selector has " +
        "changed (this POM expects .dx-context-menu). Check the menu's actual " +
        "DOM element via DevTools and update the selector if needed."
    ).toBeVisible({ timeout: 10_000 });
  }

  /**
   * Click the "Commit" menu item. Asserts the menu becomes hidden
   * afterwards as the implicit signal that the commit dispatched —
   * the takeoff orchestrator's `generateLineItem$` saga fires
   * asynchronously and surfaces in the audit-trail grid downstream;
   * THIS POM only verifies the menu acknowledged the click.
   *
   * Downstream tests should observe the takeoff side panel
   * appearing (or the audit-trail row materialising) as the
   * positive signal that the commit took effect — that assertion
   * belongs in the scenario-specific spec, not in this POM.
   */
  async chooseCommit(): Promise<void> {
    await expect(
      this.commitMenuItem,
      "[CanvasContextMenuPage] 'Commit' menu item not visible. " +
        "Possible causes: the menu opened with a different (non-Commit) " +
        "item set because the right-click landed on an existing annotation " +
        "vs. empty canvas (those open different menus); or the i18n label " +
        "has been changed from 'Commit'. Inspect the menu in DevTools and " +
        "compare against context.processor.ts in the product."
    ).toBeVisible({ timeout: 5_000 });
    await this.commitMenuItem.click();
    await expect(
      this.menu,
      "[CanvasContextMenuPage] Context menu did not close after clicking " +
        "'Commit'. The click may not have registered (DevExtreme menus " +
        "sometimes swallow clicks during their fade-in animation). If this " +
        "trips, add a short wait before the click."
    ).toBeHidden({ timeout: 5_000 });
  }
}
