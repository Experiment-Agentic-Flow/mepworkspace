/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '../fixtures/index';
import type { IEstimateLineItem } from '../core/configuration/types';

/**
 * Structural type that matches AuditTrailGridPage without importing it,
 * keeping this utility free of circular-import risk.
 */
export type AuditTrailGridLike = {
  readonly grid: {
    locator: (selector: string) => {
      evaluateAll: <TArg, TResult>(
        pageFunction: (elements: Element[], arg: TArg) => TResult,
        arg: TArg
      ) => Promise<TResult>;
    };
  };
  getCellValuesForRow: (description: string, fields: readonly string[]) => Promise<Record<string, string> | null>;
  getAllVisibleFieldsForGrid: (scope: 'parent' | 'detail') => Promise<string[]>;
  getDetailRowCellValuesForRow: (
    description: string,
    fields: readonly string[]
  ) => Promise<Record<string, string> | null>;
  snapshotAllAssemblyDetailRows: () => Promise<
    ReadonlyArray<{
      readonly itemDescription: string;
      readonly cells: Readonly<Record<string, string>>;
    }>
  >;
  expandRowByDescription: (description: string) => Promise<void>;
};

/**
 * The numeric audit-trail fields that {@link assertRowFieldValuesForDescription}
 * may query. Kept as a union rather than plain `string` to provide
 * compile-time safety at every call site and prevent silent DOMExceptions
 * from CSS-special characters being interpolated into the querySelector.
 * Extend this union when a new numeric field is introduced to the grid.
 */
export type AuditTrailNumericField = 'count' | 'length';

/**
 * The text audit-trail fields that {@link assertRowTextValuesForDescription}
 * may query. Mirrors {@link AuditTrailNumericField} for compile-time safety.
 * Extend this union when a new text field is introduced to the grid.
 */
export type AuditTrailTextField = 'origin' | 'drawingId';

/**
 * Cell expectations for a single audit-trail row, split by type so the
 * normalisation logic mirrors `verifyRowFromBackend`'s shape (numeric
 * cells normalise empty → 0; text cells compare verbatim).
 */
export interface AuditTrailRowExpectation {
  readonly text: Readonly<Record<string, string>>;
  readonly numeric: Readonly<Record<string, number>>;
}

/**
 * Assert that the **single** audit-trail row matching `description`
 * carries the expected cell values. Polls until the snapshot matches.
 *
 * Caller contract: description must match exactly one row at call time.
 * For the 2-row case after re-takeoff use
 * {@link assertRowFieldValuesForDescription}.
 */
export async function assertSingleAuditRowMatches(
  auditTrail: AuditTrailGridLike,
  description: string,
  expected: AuditTrailRowExpectation
): Promise<void> {
  const textFields = Object.keys(expected.text);
  const numericFields = Object.keys(expected.numeric);
  const allFields = [...textFields, ...numericFields];

  await expect
    .poll(
      async () => {
        const snapshot = await auditTrail.getCellValuesForRow(description, allFields);
        if (snapshot === null) return null;

        const normalised: Record<string, string | number> = {};
        for (const field of textFields) {
          normalised[field] = snapshot[field];
        }
        for (const field of numericFields) {
          // Empty cell normalises to 0 (mirrors the contract HON-38253 /
          // HON-38322 / HON-38340 use).
          normalised[field] = snapshot[field] === '' ? 0 : Number(snapshot[field]);
        }
        return normalised;
      },
      { timeout: 60_000 }
    )
    .toEqual({ ...expected.text, ...expected.numeric });
}

