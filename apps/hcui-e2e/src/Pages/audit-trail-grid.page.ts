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
 * Takeoff side panel). Columns are addressable through stable
 * `data-test-field` attributes; rather than declaring a `Locator` per
 * column, this POM exposes `getCellValuesForRow(description, fields)`
 * which snapshots the requested columns in a single batched read.
 *
 * Selector strategy: scope every cell locator to `#auditTrailGrid` so we
 * never accidentally match a same-named cell rendered by the Estimate Item
 * grid (which uses identical `data-test-field` attributes for its own
 * columns).
 */
export class AuditTrailGridPage extends BasePage {
  /** The audit-trail grid container. */
  readonly grid: Locator;

  /** All item-description cells in the grid. */
  readonly itemDescriptionCells: Locator;

  constructor(page: Page) {
    super(page);
    this.grid = page.locator("#auditTrailGrid");
    this.itemDescriptionCells = this.grid.locator(
      '[data-test-field="itemDescription"]'
    );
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
   * Return the row index whose trimmed description matches `description`
   * exactly. Returns `-1` when no row matches — callers that need a row
   * index for a downstream read should treat that as a transient state
   * and retry (e.g. via `expect.poll`), since the grid hydrates
   * incrementally.
   *
   * Uses `allInnerTexts()` to batch the column read into a single
   * cross-process round-trip. The previous implementation walked
   * `nth(i).innerText()` one row at a time, costing N+1 round-trips per
   * call; that compounds inside `expect.poll` and reduces the effective
   * number of retry attempts the timeout budget can fit.
   */
  private async findRowIndex(description: string): Promise<number> {
    const texts = await this.itemDescriptionCells.allInnerTexts();
    return texts.findIndex((t) => t.trim() === description);
  }

  /**
   * Snapshot of every requested column's cell text for the row matching
   * `description`, returned as a `{ field: trimmedText }` map. Reads happen
   * in a single pass against the live DOM — one batched `allInnerTexts()`
   * per field, no per-cell `count()` round-trip — much cheaper than
   * locating each cell individually inside an `expect.poll` retry loop
   * (HON-38253's audit-trail "verify-every-column" check).
   *
   * Returns `null` in two cases:
   *
   *   1. **No row matches `description` yet.** The grid is still hydrating
   *      after a Commit; callers should re-poll.
   *   2. **A requested column has zero cells, or fewer cells than the row
   *      we matched.** Either the column is absent from the grid entirely
   *      (e.g. hidden by a feature flag or removed in a template change),
   *      or the row hydrated in the description column before the others
   *      caught up (transient re-render race). We deliberately do NOT
   *      emit an empty string in this case: an empty cell would round-trip
   *      to `Number("") === 0` in the caller, silently passing any
   *      zero-expected numeric assertion (`unitPrice`, `discountMultiplier`,
   *      `netPrice`, `labor`, `priceTotal`, `laborTotal`). Returning
   *      `null` makes the polling caller either retry (transient case) or
   *      surface a clean `Received: null` failure once the timeout elapses
   *      (structural regression case) — never silently pass.
   *
   * Hidden / column-picker-disabled columns are NOT supported by this
   * helper. If you need to assert against such a column, enable it via
   * the column picker first.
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
      const texts = await this.grid
        .locator(`[data-test-field="${field}"]`)
        .allInnerTexts();
      if (texts.length === 0 || rowIndex >= texts.length) {
        // Absent column or partially-hydrated row — see the JSDoc on
        // this method for why we return null instead of "" here.
        return null;
      }
      snapshot[field] = texts[rowIndex].trim();
    }
    return snapshot;
  }

  /**
   * Locator for description cells whose text CONTAINS `description`. Used
   * as a row-existence probe — the row is "in the grid" once this locator
   * resolves to ≥1 element.
   *
   * SUBSTRING MATCH, NOT EXACT. `filter({ hasText })` uses Playwright's
   * substring semantics, which match against `textContent` (including
   * any DevExtreme-injected controls inside the cell, e.g. edit icons).
   * Anchored-regex exact matching would seem more robust but in practice
   * the cell's `textContent` includes hidden control text that doesn't
   * appear in `.innerText()` — a `/^description$/` regex then fails to
   * match while `findRowIndex` (which uses `.innerText().trim() ===`)
   * succeeds.
   *
   * Callers that need exact matching for a downstream read should use
   * {@link findRowIndex} via {@link getCellValuesForRow} instead. This
   * helper is intentionally loose because its callers (`expect.poll`
   * existence gates) pair unique-per-test-run descriptions with the
   * exact-match cell-value poll that runs immediately after — substring
   * collision in the gate would still be caught by the exact-match poll.
   */
  rowByDescription(description: string): Locator {
    return this.itemDescriptionCells.filter({ hasText: description });
  }
}
