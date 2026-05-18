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
   * Walk every description cell and return the row index whose trimmed
   * text matches `description` exactly. Returns `-1` if no row matches —
   * callers that need a row index for a downstream read should treat that
   * as a transient state and retry (e.g. via `expect.poll`), since the
   * grid hydrates incrementally.
   */
  private async findRowIndex(description: string): Promise<number> {
    const total = await this.itemDescriptionCells.count();
    for (let i = 0; i < total; i++) {
      const text = (await this.itemDescriptionCells.nth(i).innerText()).trim();
      if (text === description) return i;
    }
    return -1;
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
    const rowIndex = await this.findRowIndex(description);
    if (rowIndex < 0) {
      throw new Error(
        `[AuditTrailGridPage] No row found with description "${description}".`
      );
    }
    return this.grid.locator(`[data-test-field="${field}"]`).nth(rowIndex);
  }

  /**
   * Snapshot of every requested column's cell text for the row matching
   * `description`, returned as a `{ field: trimmedText }` map. Reads happen
   * in a single pass against the live DOM — much cheaper than calling
   * `cellOnRow` once per field when you need to assert the whole row at
   * once (HON-38253's audit-trail "verify-every-column" check).
   *
   * Returns `null` when no row matches the description yet. Callers should
   * wrap this in `expect.poll(...)` so the read retries while the grid is
   * still hydrating after a Commit.
   *
   * Hidden / column-picker-disabled columns produce no DOM cells at all
   * (DevExtreme does not render them), so their entry in the result map
   * is the empty string. If you need to assert against such a column,
   * enable it via the column picker first.
   *
   * @param description - Exact description text of the target row.
   * @param fields - `data-test-field` values to snapshot for the row.
   */
  async getCellValuesForRow(
    description: string,
    fields: readonly string[]
  ): Promise<Record<string, string> | null> {
    const rowIndex = await this.findRowIndex(description);
    if (rowIndex < 0) return null;
    const snapshot: Record<string, string> = {};
    for (const field of fields) {
      const cells = this.grid.locator(`[data-test-field="${field}"]`);
      const cellCount = await cells.count();
      if (rowIndex >= cellCount) {
        snapshot[field] = "";
        continue;
      }
      snapshot[field] = (await cells.nth(rowIndex).innerText()).trim();
    }
    return snapshot;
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