/**
 * Assert that the set of numeric values in `fieldName` across every
 * audit-trail row matching `description` equals `expectedValues`
 * (order-independent). Used after a re-takeoff commit, when the
 * description matches two rows — the edited seed and the freshly
 * created re-takeoff — and the test needs to prove the right value
 * landed on each row. Pass `"count"` for HON-38421 or `"length"` for
 * HON-38422.
 *
 * Order-independent comparison
 *   The audit-trail's row ordering is the orchestrator's responsibility
 *   (currently descending by `lastUpdatedDate`, but the spec does not
 *   want to couple to that contract). Both sides are sorted ascending
 *   before the equality check, so a future server-side reordering does
 *   not flake this assertion as long as the multiset of values still
 *   matches.
 *
 * Per-row atomic read
 *   We iterate `.dx-data-row` and read both
 *   `[data-test-field="itemDescription"]` and
 *   `[data-test-field="${fieldName}"]` from the SAME row inside a single
 *   `evaluateAll` browser pass. A naive zip of two independent
 *   `allInnerTexts()` calls would leave a Playwright microtask gap
 *   between the description read and the value read — if DevExtreme
 *   re-renders the grid in that gap (background refresh, virtualization
 *   tick, change-detection cycle, SignalR push), the row at index `i`
 *   in the description list may no longer correspond to the row at
 *   index `i` in the value list. Atomic per-row reads close that
 *   window: every `(description, value)` pair always comes from the
 *   same DOM snapshot of the same row.
 *
 * DevExtreme column-fix note
 *   This grid does not currently fix any columns, so each logical row
 *   maps to exactly one `.dx-data-row`. If the audit-trail grid ever
 *   adopts pinned columns (left- or right-fixed), each logical row
 *   would render as TWO sibling `.dx-data-row` elements — one per
 *   table — and `row.querySelector(...)` for a cell living in the
 *   other table would return null. In that case re-key the
 *   `evaluateAll` by `aria-rowindex` (a logical id stable across
 *   tables) and merge the two halves before reading.
 */
export async function assertRowFieldValuesForDescription(
  auditTrail: AuditTrailGridLike,
  description: string,
  fieldName: AuditTrailNumericField,
  expectedValues: readonly number[]
): Promise<void> {
  const sortedExpected = [...expectedValues].sort((a, b) => a - b);

  await expect
    .poll(
      async () => {
        const rows = await auditTrail.grid.locator('.dx-data-row').evaluateAll(
          (rowEls: Element[], targetField: string) =>
            rowEls.map((row: Element) => ({
              description: (row.querySelector('[data-test-field="itemDescription"]')?.textContent ?? '').trim(),
              value: (row.querySelector(`[data-test-field="${targetField}"]`)?.textContent ?? '').trim(),
            })),
          fieldName
        );

        const matchingValues: number[] = [];
        for (const row of rows) {
          if (row.description === description) {
            matchingValues.push(row.value === '' ? 0 : Number(row.value));
          }
        }
        // Return a sentinel that carries both the row count and the
        // sorted values.  If fieldName is a typo the querySelector finds
        // nothing, all values normalise to 0, and the assertion fails
        // with a clear message showing found=N / values=[0…] vs the
        // expected count and values — rather than a cryptic [0,0]≠[10,20].
        return {
          found: matchingValues.length,
          values: matchingValues.sort((a, b) => a - b),
        };
      },
      { timeout: 60_000 }
    )
    .toEqual({ found: sortedExpected.length, values: sortedExpected });
}

/**
 * Assert that the set of text values in `fieldName` across every
 * audit-trail row matching `description` equals `expectedValues`
 * (order-independent). Used after a re-takeoff commit alongside
 * {@link assertRowFieldValuesForDescription} to verify that text
 * fields such as `origin` and `drawingId` are correct across both
 * the edited seed row and the freshly created re-takeoff row.
 *
 * Order-independent comparison
 *   Both sides are sorted ascending (lexicographic) before the
 *   equality check, so a future server-side reordering of the
 *   audit-trail grid does not flake this assertion as long as the
 *   multiset of values still matches.
 *
 * Per-row atomic read
 *   Uses the same single `evaluateAll` browser pass as
 *   {@link assertRowFieldValuesForDescription} — description and
 *   value are read from the SAME row in the same DOM snapshot,
 *   eliminating the Playwright microtask gap that a naive double
 *   `allInnerTexts()` would introduce.
 */
