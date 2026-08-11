/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { AssemblyTakeoffPanelPage } from './assembly-takeoff-panel.page';
import { ReplaceItemPanelPage } from './replace-item-panel.page';
import {
  BACKEND_TO_GRID_FIELD,
  BACKEND_TO_GRID_FIELD_AFTER_REPLACE,
  NUMERIC_GRID_FIELDS,
  SETUP_INVARIANT_EXPECTATIONS,
} from './audit-trail-fields';
import type { IEstimateLineItem } from '../core/configuration/types';
import { normalizeCellText as normalizeCellTextUtil } from '../utils/audit-trail-assertions';

/**
 * Traverse a dotted path on an object and return the value, or `undefined`
 * when any intermediate segment is `null` / `undefined` / non-object.
 *
 * Used by {@link AuditTrailGridPage.verifyRowFromBackend} to read nested
 * backend fields (e.g. `componentProperties.material`) without throwing on
 * partially-populated responses.
 */
function getDottedField(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc === null || acc === undefined || typeof acc !== 'object') {
      return undefined;
    }
    return (acc as Record<string, unknown>)[key];
  }, obj);
}

/**
 * Multi-field fingerprint used by {@link AuditTrailGridPage.findParentRowIndex}
 * to locate a specific parent assembly row in the audit-trail grid.
 */
export interface ParentRowFingerprint {
  /** `itemDescription` cell value to match (normalized before comparison). */
  readonly description: string;
  /** `catalog` cell value to match exactly (normalized before comparison). */
  readonly catalog: string;
  /** `count` cell value to match as a number. */
  readonly count: number;
  /**
   * When `true`, the row's `drawingId` cell must be non-empty and not equal
   * to `"No drawing"`. When `false` (default), `drawingId` is not checked.
   */
  readonly requiresDrawing?: boolean;
  /**
   * When `true`, the row's `length` cell must parse to a positive number
   * (i.e. a real-world measurement > 0). When `false` (default), `length`
   * is not checked.
   *
   * Used by graphical length-based assembly takeoff specs where the canvas
   * produces a non-zero calibrated segment length in the audit trail.
   */
  readonly requiresLength?: boolean;
}

/**
 * Normalise a raw audit-trail cell string to a number suitable for
 * comparison against a backend value.
 *
 * @remarks
 * Strips currency prefixes (`$`, `€`, etc.), thousands separators, and
 * leading/trailing whitespace, then converts via `Number(...)`.
 *
 * Behaviour:
 *
 *   - `""` → `0`. Empty cells are treated as numeric zero so the
 *     read-only `length` cell on count-based items (which renders empty)
 *     normalises consistently with the backend's `assemblyLength: 0`.
 *     This mirrors the contract  specs used before
 *     the refactor; preserving it keeps cross-spec behaviour identical.
 *   - Parenthetical accounting negatives (`"($1,234.56)"`,
 *     `"(1,234.56)"`) → recognised BEFORE the generic strip and
 *     converted to a leading-minus form (`"-1234.56"`). Without this
 *     pre-conversion the strip below would discard the parentheses
 *     alongside the currency symbol and silently flip the sign — a
 *     classic `parseGridNumber` silent-pass: a backend `priceTotal`
 *     of `-127.50` rendered as `"($127.50)"` would compare equal to
 *     a backend value of `+127.50` and pass without surfacing the
 *     sign mismatch. Today no audit-trail column we verify
 *     legitimately renders a negative value (every numeric column in
 *     `NUMERIC_GRID_FIELDS` is a non-negative pricing/labor/quantity
 *     metric), so this guard is defence against future columns or
 *     locale-format flips rather than a fix for a live failure.
 *   - `null` (NOT `""`, but a string that parses to nothing) → the
 *     function returns `null`. The caller compares this against the
 *     numeric Expected (e.g. `5`), which never equals `null`, so the
 *     `toEqual` diff surfaces a hard failure rather than a silent
 *     `Number("") === 0` pass when the cell is genuinely malformed.
 *
 * @param raw — Raw `innerText()` of a grid cell.
 * @returns Normalised number, or `null` when `raw` is non-empty but does
 *   not represent a finite number.
 */
