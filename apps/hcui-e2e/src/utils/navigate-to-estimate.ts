/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Page } from '@playwright/test';
import type { ISharedTakeoffEstimate, LineItemCleanupFixture } from '../fixtures/index';
import { AllEstimatesPage } from '../pages/all-estimates.page';
import { EstimatePage } from '../pages/estimate.page';

/**
 * Shared navigate-to-estimate preamble used by all takeoff flow helpers.
 *
 * Performs three invariant steps that every takeoff spec requires before
 * opening any tab on the Estimate page:
 *   1. Register the estimate id with the `lineItemCleanup` fixture BEFORE
 *      any side-effecting UI step so teardown can delete line items even
 *      if the test throws during navigation.
 *   2. Navigate to `/all-estimates`; wait for and double-click the seeded
 *      estimate row to land on `/estimate-takeoff`.
 *   3. Wait for the EstimatePage to signal readiness.
 *
 * @returns The ready `EstimatePage` instance for the caller to use immediately.
 */
export async function navigateToEstimate(
  page: Page,
  sharedTakeoffEstimate: ISharedTakeoffEstimate,
  lineItemCleanup: LineItemCleanupFixture
): Promise<EstimatePage> {
  // Register estimate id BEFORE any side-effecting UI step so the fixture
  // teardown can delete line items even if the test throws during navigation.
  lineItemCleanup.setEstimateId(sharedTakeoffEstimate.estimateId);

  const allEstimatesPage = new AllEstimatesPage(page);
  await allEstimatesPage.goto();
  await allEstimatesPage.waitForEstimateRow(sharedTakeoffEstimate.estimateName);
  await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

  const estimatePage = new EstimatePage(page);
  await estimatePage.waitForReady();
  return estimatePage;
}