export async function assertRowTextValuesForDescription(
  auditTrail: AuditTrailGridLike,
  description: string,
  fieldName: AuditTrailTextField,
  expectedValues: readonly string[]
): Promise<void> {
  const sortedExpected = [...expectedValues].sort();

  await expect
    .poll(
      async () => {
        const rows = await auditTrail.grid.locator('.dx-data-row').evaluateAll(
          (rowEls: Element[], targetField: string) =>
            rowEls.map((row: Element) => ({
              description: (row.querySelector('[data-test-field="itemDescription"]')?.textContent ?? '').trim(),
              value: (row.querySelector(`[data-test-field="${targetField}"]`)?.textContent ?? '').trim(),
            })),
          fieldName
        );

        const matchingValues: string[] = [];
        for (const row of rows) {
          if (row.description === description) {
            matchingValues.push(row.value);
          }
        }
        return {
          found: matchingValues.length,
          values: matchingValues.sort(),
        };
      },
      { timeout: 60_000 }
    )
    .toEqual({ found: sortedExpected.length, values: sortedExpected });
}

/* ─── Dynamic audit-trail row verifier ──────────────────────────────────────
 * Shared implementation used by graphical-assembly-takeoff.spec.ts,
 * trimble-assemblies-drilldown-takeoff.spec.ts, and
 * graphical-assemblies-drilldown-takeoff.spec.ts.
 *
 * Discovers every rendered `data-test-field`, looks up each value on the
 * API record (top-level or dot-path), and applies a type-aware comparison.
 * ─────────────────────────────────────────────────────────────────────────── */

/**
 * Whitespace-normalised comparison helper. Canonical single source of truth
 * for the `value.replace(/\s+/g, " ").trim()` contract.
 * `AuditTrailGridPage.normalizeCellText` delegates here — import this
 * function directly rather than reaching into the page object.
 */
export function normalizeCellText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

/**
 * Maximum absolute difference tolerated when comparing an API numeric value
 * to a grid cell's parsed number. Applied in both {@link verifyRowAgainstApi}
 * and {@link looksLikeNullOrZero} so a single change here adjusts the
 * entire module's numeric tolerance contract.
 */
const NUMERIC_TOLERANCE = 0.005;

/** Comparison diff entry produced by {@link verifyRowAgainstApi}. */
export interface FieldDiff {
  readonly field: string;
  readonly apiValue: unknown;
  readonly cellText: string;
  readonly reason: string;
}

/** Walk a dot-path into a record, returning `undefined` on any miss. */
function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc == null || typeof acc !== 'object') return undefined;
    return (acc as Record<string, unknown>)[key];
  }, obj);
}

/**
 * Flatten a (possibly nested) object into a dot-path map. Arrays and
 * `null` are stored as-is at their path.
 */
function flattenApiObject(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const visit = (value: unknown, prefix: string): void => {
    if (value == null || typeof value !== 'object' || Array.isArray(value)) {
      if (prefix !== '') out[prefix] = value;
      return;
    }
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      visit(v, prefix === '' ? k : `${prefix}.${k}`);
    }
  };
  visit(obj, '');
  return out;
}

/**
 * Returns `true` for `""`, `"0"`, `"0.00"`, `"0,00"`, etc. — absorbs the
 * difference between "the API said null" and "the UI rendered numeric zero".
 */
function looksLikeNullOrZero(text: string): boolean {
  if (text === '') return true;
  const stripped = text.replace(/,/g, '');
  const num = Number(stripped);
  return Number.isFinite(num) && Math.abs(num) < NUMERIC_TOLERANCE;
}

/** Options accepted by {@link verifyRowAgainstApi}. */
export interface DynamicVerifyOpts {
  readonly auditTrail: AuditTrailGridLike;
  readonly apiRecord: Record<string, unknown>;
  readonly scope: 'parent' | 'detail';
  readonly rowIdentifierValue: string;
  readonly skipFields?: ReadonlySet<string>;
  readonly derivedFields?: Record<string, (api: Record<string, unknown>) => unknown>;
  /**
   * Pre-snapshotted cell map for this row. When provided the verifier skips
   * the description-based lookup and uses these cells directly — the correct
   * path for positional (duplicate-description-safe) pairing.
   */
  readonly preSnapshotCells?: Readonly<Record<string, string>>;
  /** Per-call poll budget. Default 60 000 ms. */
  readonly timeout?: number;
  readonly contextLabel: string;
}

/**
 * Dynamic audit-trail row verifier.
 *
 * Discovers every rendered `data-test-field` on the given grid scope,
 * looks up each value on the API record (top-level or dot-path), and
 * applies a type-aware comparison. Returns a structured diff list per
 * poll iteration so `expect.poll().toEqual([])` surfaces every mismatch
 * in one shot with per-column detail.
 */
