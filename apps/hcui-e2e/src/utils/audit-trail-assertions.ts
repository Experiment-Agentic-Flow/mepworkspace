/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from "../fixtures/index";

/**
 * Structural type that matches AuditTrailGridPage without importing it,
 * keeping this utility free of circular-import risk.
 */
type AuditTrailGridLike = {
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

type LineItemLike = {
  readonly id: string;
  readonly children?: readonly { readonly id: string }[];
};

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
 * (order-independent).
 *
 * Parameterised on `fieldName` so HON-38421 can pass `"count"` and
 * HON-38422 can pass `"length"` without duplicating the poll/sort/
 * evaluateAll structure.
 *
 * Per-row atomic read via a single `evaluateAll` browser pass prevents
 * DevExtreme re-render races between the description and value reads.
 */
export async function assertRowFieldValuesForDescription(
  auditTrail: AuditTrailGridLike,
  description: string,
  fieldName: string,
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
        return matchingValues.sort((a, b) => a - b);
      },
      { timeout: 60_000 }
    )
    .toEqual(sortedExpected);
}

/**
 * Drain a parent line item (parent id + every child id) into the
 * cleanup Set so the `afterEach` delete covers it. Throws if called
 * before `beforeEach` initialised the Set.
 */
export function stashIdsForCleanup(
  lineItemIdsForCleanup: Set<string> | undefined,
  lineItem: LineItemLike,
  logPrefix: string
): void {
  if (!lineItemIdsForCleanup) {
    throw new Error(
      `[${logPrefix}] stashIdsForCleanup() called before beforeEach ` +
        "initialised the cleanup Set. Did a test skip beforeEach?"
    );
  }

  lineItemIdsForCleanup.add(lineItem.id);
  if (lineItem.children) {
    for (const child of lineItem.children) {
      if (child.id) {
        lineItemIdsForCleanup.add(child.id);
      }
    }
  }
}
