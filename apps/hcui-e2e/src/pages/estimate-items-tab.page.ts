/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { CreateTakeoffItemPanelPage } from './create-takeoff-item-panel.page';
import { TakeoffPanelPage } from './takeoff-panel.page';

/**
 * Page Object Model for the **Estimate Item** tab content within the
 * Estimate detail page.
 *
 * The tab shows a grid of every line item belonging to the selected
 * estimate plus two primary actions:
 *
 *   - **Create Item** (`#secondaryButtonContainer`) — opens the
 *     "Create and Takeoff Estimate Item" side panel.
 *   - **Takeoff**     (`#createContainer`)          — opens the takeoff
 *     measure side panel for the currently selected line item (only
 *     enabled after a row is selected).
 *
 * The grid itself uses DevExtreme; column cells are reachable by
 * `[data-test-field="<field>"]` attributes. To avoid colliding with the
 * audit-trail grid (which uses the same data-test-field naming), every
 * locator here is scoped to the `#customItemsTakeoffContainer` ancestor.
 */
export class EstimateItemsTabPage extends BasePage {
  /** Container element wrapping the items grid + toolbar. */
  readonly container: Locator;

  /** "Create Item" button in the toolbar — opens the create side panel. */
  readonly createItemButton: Locator;

  /** "Takeoff" button — only enabled once a row is selected. */
  readonly takeoffButton: Locator;

  /** Item-description cells in the grid (one locator that matches every row). */
  readonly itemDescriptionCells: Locator;

  constructor(page: Page) {
    super(page);
    this.container = page.locator('#customItemsTakeoffContainer');
    // All locators below are anchored to `this.container` to honor the
    // class JSDoc's "every locator here is scoped to
    // #customItemsTakeoffContainer" contract — Angular keeps tab DOM
    // attached even when hidden, so an unscoped `#secondaryButtonContainer`
    // could resolve to a button in another tab and `expectVisible()`
    // would pass before this tab actually rendered.
    this.createItemButton = this.container.locator('#secondaryButtonContainer');
    this.takeoffButton = this.container.locator('#createContainer');
    this.itemDescriptionCells = this.container.locator('[data-test-field="itemDescription"]');
  }

  /**
   * `goto()` is intentionally unsupported — the tab is only reachable via
   * `EstimatePage.openEstimateItemsTab()` after an estimate is loaded.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      'EstimateItemsTabPage is not reachable via direct navigation. ' + 'Open via EstimatePage.openEstimateItemsTab().'
    );
  }

  /**
   * Wait for the tab content to be ready for interaction. The Create Item
   * button is the first toolbar control to render and a reliable readiness
   * probe — once it is visible, the rest of the tab has finished bootstrapping.
   */
  async expectVisible(): Promise<void> {
    await this.createItemButton.waitFor({ state: 'visible' });
  }

  /**
   * Click "Create Item" and return the panel POM scoped to the resulting
   * "Create and Takeoff Estimate Item" side panel. The returned POM has
   * already awaited its readiness probe, so callers can immediately call
   * `fillForm()` without an extra wait.
   */
  async clickCreateItem(): Promise<CreateTakeoffItemPanelPage> {
    await this.createItemButton.click();
    const panel = new CreateTakeoffItemPanelPage(this.page);
    await panel.expectVisible();
    return panel;
  }

  /**
   * Select the grid row matching the given description.
   *
   * The custom-item-grid is configured with
   * `selection.showRowSelector = true`, which means single-row selection
   * is driven by clicking the prepended `.row-selector` cell — clicking a
   * data cell only positions the keyboard cursor, it does NOT fire
   * `onSelectionChanged` and therefore leaves the Takeoff toolbar button
   * disabled. We locate the row by its description, then click its
   * row-selector cell.
   *
   * Row match is scoped to the `[data-test-field="itemDescription"]` cell with
   * `exact: true` so a description that is a substring of another row's
   * description, or of any other cell (catalog number, size, etc.), cannot
   * silently bind to the wrong row.
   */
  async selectRow(description: string): Promise<void> {
    const row = this.container
      .locator('.dx-data-row')
      // Playwright evaluates `has:` relative to each candidate element, so page-scoped
      // locators are safe here — the predicate is scoped to the row being filtered.
      .filter({ has: this.page.locator('[data-test-field="itemDescription"]').getByText(description, { exact: true }) })
      .first();
    // DevExtreme Resiliency: wait for the items grid's own LoadPanel to
    // disappear, then Prime & Execute. Scope to `this.container` so we
    // do not collide with the audit-trail grid's parallel `.dx-loadpanel`
    // (the Estimate page renders both grids in the same DOM tree, which
    // would otherwise trigger Playwright's strict-mode violation on the
    // multi-match selector).
    await expect(this.container.locator('.dx-loadpanel').first()).not.toBeVisible({ timeout: 15_000 });
    // Wait for the row to appear in the grid — the grid may need a moment
    // to refresh after a create commit before the new row is rendered.
    await row.waitFor({ state: 'visible', timeout: 30_000 });
    const selector = row.locator('.row-selector');
    await selector.scrollIntoViewIfNeeded();
    await selector.hover();
    await selector.click({ delay: 50 });
  }

  /**
   * Click the Takeoff button and return the takeoff panel POM. The button
   * is only enabled once a row is selected; tests should call
   * {@link selectRow} immediately before this method.
   */
  async clickTakeoff(): Promise<TakeoffPanelPage> {
    await this.takeoffButton.click();
    const panel = new TakeoffPanelPage(this.page);
    await panel.expectVisible();
    return panel;
  }
}