export async function verifyRowAgainstApi(opts: DynamicVerifyOpts): Promise<void> {
  const {
    auditTrail,
    apiRecord,
    scope,
    rowIdentifierValue,
    skipFields = new Set<string>(),
    derivedFields = {},
    timeout = 60_000,
    contextLabel,
    preSnapshotCells,
  } = opts;

  await expect
    .poll(async () => (await auditTrail.getAllVisibleFieldsForGrid(scope)).length, {
      timeout: 30_000,
      message: `[${contextLabel}] The ${scope} audit-trail grid never rendered ` + `any columns within 30s.`,
    })
    .toBeGreaterThan(0);

  const flatApi = flattenApiObject(apiRecord);
  for (const [field, deriveFn] of Object.entries(derivedFields)) {
    flatApi[field] = deriveFn(apiRecord);
  }

  let lastDiscoveredFields: readonly string[] = [];
  let lastEligibleFields: readonly string[] = [];
  let lastComparedFields: readonly string[] = [];
  let lastSkippedFields: readonly string[] = [];

  await expect
    .poll(
      async () => {
        const allFields = await auditTrail.getAllVisibleFieldsForGrid(scope);
        const fieldsToVerify = allFields.filter((f) => !skipFields.has(f));
        lastDiscoveredFields = allFields;
        lastEligibleFields = fieldsToVerify;
        const comparedThisIteration: string[] = [];
        const skippedThisIteration: string[] = [];

        const snapshot =
          preSnapshotCells !== undefined
            ? (preSnapshotCells as Record<string, string>)
            : scope === 'parent'
              ? await auditTrail.getCellValuesForRow(rowIdentifierValue, fieldsToVerify)
              : await auditTrail.getDetailRowCellValuesForRow(rowIdentifierValue, fieldsToVerify);
        if (snapshot === null) return null;

        const diffs: FieldDiff[] = [];
        for (const field of fieldsToVerify) {
          const apiValue = Object.prototype.hasOwnProperty.call(flatApi, field)
            ? flatApi[field]
            : getByPath(apiRecord, field);
          const cellNorm = normalizeCellText(snapshot[field] ?? '');

          if (apiValue === undefined) {
            skippedThisIteration.push(field);
            continue;
          }
          if (Array.isArray(apiValue)) {
            skippedThisIteration.push(field);
            continue;
          }
          if (apiValue === null) {
            if (!looksLikeNullOrZero(cellNorm)) {
              diffs.push({
                field,
                apiValue,
                cellText: cellNorm,
                reason: 'api-null-but-cell-nonzero',
              });
            }
            comparedThisIteration.push(field);
            continue;
          }
          if (typeof apiValue === 'string') {
            const apiNorm = normalizeCellText(apiValue);
            if (apiNorm !== cellNorm) {
              diffs.push({
                field,
                apiValue: apiNorm,
                cellText: cellNorm,
                reason: 'string-mismatch',
              });
            }
            comparedThisIteration.push(field);
            continue;
          }
          if (typeof apiValue === 'number') {
            const stripped = cellNorm.replace(/,/g, '');
            const cellNum = stripped === '' ? 0 : Number(stripped);
            if (!Number.isFinite(cellNum) || Math.abs(apiValue - cellNum) > NUMERIC_TOLERANCE) {
              diffs.push({
                field,
                apiValue,
                cellText: cellNorm,
                reason: `number-mismatch (tolerance=${NUMERIC_TOLERANCE})`,
              });
            }
            comparedThisIteration.push(field);
            continue;
          }
          if (typeof apiValue === 'boolean') {
            skippedThisIteration.push(field);
            continue;
          }
          skippedThisIteration.push(field);
        }
        lastComparedFields = comparedThisIteration;
        lastSkippedFields = skippedThisIteration;
        return diffs;
      },
      {
        timeout,
        message:
          `[${contextLabel}] Dynamic audit-trail row verification did not converge. ` +
          `The poll either returned null (row not resolvable in the snapshot) or a ` +
          `non-empty diff array. Each diff entry names the column, the API value, the ` +
          `rendered cell text, and the reason category.`,
      }
    )
    .toEqual([]);

  console.log(
    `[${contextLabel}] coverage: ` +
      `discovered=${lastDiscoveredFields.length}, ` +
      `eligible_after_skip_list=${lastEligibleFields.length}, ` +
      `compared_against_api=${lastComparedFields.length}, ` +
      `skipped_no_comparable_value=${lastSkippedFields.length} ` +
      `[${lastSkippedFields.join(', ') || '—'}], ` +
      `caller_skip_list=${[...skipFields].length} ` +
      `[${[...skipFields].join(', ')}]. ` +
      `Compared fields: ${lastComparedFields.join(', ')}.`
  );
}

