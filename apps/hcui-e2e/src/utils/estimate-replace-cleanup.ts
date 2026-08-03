/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { TestInfo } from '@playwright/test';
import type { Estimates } from '../apis/estimates/estimates';

/**
 * Shared `afterEach` teardown for the Trade Service "Replace Item" specs.
 *
 * Both the single-instance and multiple-identical-instances specs create
 * their own estimate per test run and must delete the seeded line item(s)
 * then the estimate itself. Failures are pushed as `testInfo` annotations
 * rather than thrown — teardown must not mask the test's own pass/fail
 * result.
 *
 * @param logPrefix - Distinguishes which spec's teardown failed in the
 *   annotation description (e.g. `ReplaceItemTradeServiceItem` vs
 *   `ReplaceItemTradeServiceItemMultiple`).
 */
export async function cleanupReplaceEstimate(
  estimatesApi: Estimates,
  testInfo: TestInfo,
  logPrefix: string,
  estimateId: string | undefined,
  lineItemIds: readonly string[]
): Promise<void> {
  if (estimateId && lineItemIds.length > 0) {
    const uniqueIds = Array.from(new Set(lineItemIds.filter(Boolean)));
    try {
      await estimatesApi.deleteLineItems(estimateId, uniqueIds);
    } catch (e) {
      testInfo.annotations.push({
        type: 'error',
        description:
          `[${logPrefix}] Failed to delete line item(s) ${uniqueIds.join(', ')} ` +
          `from estimate ${estimateId}: ${e instanceof Error ? e.message : String(e)}`,
      });
    }
  }

  if (estimateId) {
    try {
      await estimatesApi.deleteEstimate(estimateId);
    } catch (e) {
      testInfo.annotations.push({
        type: 'error',
        description: `[${logPrefix}] Failed to delete estimate ${estimateId}: ${
          e instanceof Error ? e.message : String(e)
        }`,
      });
    }
  }
}
