/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Page Object Model for the **Audit Trail** grid on the Estimate detail
 * page (`#auditTrailGrid` — DevExtreme).
 *
 * Each row is a takeoff entry (one entry per Commit on the Create or
 * Takeoff side panel). Columns expose stable `data-test-field` selectors
 * mirroring the legacy Selenium inventory at
 * `automation/apps/hcui-e2e/hcui-e2e/Pages/AuditTrail/AuditTrailPage.cs`.
 *
 * Selector strategy: scope every cell locator to `#auditTrailGrid` so we
 * never accidentally match a same-named cell rendered by the Estimate Item
 * grid (which uses identical `data-test-field` attributes for its own
 * columns).
 */
export class AuditTrailGridPage extends BasePage {
  /** The audit-trail grid container. */
  readonly grid: Locator;

  /** Toolbar that contains the Delete action for selected rows. */
  readonly toolbar: Locator;

  /** All item-description cells in the grid. */
  readonly itemDescriptionCells: Locator;

  /** All count cells. */
  readonly countCells: Locator;

  /** All catalog-number cells. */
  readonly catalogNumberCells: Locator;

  /** All origin cells (where the takeoff came from — UI / API / etc.). */
  readonly originCells: Locator;

  constructor(page: Page) {
    super(page);
    this.grid = page.locator("#auditTrailGrid");
    this.toolbar = page.locator("#auditTrailGridToolbar");
    this.itemDescriptionCells = this.grid.locator(
      '[data-test-field="itemDescription"]'
    );
    this.countCells = this.grid.locator('[data-test-field="count"]');
    this.catalogNumberCells = this.grid.locator(
      '[data-test-field="catalogNumber"]'
    );
    this.originCells = this.grid.locator('[data-test-field="origin"]');
  }

  /**
   * `goto()` is intentionally unsupported — the grid is reached via
   * `EstimatePage.openAuditTrailTab()`.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "AuditTrailGridPage is not reachable via direct navigation. " +
        "Open via EstimatePage.openAuditTrailTab()."
    );
  }

  /**
   * Wait for the grid to render. Used by `EstimatePage.openAuditTrailTab()`
   * before returning the POM.
   */
  async expectVisible(): Promise<void> {
    await this.grid.waitFor({ state: "visible" });
  }

  /**
   * Locator for the `<field>` cell on the row matching `description`.
   *
   * DevExtreme renders rows as flat `<div>`s with no DOM ancestor that
   * groups all of a row's cells together, so we cannot use a CSS parent
   * selector. Instead we filter the column's cells by row index — the
   * description cell's index in the description column equals the row's
   * index in any other column.
   *
   * @param description - Exact description text of the target row.
   * @param field - The column's `data-test-field` value (e.g. "count").
   */
  async cellOnRow(description: string, field: string): Promise<Locator> {
    // Find the row's position by matching the description cell exactly.
    const matching = this.itemDescriptionCells.filter({ hasText: description });
    const count = await matching.count();
    if (count === 0) {
      throw new Error(
        `[AuditTrailGridPage] No row found with description "${description}".`
      );
    }
    // Walk every description cell to find which index has our row.
    const total = await this.itemDescriptionCells.count();
    for (let i = 0; i < total; i++) {
      const text = (await this.itemDescriptionCells.nth(i).innerText()).trim();
      if (text === description) {
        return this.grid
          .locator(`[data-test-field="${field}"]`)
          .nth(i);
      }
    }
    throw new Error(
      `[AuditTrailGridPage] Description "${description}" matched ${count} times ` +
        `but the index walk found no exact match. Are the rows still rendering?`
    );
  }

  /**
   * Locator for the entire row (description cell only) matching the given
   * description. Used as a visibility probe — the row is "in the grid" once
   * its description cell is visible.
   */
  rowByDescription(description: string): Locator {
    return this.itemDescriptionCells.filter({ hasText: description });
  }
}