export function parseGridNumber(raw: string): number | null {
  if (raw === '') return 0;
  // Detect parenthetical-accounting negatives BEFORE the digit-only
  // strip so the sign survives. We use the trimmed string as the
  // bracket-match anchor (locale formatting can leave leading/
  // trailing whitespace) but operate the parentheses-strip on the
  // original so any leading currency symbol still gets removed by
  // the generic strip below.
  const trimmed = raw.trim();
  const isAccountingNegative = trimmed.startsWith('(') && trimmed.endsWith(')');
  const signed = isAccountingNegative ? '-' + raw.replace(/[()]/g, '') : raw;
  const stripped = signed.replace(/[^\d.\-]/g, '');
  if (stripped === '' || stripped === '-' || stripped === '.') return null;
  const n = Number(stripped);
  return Number.isFinite(n) ? n : null;
}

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

  /**
   * The **assembly** master-detail grid that renders when a user
   * expands a parent assembly row in the audit trail. Container id:
   * `takeoff-audit-trail-assembly-detail-grid-container` (see
   * `libs/hcui/takeoff/estimate/feature/src/lib/components/`
   * `takeoff-audit-trail-assembly-detail-grid/`
   * `takeoff-audit-trail-assembly-detail-grid.component.html:1`).
   *
   * This grid is HIDDEN until at least one parent row is expanded —
   * the master-detail factory only instantiates the detail
   * template on demand. Callers must therefore expand a parent row
   * (via {@link expandRowByDescription}) before reading any of the
   * `assemblyDetailRows` / `assemblyDetail*Cells` locators.
   *
   * NOTE: There is a SIBLING `takeoff-audit-trail-typical-detail-grid`
   * for typical / non-assembly takeoff events; we deliberately scope
   * to the assembly container id so a future Typical row expansion
   * on the same page can never satisfy these locators.
   */
  readonly assemblyDetailGrid: Locator;

  /** All data rows in the expanded assembly detail grid. */
  readonly assemblyDetailRows: Locator;

  /** All item-description cells in the expanded assembly detail grid. */
  readonly assemblyDetailItemDescriptionCells: Locator;

  constructor(page: Page) {
    super(page);
    this.grid = page.locator('#auditTrailGrid');
    this.itemDescriptionCells = this.grid.locator('[data-test-field="itemDescription"]');
    this.assemblyDetailGrid = page.locator('#takeoff-audit-trail-assembly-detail-grid-container');
    this.assemblyDetailRows = this.assemblyDetailGrid.locator('.dx-data-row');
    this.assemblyDetailItemDescriptionCells = this.assemblyDetailGrid.locator('[data-test-field="itemDescription"]');
  }

  /**
   * `goto()` is intentionally unsupported — the grid is reached via
   * `EstimatePage.openAuditTrailTab()`.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      'AuditTrailGridPage is not reachable via direct navigation. ' + 'Open via EstimatePage.openAuditTrailTab().'
    );
  }

  /**
   * Wait for the grid to render. Used by `EstimatePage.openAuditTrailTab()`
   * before returning the POM.
   */
  async expectVisible(): Promise<void> {
    await this.grid.waitFor({ state: 'visible' });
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
   * ('s audit-trail "verify-every-column" check).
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
  async getCellValuesForRow(description: string, fields: readonly string[]): Promise<Record<string, string> | null> {
    const rowIndex = await this.findRowIndex(description);
    if (rowIndex < 0) return null;
    const snapshot: Record<string, string> = {};
    for (const field of fields) {
      const texts = await this.grid.locator(`[data-test-field="${field}"]`).allInnerTexts();
      if (texts.length === 0 || rowIndex >= texts.length) {
        // Absent column or partially-hydrated row — see the JSDoc on
        // this method for why we return null instead of "" here.
        return null;
      }
      snapshot[field] = texts[rowIndex].trim();
    }
    return snapshot;
  }

  private async verifyRowWithFieldMap(
    description: string,
    getFieldValue: (backendField: string) => unknown,
    fieldMap: Readonly<Record<string, string>>,
    opts?: {
      timeout?: number;
      expectedRowCount?: number;
      extraInvariants?: Readonly<Record<string, string | number>>;
    }
  ): Promise<void> {
    if (!description || typeof description !== 'string') {
      throw new Error(
        `verifyRowWithFieldMap: description must be a non-empty string. Received: ${JSON.stringify(description)}`
      );
    }

    if (
      opts?.expectedRowCount !== undefined &&
      (!Number.isInteger(opts.expectedRowCount) || opts.expectedRowCount < 1)
    ) {
      throw new Error(
        `verifyRowWithFieldMap: expectedRowCount must be a positive integer when provided. ` +
          `Received: ${JSON.stringify(opts.expectedRowCount)}`
      );
    }

    const expectedTextCells: Record<string, string> = {
      ...SETUP_INVARIANT_EXPECTATIONS,
    };
    const expectedNumericCells: Record<string, number> = {};

    for (const [backendField, gridField] of Object.entries(fieldMap)) {
      const raw = getFieldValue(backendField);
      const isNumeric = NUMERIC_GRID_FIELDS.has(gridField);
      if (raw === undefined || raw === null) {
        if (isNumeric) continue;
        expectedTextCells[gridField] = '';
        continue;
      }
      if (isNumeric) {
        const n = Number(raw);
        if (!Number.isFinite(n)) {
          throw new Error(
            `verifyRowWithFieldMap: field "${backendField}" is numeric but its value ${JSON.stringify(raw)} is not a finite number.`
          );
        }
        expectedNumericCells[gridField] = n;
      } else {
        expectedTextCells[gridField] = String(raw);
      }
    }

    if (opts?.extraInvariants) {
      for (const [gridField, value] of Object.entries(opts.extraInvariants)) {
        if (typeof value === 'number') {
          if (!Number.isFinite(value)) {
            throw new Error(
              `verifyRowWithFieldMap: extraInvariants["${gridField}"] is ${JSON.stringify(value)} which is not a finite number.`
            );
          }
          expectedNumericCells[gridField] = value;
          delete expectedTextCells[gridField];
        } else {
          expectedTextCells[gridField] = value as string;
          delete expectedNumericCells[gridField];
        }
      }
    }

    const timeout = opts?.timeout ?? 30_000;

    if (opts?.expectedRowCount !== undefined) {
      await expect
        .poll(async () => this.rowByDescription(description).count(), {
          timeout,
        })
        .toBe(opts.expectedRowCount);
    } else {
      await expect
        .poll(async () => this.rowByDescription(description).count(), {
          timeout,
        })
        .toBeGreaterThan(0);
    }

    const textFields = Object.keys(expectedTextCells);
    const numericFields = Object.keys(expectedNumericCells);
    const allFields = [...textFields, ...numericFields];
    const expected: Record<string, string | number> = {
      ...expectedTextCells,
      ...expectedNumericCells,
    };

    await expect
      .poll(
        async () => {
          const snapshot = await this.getCellValuesForRow(description, allFields);
          if (snapshot === null) return null;
          const normalised: Record<string, string | number | null> = {};
          for (const field of textFields) {
            normalised[field] = snapshot[field];
          }
          for (const field of numericFields) {
            normalised[field] = parseGridNumber(snapshot[field]);
          }
          return normalised;
        },
        { timeout }
      )
      .toEqual(expected);

    if (opts?.expectedRowCount !== undefined) {
      if (opts.expectedRowCount === 1) {
        await this.expectExactlyOneRow(description);
      }
      return;
    }

    await this.expectExactlyOneRow(description);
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

  /**
   * Return the `length` cell value (as a number) for every row whose
   * `itemDescription` exactly matches `description`. Empty cells are
   * normalised to `0`.
   *
   * Uses a single `evaluateAll` browser pass to read both the description
   * and the length from the same row snapshot, eliminating the microtask-gap
   * race that sequential per-row awaits would introduce.
   */
  async getLengthsForDescription(description: string): Promise<number[]> {
    const rows = await this.grid.locator('.dx-data-row').evaluateAll((rowEls: Element[]) =>
      rowEls.map((row) => ({
        description: (row.querySelector('[data-test-field="itemDescription"]')?.textContent ?? '').trim(),
        value: (row.querySelector('[data-test-field="length"]')?.textContent ?? '').trim(),
      }))
    );
    return rows.filter((r) => r.description === description).map((r) => (r.value === '' ? 0 : Number(r.value)));
  }

  /**
   * Assert that every WBS column that IS rendered in the audit-trail grid
   * displays an empty cell for the row matching
   * `lineItem.itemDescription`.
   *
   * @remarks
   * Temporary stop-gap for specs that take off a line item without
   * assigning a WBS tag through the takeoff panel. Per the user
   * contract:
   *
   *   - WBS is a value chosen explicitly through the takeoff panel.
   *   - If the test never selects a WBS tag, the audit-trail row's
   *     WBS cells must render empty (whether or not the column
   *     itself exists in the grid).
   *
   * Two correctness facts we rely on:
   *
   *   1. **All six possible WBS columns use positional
   *      `data-test-field` values: `workBreakdown1` …
   *      `workBreakdown6`.** The user-visible column headers (e.g.
   *      "Phase", "Area", "System") are Transloco translations of
   *      tree names — they NEVER appear as `data-test-field`
   *      attributes. Confirmed by the corrected May 2026
   *      investigation in `audit-trail-fields.ts`.
   *   2. **WBS columns are dynamically created** from the
   *      estimate's `workBreakdownTreeList`. The set of columns
   *      that render in the grid depends on the seed estimate's
   *      tree subscription, which this test does not control
   *      explicitly. An earlier run of  found
   *      `workBreakdown2` rendering even though the seed estimate
   *      was believed to have an empty tree list — i.e. the
   *      "empty list → zero columns" expectation was empirically
   *      wrong. We therefore cannot pre-commit to a fixed set of
   *      present WBS columns and instead inspect which ones the
   *      grid actually rendered.
   *
   * Algorithm:
   *
   *   1. For each `workBreakdownN` (N = 1..6), count cells with
   *      that `data-test-field` attribute inside the grid.
   *      Zero cells means the column is absent from the grid →
   *      nothing to verify, skip.
   *   2. For every present column, snapshot the cell text for the
   *      target row and assert it equals `""` (the user-specified
   *      hard-coded expectation).
   *
   * If a future regression causes a present WBS column to
   * populate with a stale value (cache leak, default-tag insertion,
   * unintended saga that auto-tags), this assertion fires with a
   * column-by-column diff — surfacing the kind of bug
   * `verifyRowFromBackend` cannot catch (because `workBreakdownN`
   * is intentionally NOT in `BACKEND_TO_GRID_FIELD`; see the "Why
   * WBS columns are not in this map" block in
   * `audit-trail-fields.ts`).
   *
   * Delete this method (and its call sites) once full WBS coverage
   * is added — see the "What full WBS coverage would take" block
   * in `audit-trail-fields.ts`.
   *
   * ## API shape
   *
   * Accepts the full `IEstimateLineItem` (matching
   * {@link verifyRowFromBackend}) rather than a bare `description: string`
   * for two reasons:
   *
   *   1. **Type-system safety.** `IEstimateLineItem.itemDescription` is
   *      `string | undefined`. Accepting the full line-item lets the
   *      narrowing happen inside the method — callers do not have to
   *      assert the cast at the call site. Without this, every spec
   *      that called the method would need `created.itemDescription
   *      as string` or a manual guard, and a future refactor of the
   *      preceding `toBeTruthy()` check would silently propagate
   *      `undefined` (which `getCellValuesForRow` would conflate with
   *      a hydrating row → poll timeout, not a clear contract error).
   *   2. **Idiom consistency** with the sibling
   *      `verifyRowFromBackend(lineItem, opts)` shape — both validators
   *      that consume a create-POST response take the same parameter
   *      shape, so a future spec that adds a third WBS-aware check
   *      reuses the pattern.
   *
   * ## Default timeout rationale
   *
   * Callers SHOULD pass an explicit short timeout (5-10s is typical)
   * when this method runs immediately after `verifyRowFromBackend` —
   * by that point the grid has already polled to full row-equality,
   * so any structurally-correct WBS cell read should complete in
   * under a second. The 30s default is a conservative fallback for
   * callers that invoke this method in isolation (no prior gate);
   * in the typical post-`verifyRowFromBackend` call site it is
   * pessimistic and burns budget the parent test setTimeout could
   * use on earlier-step retries.
   *
   * @param lineItem - The `IEstimateLineItem` returned by the
   *   create-POST. `lineItem.itemDescription` is used to locate the
   *   target row; an internal guard throws when it is not a non-empty
   *   string.
   * @param opts - Optional overrides.
   * @param opts.timeout - Total poll timeout in ms (default 30 000)
   *   for the empty-cell assertion. The column-presence probe runs
   *   once without polling — the grid has already hydrated by the
   *   time this method runs in the typical post-verify call sequence.
   * @throws When `lineItem.itemDescription` is not a non-empty
   *   string, when any present WBS column's cell for the target row
   *   contains a non-empty value, or when row hydration times out.
   */
  async expectWbsCellsEmpty(lineItem: IEstimateLineItem, opts?: { timeout?: number }): Promise<void> {
    const description = lineItem.itemDescription;
    if (!description || typeof description !== 'string') {
      throw new Error(
        `expectWbsCellsEmpty: lineItem.itemDescription must be a non-empty ` +
          `string for row matching. Received: ${JSON.stringify(description)}. ` +
          `Full lineItem: ${JSON.stringify(lineItem)}`
      );
    }
    const timeout = opts?.timeout ?? 30_000;
    // Six positional dataField values cover every possible WBS column
    // the factory can produce — per finding (1) of the corrected
    // investigation, there are no semantic dataField names
    // (e.g. `phase`, `area`); those are header captions only.
    const wbsDataTestFields = [
      'workBreakdown1',
      'workBreakdown2',
      'workBreakdown3',
      'workBreakdown4',
      'workBreakdown5',
      'workBreakdown6',
    ];

    // Determine which WBS columns the grid actually rendered. We
    // intentionally do this WITHOUT polling: by the time this method
    // runs, `verifyRowFromBackend` has already gated on row existence
    // and asserted full cell equality, which means the grid's column
    // schema is stable. Polling here would mask a legitimate
    // structural-regression scenario (a previously-absent column
    // suddenly appearing) by treating it as transient.
    const presentFields: string[] = [];
    for (const field of wbsDataTestFields) {
      const count = await this.grid.locator(`[data-test-field="${field}"]`).count();
      if (count > 0) presentFields.push(field);
    }

    if (presentFields.length === 0) {
      // No WBS columns in the grid at all — nothing to verify.
      // This is the expected state for an estimate with no tree
      // subscriptions; the assertion succeeds vacuously.
      return;
    }

    // Hard-coded Expected per user contract: every present WBS
    // cell must be empty for the row matching `description` when
    // no WBS tag was selected during takeoff.
    const expected: Record<string, string> = {};
    for (const field of presentFields) expected[field] = '';

    await expect
      .poll(
        async () => {
          const snapshot = await this.getCellValuesForRow(description, presentFields);
          // null = row not hydrated yet OR a previously-present
          // column disappeared between presence probe and read.
          // The former is transient and resolves on retry; the
          // latter is a structural regression that surfaces as
          // `Received: null` once the timeout elapses.
          return snapshot;
        },
        { timeout }
      )
      .toEqual(expected);
  }

  /**
   * Assert that exactly one row in the audit-trail grid has the supplied
   * description.
   *
   * @remarks
   * Cardinality guard for {@link verifyRowFromBackend}. Without this
   * check, `findRowIndex` would silently return the first match — a
   * regression that takes off the same item twice would pass against
   * the first row even if the second row was wrong.
   *
   * Called **after** the existence gate (which polls until the row
   * appears), so duplicate-row failures surface as a clear "expected
   * exactly 1 row, found N" message rather than being swallowed by a
   * poll retry loop.
   *
   * @param description - Exact trimmed text the target row's
   *   `itemDescription` cell should match.
   * @throws When zero rows match (caller did not gate first) or when
   *   more than one row matches.
   */
  async expectExactlyOneRow(description: string): Promise<void> {
    const texts = await this.itemDescriptionCells.allInnerTexts();
    const matches = texts.filter((t) => t.trim() === description).length;
    if (matches !== 1) {
      throw new Error(
        `Expected exactly 1 audit-trail row with description ` +
          `"${description}", but found ${matches}. ` +
          `A non-1 cardinality usually means either the test ran ` +
          `without a clean fixture (a previous run's row persisted) ` +
          `or the takeoff committed twice. Investigate before retrying.`
      );
    }
  }

  /**
   * Materialise the assembly-detail row whose `itemDescription`
   * matches `description` by scrolling the grid until it enters the
   * rendered DOM. No-op if the row is already rendered.
   *
   * @remarks
   * Why this is needed
   *   The assembly detail grid runs DevExtreme's virtual scrolling
   *   (`scrolling.mode = 'virtual'` +
   *   `scrolling.rowRenderingMode = 'virtual'`; verified against
   *   `takeoff-audit-trail-assembly-detail-grid.component.ts:72-73`).
   *   Only rows currently in the viewport are present in the DOM;
   *   rows below the fold are not rendered until scrolled into
   *   view. Helpers that read text via `allInnerTexts()` would
   *   therefore see only the rendered subset and silently miss
   *   off-screen children — exactly the failure mode hit during
   *    headed validation, where the third child of a
   *   Meter-Socket assembly was below the fold and the cardinality
   *   guard reported "found 0" for a row that was actually in the
   *   dataset.
   *
   * Algorithm
   *   - Reset the grid's scrollable container to `scrollTop = 0`
   *     for a deterministic starting state (a previously-scrolled
   *     position from an earlier read would otherwise skew the
   *     search window).
   *   - Step down by ~200 px per iteration, re-checking the
   *     rendered description cells after each step.
   *   - Stop when the row appears in the rendered set OR when
   *     `scrollTop` stops advancing (we have hit the bottom of the
   *     scrollable content — the row genuinely is not in the
   *     dataset, and the caller's cardinality check will surface
   *     that as a clear "found 0" diagnostic).
   *
   *   The 50-iteration / ~10000 px cap is a defensive upper bound;
   *   for typical assemblies the row is found within the first
   *   couple of iterations or never (datasets are ≤100 rows and a
   *   single render pass covers ~15-20 rows).
   *
   * Trade-off — full-dataset duplicate detection
   *   This helper stops at the FIRST match. The cardinality check
   *   in {@link expectExactlyOneDetailRow} therefore detects
   *   duplicates only when both copies are co-located in the same
   *   render window (which is the common case — assemblies usually
   *   group identical components together). Full-dataset duplicate
   *   detection across virtualised pages would require reading
   *   from DevExtreme's data source via `evaluate()` and is
   *   tracked as a follow-up.
   *
   * @param description - Description text the target detail row's
   *   `itemDescription` cell must match (after whitespace
   *   normalisation; same rules as the snapshot helpers).
   */
  private async scrollAssemblyDetailRowIntoView(description: string): Promise<void> {
    // Wait for the detail grid to have AT LEAST ONE rendered row
    // before anything else. `expandRowByDescription` only waits for
    // the detail container to MOUNT — it explicitly does not wait
    // for the lazy `/v2/assemblylineitem/records/get-assembly-contents`
    // round-trip to populate the grid (see `expandRowByDescription`
    // JSDoc on the lazy-fetch contract). Without this gate, the
    // first child verification can race the API: the cardinality
    // helper reads `allInnerTexts()` from an empty DOM and reports
    // "found 0" against a row that is genuinely in the dataset.
    //
    // Fast-path: when rows are already present the poll's first
    // evaluation satisfies immediately and we move on without
    // sleeping. The 20s budget covers the worst-case dev-stack
    // latency observed during  development.
    await expect
      .poll(async () => this.assemblyDetailItemDescriptionCells.count(), {
        message:
          `[scrollAssemblyDetailRowIntoView] The assembly detail ` +
          `grid has no rendered description cells after waiting 20s. ` +
          `Either the expansion GET ` +
          `(/v2/assemblylineitem/records/get-assembly-contents) is ` +
          `still in flight beyond the budget, or the expanded line ` +
          `item is not an assembly (the master-detail factory ` +
          `dispatches to a TYPICAL detail grid for non-assembly rows, ` +
          `which has a different container id and would not match ` +
          `our scoped locator).`,
        timeout: 20_000,
      })
      .toBeGreaterThan(0);

    const normalize = AuditTrailGridPage.normalizeCellText;
    const normalizedExpected = normalize(description);

    const initial = await this.assemblyDetailItemDescriptionCells.allInnerTexts();
    if (initial.some((t) => normalize(t) === normalizedExpected)) return;

    const scrollable = this.assemblyDetailGrid.locator('.dx-scrollable-container').first();

    // Reset to top — a prior caller may have left the scrollable
    // at any offset; starting from a known position guarantees
    // every iteration sees a strictly-larger window of rows than
    // the previous one.
    await scrollable.evaluate((el: HTMLElement) => {
      el.scrollTop = 0;
    });
    // Let the initial repaint settle before the first read.
    await this.page.waitForTimeout(100);

    let lastScrollTop = -1;
    for (let i = 0; i < 50; i++) {
      const rendered = await this.assemblyDetailItemDescriptionCells.allInnerTexts();
      if (rendered.some((t) => normalize(t) === normalizedExpected)) return;

      const currentScrollTop = await scrollable.evaluate((el: HTMLElement) => {
        el.scrollTop += 200;
        return el.scrollTop;
      });

      // Scroll did not advance — we are at the bottom of the
      // scrollable content. The row is genuinely not in the
      // dataset (or its description does not match after
      // normalisation); let the caller's diagnostic surface that.
      if (currentScrollTop === lastScrollTop) return;
      lastScrollTop = currentScrollTop;

      // DevExtreme virtual scrolling repaints synchronously on
      // scroll events, but a short settle keeps the read stable
      // on slower machines / under tracing overhead.
      await this.page.waitForTimeout(100);
    }
  }

  /**
   * Verify the audit-trail row matching `lineItem.itemDescription` against
   * the create-POST response body, sourcing every Expected value
   * dynamically from `lineItem` itself.
   *
   * ## Rules
   *
   *   1. **Backend-driven Expected (text).** For every text-typed key in
   *      `BACKEND_TO_GRID_FIELD`, the Expected value is read from
   *      `lineItem` via {@link getDottedField}. When the resolved value
   *      is `undefined` or `null`, Expected becomes the empty string
   *      `""` — the grid renders null backend values as empty cells, so
   *      asserting empty actively verifies that contract instead of
   *      silently skipping the column. (Compare: the pre-refactor
   *      behaviour was to silently skip null values, which left a
   *      coverage hole for the `null → "empty cell"` rendering rule.)
   *   2. **Backend-driven Expected (numeric).** For every numeric-typed
   *      key in `BACKEND_TO_GRID_FIELD`, the Expected value is read the
   *      same way, but when the resolved value is `undefined` or `null`
   *      the column is **silently skipped**. We don't have empirical
   *      evidence yet that the grid renders `null` numeric backend
   *      values as `0` (vs `""`, `"0.00"`, currency-formatted zero,
   *      etc.). Until a probe-run confirms the rendering for a real
   *      `null`-numeric response, treat numeric null as "unverified"
   *      rather than risk a silent pass against an inferred zero.
   *   3. **Setup invariants.** Every entry in
   *      `SETUP_INVARIANT_EXPECTATIONS` is added to Expected as a
   *      literal. These cover columns the backend cannot supply because
   *      the UI applies a render-time transformation (e.g. `null`
   *      drawingId → `"No drawing"`) — i.e. the inverse of rule 1.
   *   4. **Per-call extra invariants.** `opts.extraInvariants` lets a
   *      caller assert columns whose Expected value is determined by
   *      the test setup but not present in the backend response. Use
   *      this for UI-translated columns whose value depends on a
   *      pre-search dropdown selection (e.g. `catalog: "Trade Service"`
   *      for  — the backend field carries the internal
   *      identifier `"TopazComponent"` while the grid renders the
   *      user-facing provider label set in the catalog-source
   *      dropdown). Per-call invariants OVERRIDE both the response
   *      value and the module-level invariants, because the caller is
   *      explicitly declaring "this is what should be in the cell".
   *   5. **Numeric normalisation.** Columns in `NUMERIC_GRID_FIELDS`
   *      are compared via `parseGridNumber` on the Actual side and
   *      `Number(...)` on the Expected side. Strings (including
   *      currency-prefixed values) become numbers; locale formatting
   *      is stripped automatically.
   *   6. **Cardinality.** After the cell-value poll succeeds, the
   *      validator asserts EXACTLY ONE row matches the description.
   *      Running cardinality on the settled grid closes the TOCTOU
   *      window that an "after-existence-gate, before-snapshot"
   *      cardinality check would leave open — `findRowIndex` would
   *      otherwise silently absorb a duplicate that landed during the
   *      polling window by returning the FIRST match index. Duplicate
   *      rows now surface as a hard error, never as a silent
   *      first-match pass.
   *   7. **Hydration.** Cell reads happen inside `expect.poll(...)`
   *      with a 30 s default timeout. The poll function returns `null`
   *      while the row is still hydrating (so the poll retries) and a
   *      `{ field: value }` snapshot once the row is present (so
   *      `toEqual` produces a column-by-column diff on mismatch).
   *
   * ## Diagnostic contract
   *
   * The failure path is strictly louder than the pre-refactor inline
   * `expect.poll(...).toEqual(...)`. The pre-refactor inline block
   * surfaced a `toEqual` diff against the hard-coded Expected. The
   * refactored validator does the same plus:
   *
   *   - Hard-throws on duplicate rows BEFORE the diff (the cardinality
   *     guard).
   *   - Skips numeric columns the backend doesn't supply, so the diff
   *     never contains a misleading `expected: undefined` entry that
   *     obscures a real mismatch elsewhere.
   *   - Actively verifies that null text-typed fields render empty,
   *     instead of silently dropping them.
   *
   * @param lineItem - The `IEstimateLineItem` returned by the
   *   create-POST. Source of every backend-derived Expected value.
   * @param opts - Optional overrides.
   * @param opts.timeout - Total poll timeout in ms (default 30 000).
   * @param opts.extraInvariants - Per-call grid-field → Expected-value
   *   overrides for columns the backend response cannot supply
   *   directly (UI-translated values, dropdown-derived values, etc.).
   *   The Expected is typed `string | number`; numeric fields must use
   *   numeric values to be normalised consistently with the backend
   *   path. Keys are grid `data-test-field` names (NOT backend field
   *   names). Entries here OVERRIDE both the response value (if any)
   *   and any matching `SETUP_INVARIANT_EXPECTATIONS` entry.
   * @throws When `lineItem.itemDescription` is empty (the row cannot
   *   be located), when more than one row matches, or when the cell
   *   snapshot does not match Expected within the timeout.
   */
  async verifyRowFromBackend(
    lineItem: IEstimateLineItem,
    opts?: {
      timeout?: number;
      extraInvariants?: Readonly<Record<string, string | number>>;
    }
  ): Promise<void> {
    const description = lineItem.itemDescription;
    if (!description || typeof description !== 'string') {
      throw new Error(
        `verifyRowFromBackend: lineItem.itemDescription must be a non-empty ` +
          `string for row matching. Received: ${JSON.stringify(description)}. ` +
          `Full lineItem: ${JSON.stringify(lineItem)}`
      );
    }

    return this.verifyRowWithFieldMap(
      description,
      (backendField) => getDottedField(lineItem, backendField),
      BACKEND_TO_GRID_FIELD,
      opts
    );
  }

  /**
   * Expand the audit-trail parent row whose `itemDescription` cell
   * exactly matches `description`. This clicks the DevExtreme
   * master-detail expand chevron (`.dx-command-expand`) on that row
   * and waits for the assembly detail grid container to mount.
   *
   * Flow under the hood (see 's spec doc for the full
   * write-up — the short version is):
   *   1. DevExtreme renders the chevron as the FIRST `<td>` of each
   *      data row with class `.dx-command-expand`. Clicking toggles
   *      the row's expanded state.
   *   2. The grid's `expandedRowTemplate` mounts a
   *      `<mep-takeoff-audit-trail-master-detail-factory>` which
   *      dispatches to `<mep-takeoff-audit-trail-assembly-detail-grid>`
   *      for assembly rows.
   *   3. The detail-grid component subscribes to
   *      `auditTrailExpandedRowDetails$`. If the parent has not yet
   *      been expanded in this session, the component dispatches
   *      `getAssemblyLineItemDetails` which fires a
   *      `GET .../v2/assemblylineitem/records/get-assembly-contents`
   *      against the platform.
   *   4. The GET response populates the detail grid's dataSource.
   *
   * Callers that want to verify against the API response should
   * register a `page.waitForResponse(...)` for the
   * `get-assembly-contents` GET BEFORE calling this method (the
   *  race-prevention pattern) — see the spec test for the
   * canonical predicate shape.
   *
   * Row resolution + uniqueness contract
   *   The previous implementation matched the description cell via
   *   `filter({ hasText })` (substring) and clicked `.first()`. That
   *   silently expanded the wrong row when a prefix collided (e.g. a
   *   stale "Foo" row from a failed prior run alongside the new
   *   "Foo bar" row, OR a duplicate left over because Commit fired
   *   twice). Reviewers flagged this as a behavioural risk because
   *   downstream child-grid assertions read the WRONG parent's
   *   children silently. We now:
   *     1. Hard-fail on `!== 1` rows via {@link expectExactlyOneRow}
   *        — exact-text cardinality, surfaces with a descriptive
   *        diagnostic instead of being absorbed by `.first()`.
   *     2. Resolve the cell via `findRowIndex` + `.nth(idx)` so the
   *        click targets the exact-match row, NOT the first
   *        substring-match row. (`itemDescriptionCells` and the
   *        grid's `.dx-data-row` traversal are in the same DOM
   *        order — DevExtreme renders one description cell per data
   *        row — so the index translates directly.)
   *   This is strictly stricter than before; any test that passed
   *   under the old behaviour with truly-unique descriptions still
   *   passes, while ambiguous cases now surface as hard errors.
   */
  async expandRowByDescription(description: string): Promise<void> {
    // Stage 1 — cardinality. Surfaces duplicate-row situations as a
    // clear diagnostic BEFORE we click anything, instead of silently
    // expanding the wrong row.
    await this.expectExactlyOneRow(description);

    // Stage 2 — resolve the cell by exact-match index. `findRowIndex`
    // returns the index into `itemDescriptionCells`, which is in the
    // same DOM order as `.dx-data-row`; we can therefore use the
    // index directly with `.nth(...)` on either locator. Using the
    // description cell (rather than `.dx-data-row.nth(idx)`) keeps
    // the xpath climb pattern that has been validated against
    // DevExtreme's fixed/main column tables.
    const rowIndex = await this.findRowIndex(description);
    if (rowIndex < 0) {
      // Defensive: expectExactlyOneRow above already proved exactly
      // one exact match exists. If we land here the grid changed
      // shape between the cardinality check and this read — surface
      // it loudly rather than swallowing.
      throw new Error(
        `[AuditTrailGridPage.expandRowByDescription] Internal consistency ` +
          `error: expectExactlyOneRow("${description}") passed but ` +
          `findRowIndex returned -1 on the immediate next read. The ` +
          `audit-trail grid is mutating between calls — investigate ` +
          `concurrent re-renders.`
      );
    }
    await this.expandAtIndex(rowIndex, 'expandRowByDescription');
  }

  /** Expands the DevExtreme master-detail row at the given 0-based index. */
  async expandRowByIndex(rowIndex: number): Promise<void> {
    if (rowIndex < 0) {
      throw new Error(`[AuditTrailGridPage.expandRowByIndex] rowIndex must be >= 0. Received: ${rowIndex}.`);
    }
    await this.expandAtIndex(rowIndex, 'expandRowByIndex');
  }

  /** Shared DevExtreme master-detail expand sequence used by both public expand methods. */
  private async expandAtIndex(rowIndex: number, context: string): Promise<void> {
    const targetCell = this.itemDescriptionCells.nth(rowIndex);
    const parentRow = targetCell.locator("xpath=ancestor::tr[contains(@class, 'dx-data-row')][1]");
    const expandCell = parentRow.locator('.dx-command-expand');
    await expect(expandCell, {
      message:
        `[AuditTrailGridPage.${context}] Could not find .dx-command-expand at row index ${rowIndex}. ` +
        `Either the row is not expandable (check masterDetail.enabled config) or ` +
        `DevExtreme renamed the command-cell class.`,
    }).toBeVisible({ timeout: 5_000 });
    await expandCell.click();
    await expect(this.assemblyDetailGrid, {
      message:
        `[AuditTrailGridPage.${context}] Assembly detail grid did not mount after expanding row ${rowIndex}. ` +
        `The expanded item may not be an assembly — the master-detail factory dispatches to a ` +
        `TYPICAL detail grid for non-assembly rows, which has a different container id.`,
    }).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Snapshot of every requested column's cell text for a row in the
   * EXPANDED assembly detail grid, matched by `description`.
   *
   * Same semantics as {@link getCellValuesForRow} (the parent-grid
   * helper), but scoped to `#takeoff-audit-trail-assembly-detail-grid-`
   * `container`. Returns `null` under the same two transient
   * conditions: row not yet matched, OR a requested column has fewer
   * cells than the matched row index. See the parent-grid helper's
   * JSDoc for the rationale on why returning `null` (rather than
   * empty string) is the safer choice for the caller's polling
   * loop.
   *
   * ## Virtual-scroll handling
   *
   * The detail grid is virtualised, so a row below the viewport is
   * not in the DOM. This method calls
   * {@link scrollAssemblyDetailRowIntoView} before reading so that
   * off-screen children are materialised first; without that step,
   * the helper would return `null` for any row that the API
   * expansion contained but the grid had not yet rendered. The
   * helper is idempotent — a no-op when the row is already
   * rendered.
   *
   * ## First-match contract (IMPORTANT)
   *
   * When more than one detail row has the same normalised
   * `itemDescription`, this method silently returns the FIRST match
   * and ignores any duplicates. That is safe for assemblies whose
   * components all have distinct descriptions, but it is a
   * silent-pass risk for assemblies with legitimately repeated
   * component names — a verifier loop iterating over N children
   * with the same description would read the same first row N times
   * and never validate the later rows.
   *
   * **For assemblies whose component list may contain duplicate
   * descriptions, callers must use {@link snapshotAllAssemblyDetailRows}
   * instead.** That helper returns every row in stable `aria-rowindex`
   * order, lets the caller pair rows against the API expansion's
   * children by position (not by description), and so handles
   * duplicate-description rows correctly without needing an
   * `nthOccurrence` parameter on this method.
   *
   * Why a sibling method instead of refactoring `getCellValuesForRow`
   * to accept a grid scope: the develop-branch
   * `AuditTrailGridPage` is consumed by  /
   *  with the parent-grid signature pinned. Adding a new
   * method keeps existing callers untouched while exposing the
   * detail-grid snapshot path for .
   */
  async getDetailRowCellValuesForRow(
    description: string,
    fields: readonly string[]
  ): Promise<Record<string, string> | null> {
    // Materialise the row first. The detail grid is virtualised
    // (`scrolling.mode = 'virtual'` +
    // `scrolling.rowRenderingMode = 'virtual'`; see
    // `takeoff-audit-trail-assembly-detail-grid.component.ts:72-73`),
    // so a row below the viewport is not in the DOM and would not
    // be visible to `allInnerTexts()`. Without this call, the helper
    // returns `null` for any off-screen child even when the API
    // expansion clearly contained it.
    //
    // The helper is a no-op when the row is already rendered, so
    // the additional cost is bounded for top-of-list lookups.
    await this.scrollAssemblyDetailRowIntoView(description);

    // Whitespace-normalised comparison. The platform's catalog text
    // sometimes carries a double-space (e.g. "NEMA  1") or an NBSP
    // (`\u00a0`) that the DOM either collapses (HTML rendering rules)
    // or normalises away in the grid template — so a strict
    // `.trim() ===` lookup misses rows that visually match the API
    // value. Collapsing runs of whitespace to a single space on
    // BOTH sides keeps the comparison "what a human reading the
    // cell would call equal" without masking real text differences.
    const normalize = AuditTrailGridPage.normalizeCellText;
    const normalizedExpected = normalize(description);
    const texts = await this.assemblyDetailItemDescriptionCells.allInnerTexts();
    const rowIndex = texts.findIndex((t) => normalize(t) === normalizedExpected);
    if (rowIndex < 0) return null;
    const snapshot: Record<string, string> = {};
    for (const field of fields) {
      const cellTexts = await this.assemblyDetailGrid.locator(`[data-test-field="${field}"]`).allInnerTexts();
      if (cellTexts.length === 0 || rowIndex >= cellTexts.length) {
        return null;
      }
      snapshot[field] = normalize(cellTexts[rowIndex]);
    }
    return snapshot;
  }

  /**
   * Stream every row in the expanded assembly detail grid into an
   * ordered list of `{ itemDescription, cells }` tuples, keyed by
   * `aria-rowindex` so the result is stable across virtual-scroll
   * windows and free of double-counting.
   *
   * @remarks
   * ## Why this exists — disambiguation by position, not by description
   *
   * The description-based helpers ({@link getDetailRowCellValuesForRow},
   * the now-removed `expectExactlyOneDetailRow`) silently collapsed
   * legitimate duplicate-description rows onto a single first-match
   * index. An assembly can validly contain two or more components
   * with identical `itemDescription` (e.g. two of the same connector
   * in one assembly), and the API expansion returns them as
   * independent children with distinct ids. The right way to pair
   * API children with detail rows is by POSITION — the API and the
   * grid both order children by the same `priceOrigin` sort, so
   * children at API index `i` correspond to the row at
   * `aria-rowindex = i + 1` (DevExtreme's `aria-rowindex` is 1-indexed
   * and includes the header rows; the data rows start at the first
   * data position).
   *
   * Returning the full ordered list lets the caller assert positional
   * cardinality (`snapshot.length === expansionChildren.length`)
   * once and then iterate the two lists in lockstep — duplicates
   * verify correctly without any `nthOccurrence` plumbing.
   *
   * ## Virtual-scroll handling
   *
   * The grid is virtualised (`scrolling.mode = 'virtual'` +
   * `rowRenderingMode = 'virtual'`; see
   * `takeoff-audit-trail-assembly-detail-grid.component.ts:72-73`),
   * so a single DOM read sees only the rows currently in the
   * viewport. This helper:
   *
   *   1. Polls until the grid has rendered AT LEAST ONE description
   *      cell (closes the lazy-fetch race —
   *      `expandRowByDescription` waits for the container to MOUNT,
   *      not for the `/get-assembly-contents` round-trip to
   *      populate it).
   *   2. Resets `scrollTop = 0` for a deterministic starting state.
   *   3. Sweeps the `.dx-scrollable-container` down by ~200 px per
   *      iteration, collecting every rendered row's `aria-rowindex`
   *      + per-field cell texts into a Map. The Map dedupes rows
   *      that appear in more than one rendered window during the
   *      sweep.
   *   4. Stops when `scrollTop` stops advancing (the bottom of the
   *      scrollable content). The 50-iteration / ~10 000 px upper
   *      bound is a defensive cap; assemblies have ≤100 components
   *      and a single render pass covers ~15-20 rows.
   *   5. Returns the Map sorted by `aria-rowindex` so position 0
   *      is the topmost data row in DOM (which corresponds to API
   *      child index 0 after the API/grid sort is reconciled).
   *
   * ## Whitespace normalisation
   *
   * Both `itemDescription` and every `cells[field]` value are passed
   * through {@link normalizeCellText} before return, matching the
   * normalisation rule the description-based helpers use. This lets
   * callers compare against the API record directly without having
   * to re-normalise.
   *
   * ## Selector contract — `aria-rowindex`
   *
   * Every `dx-data-row` in DevExtreme 25.x renders with an
   * `aria-rowindex` attribute that reflects the row's position in
   * the dataset (not in the rendered window). This attribute is
   * stable across scroll repaints — that's why we use it as the
   * Map key instead of, say, a per-iteration counter. If a future
   * DevExtreme version stops emitting `aria-rowindex`, this helper
   * fails closed (the Map ends up empty and the cardinality assert
   * in the caller will report a mismatch with a clear diagnostic).
   *
   * ## Field discovery is self-contained
   *
   * The helper auto-discovers every `[data-test-field]` attribute
   * value rendered on each row and includes it in the row's `cells`
   * map. Callers do not pre-supply a field list — the previous
   * iteration did, and that bypassed the verifier's readiness gate:
   * a discovery call made BEFORE the data-arrival gate fires
   * returns an incomplete set of column ids, the snapshot was
   * built against that incomplete set, and the verifier later read
   * `undefined` (rendered as `""`) for every "missing" column on
   * every row — a silent mis-pairing diagnosed only via a `cellText:
   * ""` diff. Doing discovery inside the helper, AFTER the data-
   * arrival poll has fired, removes that foot-gun.
   *
   * Callers can still narrow the verified set by passing a `skipFields`
   * set to `verifyRowAgainstApi` (the existing per-call filter):
   * the snapshot retains every field, and the verifier skips the
   * ones it has been told to ignore. This keeps the snapshot
   * helper a stable artefact independent of the caller's
   * column-skip taste.
   *
   * @returns Ordered list of detail rows. Each row's `cells` map
   *   contains every `data-test-field` rendered on that row. Empty
   *   array when the grid has no data rows (the cardinality check
   *   in the caller will then fail with "API returned N, DOM
   *   rendered 0").
   */
  async snapshotAllAssemblyDetailRows(): Promise<
    ReadonlyArray<{
      readonly itemDescription: string;
      readonly cells: Readonly<Record<string, string>>;
    }>
  > {
    await expect
      .poll(async () => this.assemblyDetailItemDescriptionCells.count(), {
        message:
          `[snapshotAllAssemblyDetailRows] The assembly detail ` +
          `grid has no rendered description cells after waiting 20s. ` +
          `Either the expansion GET ` +
          `(/v2/assemblylineitem/records/get-assembly-contents) is ` +
          `still in flight beyond the budget, or the expanded line ` +
          `item is not an assembly (the master-detail factory ` +
          `dispatches to a TYPICAL detail grid for non-assembly rows, ` +
          `which has a different container id and would not match ` +
          `our scoped locator).`,
        timeout: 20_000,
      })
      .toBeGreaterThan(0);

    const scrollable = this.assemblyDetailGrid.locator('.dx-scrollable-container').first();

    await scrollable.evaluate((el: HTMLElement) => {
      el.scrollTop = 0;
    });
    await this.page.waitForTimeout(100);

    type RawRow = {
      ariaIdx: number;
      itemDescription: string;
      cells: Record<string, string>;
    };
    const collected = new Map<number, RawRow>();

    let lastScrollTop = -1;
    for (let i = 0; i < 50; i++) {
      const visible: RawRow[] = await this.assemblyDetailRows.evaluateAll((rows) => {
        return rows.map((row) => {
          const ariaAttr = (row as HTMLElement).getAttribute('aria-rowindex');
          const ariaIdx = ariaAttr ? parseInt(ariaAttr, 10) : -1;
          const descEl = (row as HTMLElement).querySelector('[data-test-field="itemDescription"]');
          const itemDescription = descEl?.textContent ?? '';

          // Auto-discover every data-test-field rendered on this
          // row. Each unique attribute value is one column; the
          // cell's text is the column's value for this row.
          const cells: Record<string, string> = {};
          const fieldEls = (row as HTMLElement).querySelectorAll('[data-test-field]');
          fieldEls.forEach((el) => {
            const f = (el as HTMLElement).getAttribute('data-test-field');
            if (f !== null && !(f in cells)) {
              cells[f] = el.textContent ?? '';
            }
          });
          return { ariaIdx, itemDescription, cells };
        });
      });

      for (const v of visible) {
        if (v.ariaIdx > 0 && !collected.has(v.ariaIdx)) {
          collected.set(v.ariaIdx, v);
        }
      }

      const currentScrollTop = await scrollable.evaluate((el: HTMLElement) => {
        el.scrollTop += 200;
        return el.scrollTop;
      });

      if (currentScrollTop === lastScrollTop) break;
      lastScrollTop = currentScrollTop;

      await this.page.waitForTimeout(100);
    }

    const normalize = AuditTrailGridPage.normalizeCellText;
    return Array.from(collected.entries())
      .sort(([a], [b]) => a - b)
      .map(([, raw]) => {
        const normCells: Record<string, string> = {};
        for (const [f, v] of Object.entries(raw.cells)) {
          normCells[f] = normalize(v);
        }
        return {
          itemDescription: normalize(raw.itemDescription),
          cells: normCells,
        };
      });
  }

  /**
   * Collapse-runs-of-whitespace + trim normaliser used by the detail-
   * grid snapshot helpers. Exposed `static` so callers (the spec)
   * can apply the SAME normalisation to the expected values they
   * derive from the API response — otherwise an API value with a
   * double-space would never match a DOM value with a single-space,
   * even though the helper itself normalises the actual side.
   * Replaces NBSP (`\u00a0`) and any other whitespace with a single
   * regular space, then trims.
   *
   * Delegates to the exported {@link normalizeCellTextUtil} from
   * `audit-trail-assertions.ts` — that module is the canonical source.
   */
  static normalizeCellText(value: string): string {
    return normalizeCellTextUtil(value);
  }

  /**
   * Backward DOM scan over `.dx-data-row` elements using a single atomic
   * `evaluateAll` browser pass (no TOCTOU gap between field reads).
   * Returns the index of the last (newest) row matching all fields in
   * `fingerprint`, or `-1` if no row matches.
   *
   * Use inside `expect.poll()` to retry until the row materialises:
   * ```typescript
   * let parentRowIndex = -1;
   * await expect
   *   .poll(async () => { parentRowIndex = await auditTrail.findParentRowIndex(fp); return parentRowIndex; })
   *   .toBeGreaterThanOrEqual(0);
   * ```
   */
  async findParentRowIndex(fingerprint: ParentRowFingerprint): Promise<number> {
    const rows = await this.grid.locator('.dx-data-row').evaluateAll((rowEls: Element[]) =>
      rowEls.map((row) => ({
        description: (row.querySelector('[data-test-field="itemDescription"]')?.textContent ?? '').trim(),
        catalog: (row.querySelector('[data-test-field="catalog"]')?.textContent ?? '').trim(),
        count: (row.querySelector('[data-test-field="count"]')?.textContent ?? '').trim(),
        drawingId: (row.querySelector('[data-test-field="drawingId"]')?.textContent ?? '').trim(),
        length: (row.querySelector('[data-test-field="length"]')?.textContent ?? '').trim(),
      }))
    );

    for (let i = rows.length - 1; i >= 0; i--) {
      const description = AuditTrailGridPage.normalizeCellText(rows[i].description);
      const catalog = AuditTrailGridPage.normalizeCellText(rows[i].catalog);
      const drawingId = AuditTrailGridPage.normalizeCellText(rows[i].drawingId);
      const count = rows[i].count === '' ? 0 : Number(rows[i].count.replace(/,/g, ''));
      const lengthVal = rows[i].length === '' ? 0 : Number(rows[i].length.replace(/,/g, ''));

      const descriptionMatch = description === AuditTrailGridPage.normalizeCellText(fingerprint.description);
      const catalogMatch = catalog === fingerprint.catalog;
      const countMatch = Number.isFinite(count) && count === fingerprint.count;
      const drawingMatch = !fingerprint.requiresDrawing || (drawingId !== '' && drawingId !== 'No drawing');
      const lengthMatch = !fingerprint.requiresLength || (Number.isFinite(lengthVal) && lengthVal > 0);

      if (descriptionMatch && catalogMatch && countMatch && drawingMatch && lengthMatch) return i;
    }
    return -1;
  }

  /**
   * Auto-discover the set of `data-test-field` attribute values
   * currently rendered in the given grid scope (`"parent"` =
   * `#auditTrailGrid`, `"detail"` =
   * `#takeoff-audit-trail-assembly-detail-grid-container`). Each
   * unique attribute value corresponds to one VISIBLE column in the
   * grid.
   *
   * Used by 's dynamic row verifier: instead of curating a
   * field list per spec, the verifier discovers the live column set
   * and asserts every cell against the API record. This trades a
   * tiny POM utility for a much larger coverage area on every
   * audit-trail-row test.
   *
   * Implementation notes
   *   - The discovery is a single `evaluate()` round-trip; cheap.
   *   - DevExtreme renders cells for all visible columns on every
   *     row (no per-row column variance), so a Set across the grid
   *     gives us the canonical field list.
   *   - Columns marked `visible: false` in the grid config are NOT
   *     materialised into cells (DevExtreme skips them entirely), so
   *     they naturally drop out — no extra filtering needed.
   *   - DevExtreme renders header rows AND data rows with the same
   *     `[data-test-field]` attribute. That's fine — we only want
   *     the set of unique values.
   */
  async getAllVisibleFieldsForGrid(scope: 'parent' | 'detail'): Promise<string[]> {
    const root = scope === 'parent' ? this.grid : this.assemblyDetailGrid;
    return root.evaluate((rootEl: Element) => {
      const fields = new Set<string>();
      rootEl.querySelectorAll('[data-test-field]').forEach((el) => {
        const f = el.getAttribute('data-test-field');
        if (f) fields.add(f);
      });
      return Array.from(fields);
    });
  }

  /**
   * Tick the row-selector checkbox on the audit-trail row whose
   * `itemDescription` cell matches `description`.
   *
   * Why this targets the leftmost selector cell, not the row body
   *   The audit-trail grid's selection is configured with
   *   `mode: 'multiple'`, `showRowSelector: true`,
   *   `showCheckBoxesMode: 'onClick'` (verified against
   *   `takeoff-audit-trail-grid.component.spec.ts:667-670`). Clicking a
   *   data cell only enters cell-edit mode for editable columns
   *   (`editing.mode = 'cell'` per
   *   `takeoff-audit-trail-grid.component.ts:233`); selection happens
   *   exclusively through the leftmost `.dx-command-select` checkbox
   *   cell. Targeting the command cell makes the call deterministic
   *   regardless of which column the row's description sits under.
   *
   * Substring match
   *   We use {@link rowByDescription}'s substring semantics so the
   *   helper composes naturally with the description-substring poll
   *   {@link verifyRowFromBackend} performs. The caller is expected to
   *   pass a description unique to a single row at the call site —
   *   typical usage pairs this with a fresh fixture-suffixed
   *   description from `sharedTakeoffEstimate`.
   *
   * @param description - Substring (or exact text) of the target row's
   *   `itemDescription` cell.
   */
  async selectRowByDescription(description: string): Promise<void> {
    // Locator strategy
    //   `.dx-data-row` + `hasText: description` resolves the row via its
    //   own `textContent` rather than chaining `filter({ has: <cell> })`.
    //   The chained variant proved brittle in practice — DevExtreme
    //   sometimes splits the description cell across the main and fixed
    //   column tables, so the row that owns the leftmost
    //   `.dx-command-select` cell is not always the structural ancestor
    //   of the `data-test-field="itemDescription"` cell that
    //   `rowByDescription` resolves. Walking by `hasText` finds the
    //   correct row in both DevExtreme layouts.
    const row = this.grid.locator('.dx-data-row').filter({ hasText: description });
    await expect(row, {
      message:
        `Could not find an audit-trail row whose textContent includes ` +
        `"${description}". The row must exist before it can be selected ` +
        `— verify the takeoff actually committed (poll on row count ` +
        `delta first).`,
    }).toBeVisible({ timeout: 15_000 });

    // `.first()` keeps the chain strict-mode safe in the rare case the
    // user pairs a deliberately-non-unique description with this helper.
    await row.first().locator('.dx-command-select').first().click();
  }

  /**
   * Select the first visible data row in the audit-trail grid.
   *
   * Useful in flows where duplicate descriptions are expected and the
   * test intentionally targets the first rendered row.
   */
  async selectFirstRow(): Promise<void> {
    const firstRow = this.grid.locator('.dx-data-row').first();
    await expect(firstRow, {
      message:
        'Could not find any audit-trail data row to select. Ensure the ' +
        'takeoff has completed and the grid has rendered rows first.',
    }).toBeVisible({ timeout: 15_000 });

    await firstRow.locator('.dx-command-select').first().click();
  }

  /**
   * Click the audit-trail grid's left-toolbar **Edit** button — opens
   * the Edit Takeoff Assembly modal for the currently-selected row.
   *
   * Button identification
   *   The toolbar item is registered with
   *   `getLeftEditToolbarItem({ id: 'editAssemblyDesignationOrTypical', … })`
   *   in `takeoff-audit-trail-grid.component.ts:346`. The shared
   *   toolbar template renders the action as
   *   `<button id="{{ action.id }}" class="…ticons-edit action-icon">`
   *   inside `<div id="editContainer">` — verified against
   *   `libs/shared/user-interface/mep-toolbar/src/lib/components/`
   *   `mep-toolbar/templates/toolbar-templates.component.html:29-46`.
   *   The id is therefore exactly the value the audit-trail grid
   *   passed (`editAssemblyDesignationOrTypical`), and we anchor on
   *   it rather than the `ticons-edit` class — the icon font class
   *   ships across multiple edit buttons elsewhere on the page.
   *
   * The button is gated by `disableItem$` on the toolbar item, which
   * the audit-trail grid feeds from
   * `toolbarHelper.isEditButtonDisabled(rows)` — i.e. a row must be
   * selected (via {@link selectRowByDescription}) AND the row must
   * be eligible for in-place edit (not a typical, not a designation
   * that requires the unable-to-edit popup, etc.). We assert it is
   * enabled BEFORE clicking so a failure surfaces the gate rather
   * than a generic "click timed out".
   *
   * Returns the {@link AssemblyTakeoffPanelPage} POM whose
   * readiness probe has already resolved — the modal opens as the
   * same `<mep-assembly-takeoff-panel id="assemblyTakeoffPanel">`
   * the takeoff flow uses, just with `[isEditMode]="true"` (see
   * `libs/hcui/takeoff/assemblies/feature/src/lib/components/`
   * `edit-assembly-panel/edit-assembly-panel.component.html:1-12`).
   * Callers can therefore drive `fillCount` / `clickCommit` on
   * the returned POM exactly as they would for a create flow.
   */
  async clickEditAssembly(): Promise<AssemblyTakeoffPanelPage> {
    const editButton = this.page.locator('#editAssemblyDesignationOrTypical');
    await expect(editButton, {
      message:
        'Audit-trail Edit toolbar button never enabled. The toolbar gates ' +
        'the button on `isEditButtonDisabled(selectedRows)` — a row must ' +
        'be selected (via the leftmost row-selector cell) AND it must be ' +
        'an editable assembly row (not a typical / not a designation that ' +
        'requires the unable-to-edit popup). Select a row via ' +
        'selectRowByDescription() before calling clickEditAssembly().',
    }).toBeEnabled({ timeout: 10_000 });
    await editButton.click();

    const panel = new AssemblyTakeoffPanelPage(this.page);
    await panel.expectVisible();
    return panel;
  }

  /**
   * Verify the audit-trail row after a replace operation, driven by the
   * **replace-POST request payload** (`replacementComponent`).
   *
   * @remarks
   * The replace endpoint returns an empty body, so this method accepts the
   * raw `replacementComponent` object from the request payload directly
   * (typed as `Record<string, unknown>`) instead of the `IEstimateLineItem`
   * response shape that {@link verifyRowFromBackend} expects.
   *
   * The field mapping differences are encapsulated in
   * {@link BACKEND_TO_GRID_FIELD_AFTER_REPLACE} — callers do not need to
   * reshape the payload before calling this method.
   *
   * All other behaviour (existence gate, snapshot poll, cardinality check,
   * numeric normalisation, extra invariants) is identical to
   * {@link verifyRowFromBackend}.
   *
   * @param payload - The `replacementComponent` object from the replace
   *   request payload. Must include `itemDescription` for row matching.
   * @param opts - Same optional overrides as {@link verifyRowFromBackend}.
   */
  async verifyRowAfterReplace(
    payload: Record<string, unknown>,
    opts?: {
      timeout?: number;
      expectedCount?: number;
      expectedRowCount?: number;
      expectedReplaceCount?: number;
      normalizedOriginalDescription?: string;
      auditRowsFetcher?: () => Promise<ReadonlyArray<Record<string, unknown>>>;
      extraInvariants?: Readonly<Record<string, string | number>>;
    }
  ): Promise<void> {
    const description = payload['itemDescription'];
    if (!description || typeof description !== 'string') {
      throw new Error(
        `verifyRowAfterReplace: payload.itemDescription must be a non-empty ` +
          `string for row matching. Received: ${JSON.stringify(description)}. ` +
          `Full payload: ${JSON.stringify(payload)}`
      );
    }

    const mergedExtraInvariants = {
      ...(opts?.extraInvariants ?? {}),
      ...(opts?.expectedCount !== undefined ? { count: opts.expectedCount } : {}),
    };

    await this.verifyRowWithFieldMap(
      String(description),
      (backendField) => payload[backendField],
      BACKEND_TO_GRID_FIELD_AFTER_REPLACE,
      {
        timeout: opts?.timeout,
        expectedRowCount: opts?.expectedRowCount,
        extraInvariants: mergedExtraInvariants,
      }
    );

    if (!opts?.auditRowsFetcher) return;

    if (opts.expectedCount === undefined || !Number.isFinite(Number(opts.expectedCount))) {
      throw new Error(
        `verifyRowAfterReplace: expectedCount must be a finite number when auditRowsFetcher is provided. ` +
          `Received: ${JSON.stringify(opts.expectedCount)}`
      );
    }

    if (!opts.normalizedOriginalDescription || typeof opts.normalizedOriginalDescription !== 'string') {
      throw new Error(
        `verifyRowAfterReplace: normalizedOriginalDescription must be a non-empty string when auditRowsFetcher is provided. ` +
          `Received: ${JSON.stringify(opts.normalizedOriginalDescription)}`
      );
    }

    const expectedReplaceCount =
      opts.expectedReplaceCount !== undefined ? opts.expectedReplaceCount : opts.expectedRowCount;

    if (!Number.isInteger(expectedReplaceCount) || Number(expectedReplaceCount) < 1) {
      throw new Error(
        `verifyRowAfterReplace: expectedReplaceCount (or expectedRowCount) must be a positive integer when auditRowsFetcher is provided. ` +
          `Received expectedReplaceCount=${JSON.stringify(opts.expectedReplaceCount)}, expectedRowCount=${JSON.stringify(
            opts.expectedRowCount
          )}`
      );
    }

    const normalizedReplacementDescription = AuditTrailGridPage.normalizeCellText(String(description));

    await expect
      .poll(
        async () => {
          const rows = await opts.auditRowsFetcher!();

          const replacedRows = rows.filter((item) => {
            if (typeof item['itemDescription'] !== 'string') return false;
            return (
              AuditTrailGridPage.normalizeCellText(String(item['itemDescription'])) === normalizedReplacementDescription
            );
          });

          const oldRows = rows.filter((item) => {
            if (typeof item['itemDescription'] !== 'string') return false;
            return (
              AuditTrailGridPage.normalizeCellText(String(item['itemDescription'])) ===
              opts.normalizedOriginalDescription
            );
          });

          return {
            replacedCount: replacedRows.length,
            oldCount: oldRows.length,
            allReplacedAreCountBased: replacedRows.every(
              (r) =>
                typeof r['measureType'] === 'string' &&
                AuditTrailGridPage.normalizeCellText(String(r['measureType'])).toLowerCase().includes('count')
            ),
            allReplacedHaveExpectedCount: replacedRows.every((r) => Number(r['quantity']) === opts.expectedCount),
          };
        },
        { timeout: opts.timeout ?? 30_000 }
      )
      .toEqual({
        replacedCount: expectedReplaceCount,
        oldCount: 0,
        allReplacedAreCountBased: true,
        allReplacedHaveExpectedCount: true,
      });
  }

  async clickReplaceItem(): Promise<ReplaceItemPanelPage> {
    const replaceButton = this.page.locator('#replace');
    await expect(replaceButton, {
      message:
        'Audit-trail Replace toolbar button never enabled. The toolbar gates ' +
        'the button on `isReplaceButtonDisabled(selectedRows)` — a row must ' +
        'be selected (via the leftmost row-selector cell) AND it must be ' +
        'a replaceable item row. Select a row via ' +
        'selectRowByDescription() before calling clickReplaceItem().',
    }).toBeEnabled({ timeout: 10_000 });
    await replaceButton.click();

    const panel = new ReplaceItemPanelPage(this.page);
    await panel.expectVisible();
    return panel;
  }
}