/* ─── Shared assembly detail-children verifier ───────────────────────────────
 * Extracted from graphical-assembly-takeoff.spec.ts, trimble-assemblies-
 * drilldown-takeoff.spec.ts, and graphical-assemblies-drilldown-takeoff.spec.ts
 * where the lengthCountDerivations / detailSkipFields / per-child loop were
 * verbatim across all three (only the contextLabel differed).
 * ─────────────────────────────────────────────────────────────────────────── */

/**
 * Derived-field map for the assembly DETAIL grid's `length` and `count` columns.
 * These are not direct API fields — the column definition computes them from
 * `measureType + quantity` per row, verified against
 * `takeoff-audit-trail-assembly-detail-grid-column-definition.ts:85-102`.
 */
export const ASSEMBLY_DETAIL_LENGTH_COUNT_DERIVATIONS: Record<string, (api: Record<string, unknown>) => unknown> = {
  length: (api) => {
    const m = typeof api.measureType === 'string' ? api.measureType.toLowerCase() : '';
    return m === 'length' && typeof api.quantity === 'number' ? api.quantity : null;
  },
  count: (api) => {
    const m = typeof api.measureType === 'string' ? api.measureType.toLowerCase() : '';
    return m === 'count' && typeof api.quantity === 'number' ? api.quantity : null;
  },
};

/**
 * Fields to skip during detail-row dynamic verification.
 * `catalog` uses a source-cell template (icon + localised label),
 * `priceOrigin` is a boolean checkbox, and `drawingId` is a
 * lookup-resolved display name — none are readable via `.innerText()`.
 */
export const ASSEMBLY_DETAIL_SKIP_FIELDS: ReadonlySet<string> = new Set(['catalog', 'priceOrigin', 'drawingId']);

/** Options accepted by {@link verifyAssemblyDetailChildren}. */
export interface AssemblyDetailChildrenOpts {
  readonly auditTrail: AuditTrailGridLike;
  /**
   * Children array from the API response (create POST or expansion GET).
   * Each element is verified positionally against the DOM detail row at the
   * same index.
   */
  readonly children: readonly Record<string, unknown>[];
  /** Label prefix used in all per-child `verifyRowAgainstApi` contextLabels. */
  readonly contextLabel: string;
}

/**
 * Snapshot → positional-cardinality-guard → per-child positional verification
 * for the assembly detail expansion grid.
 *
 * Shared across all assembly takeoff specs that use the detail-grid
 * verification pattern. Callers are responsible for expanding the parent row
 * and confirming the detail grid is visible before calling this function.
 */
