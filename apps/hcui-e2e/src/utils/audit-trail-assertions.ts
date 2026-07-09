/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from "../fixtures/index";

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
  getCellValuesForRow: (
    description: string,
    fields: readonly string[]
  ) => Promise<Record<string, string> | null>;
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
        const snapshot = await auditTrail.getCellValuesForRow(
          description,
          allFields
        );
        if (snapshot === null) return null;

        const normalised: Record<string, string | number> = {};
        for (const field of textFields) {
          normalised[field] = snapshot[field];
        }
        for (const field of numericFields) {
          // Empty cell normalises to 0 (mirrors the contract HON-38253 /
          // HON-38322 / HON-38340 use).
          normalised[field] =
            snapshot[field] === "" ? 0 : Number(snapshot[field]);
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
        const rows = await auditTrail.grid
          .locator(".dx-data-row")
          .evaluateAll(
            (rowEls: Element[], targetField: string) =>
              rowEls.map((row: Element) => ({
                description: (
                  row.querySelector('[data-test-field="itemDescription"]')
                    ?.textContent ?? ""
                ).trim(),
                value: (
                  row
                    .querySelector(`[data-test-field="${targetField}"]`)
                    ?.textContent ?? ""
                ).trim(),
              })),
            fieldName
          );

        const matchingValues: number[] = [];
        for (const row of rows) {
          if (row.description === description) {
            matchingValues.push(row.value === "" ? 0 : Number(row.value));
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
        const rows = await auditTrail.grid
          .locator(".dx-data-row")
          .evaluateAll(
            (rowEls: Element[], targetField: string) =>
              rowEls.map((row: Element) => ({
                description: (
                  row.querySelector('[data-test-field="itemDescription"]')
                    ?.textContent ?? ""
                ).trim(),
                value: (
                  row
                    .querySelector(`[data-test-field="${targetField}"]`)
                    ?.textContent ?? ""
                ).trim(),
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