export async function verifyAssemblyDetailChildren(opts: AssemblyDetailChildrenOpts): Promise<void> {
  const { auditTrail, children, contextLabel } = opts;

  const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

  // Positional cardinality guard — surface API/DOM count mismatch before the
  // per-row loop misaligns rows silently.
  expect(
    detailSnapshot.length,
    `[${contextLabel}] Positional cardinality mismatch — API returned ` +
      `${children.length} children but the detail grid rendered ` +
      `${detailSnapshot.length} rows. If the API is the source of truth, ` +
      `either the grid filtered/grouped some rows (a product bug) or the ` +
      `snapshot helper missed rows below the bottom of the virtualised ` +
      `viewport (check snapshotAllAssemblyDetailRows's scroll-sweep loop).`
  ).toBe(children.length);

  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    const domRow = detailSnapshot[i];

    const childDescription = typeof child.itemDescription === 'string' ? child.itemDescription : '';
    expect(
      childDescription,
      `[${contextLabel}] API child at index ${i} is missing an ` + `itemDescription. id=${JSON.stringify(child.id)}`
    ).toBeTruthy();

    // Positional sanity: DOM row at index i must describe the same item as
    // API child at index i. Sort-order drift surfaces here as a one-line
    // diagnostic rather than N confusing per-field diffs.
    const expectedDescription = normalizeCellText(childDescription);
    expect(
      domRow.itemDescription,
      `[${contextLabel}:child[${i}]] Positional description mismatch — ` +
        `detail grid row ${i} renders "${domRow.itemDescription}" but ` +
        `API child ${i} has "${expectedDescription}".`
    ).toBe(expectedDescription);

    await verifyRowAgainstApi({
      auditTrail,
      apiRecord: child,
      scope: 'detail',
      rowIdentifierValue: childDescription,
      preSnapshotCells: domRow.cells,
      skipFields: ASSEMBLY_DETAIL_SKIP_FIELDS,
      derivedFields: ASSEMBLY_DETAIL_LENGTH_COUNT_DERIVATIONS,
      contextLabel: `${contextLabel}:child[index=${i},id=${typeof child.id === 'string' ? child.id : '?'}]`,
    });
  }
}

/**
 * Expand the parent assembly row and verify the audit-trail detail-grid
 * children against the API response's `children` array.
 *
 * Description-only positional check (cardinality + per-child description
 * match). For full field-by-field verification use
 * {@link verifyAssemblyDetailChildren} instead — that function requires the
 * parent row to be already expanded by the caller.
 *
 * Zero-children guard: when `apiResponse.children` is empty or absent, a
 * `console.warn` is emitted and the function returns early without touching
 * the DOM. Callers that know their assembly MUST have children should assert
 * `created.children.length > 0` BEFORE calling this helper so the failure
 * is attributed to the correct regression.
 *
 * @param auditTrail - Open audit-trail grid page.
 * @param apiResponse - Normalised create POST response (parent + children).
 * @param parentDescription - Exact rendered description of the parent row —
 *   used to locate and expand the master-detail row.
 * @param context - Optional log prefix; defaults to `"verifyAuditTrailChildren"`.
 *   Pass the caller's spec name for clearer diagnostic output
 *   (e.g. `"FavoritesAssemblyTakeoff"`).
 */
export async function verifyAuditTrailChildren(
  auditTrail: AuditTrailGridLike,
  apiResponse: IEstimateLineItem,
  parentDescription: string,
  context = 'verifyAuditTrailChildren'
): Promise<void> {
  const apiChildren = Array.isArray(apiResponse.children)
    ? (apiResponse.children as readonly Record<string, unknown>[])
    : [];

  if (apiChildren.length === 0) {
    console.warn(
      `[${context}] Create POST returned 0 children — skipping detail-grid verification. ` +
        `If the assembly is expected to decompose into components, investigate the server-side saga.`
    );
    return;
  }

  await auditTrail.expandRowByDescription(parentDescription);

  const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

  expect(
    detailSnapshot.length,
    `[${context}] Positional cardinality mismatch — the create POST returned ` +
      `${apiChildren.length} children, but the audit-trail detail grid rendered ` +
      `${detailSnapshot.length} rows. If the API is source of truth, either the grid ` +
      `filtered/grouped some rows (a product bug) or the snapshot helper missed rows ` +
      `below the virtualised viewport (check snapshotAllAssemblyDetailRows's scroll-sweep loop).`
  ).toBe(apiChildren.length);

  for (let i = 0; i < apiChildren.length; i++) {
    const child = apiChildren[i];
    const apiDescription = typeof child['itemDescription'] === 'string' ? child['itemDescription'] : '';
    expect(
      apiDescription,
      `[${context}] Child at API index ${i} is missing an itemDescription. ` +
        `Child body: ${JSON.stringify(child).slice(0, 800)}`
    ).toBeTruthy();
    const expectedNormalized = normalizeCellText(apiDescription);
    expect(
      detailSnapshot[i].itemDescription,
      `[${context}:child[index=${i}]] Positional description mismatch — ` +
        `detail grid row at index ${i} renders "${detailSnapshot[i].itemDescription}" ` +
        `but the create POST's child at the same index has itemDescription "${expectedNormalized}".`
    ).toBe(expectedNormalized);
  }
}
