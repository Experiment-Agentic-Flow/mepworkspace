/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from "../../../fixtures/index";
import { AllEstimatesPage } from "../../../pages/all-estimates.page";

/**
 * Verifies that the USMech account can authenticate and reach the
 * All Estimates landing page.
 *
 * This spec runs exclusively under the EstMep-USMech Playwright project
 * (see playwright.config.ts), which sets `accountId: "USMech"`. The
 * `loggedInContext` worker fixture performs the full Cognito login for
 * that account before this test body executes.
 */
test("USMech user can log in and reach All Estimates", async ({ page }) => {
  const allEstimatesPage = new AllEstimatesPage(page);

  await allEstimatesPage.goto();

  await expect(allEstimatesPage.createEstimateButton).toBeEnabled();
  await expect(allEstimatesPage.breadcrumb).toBeVisible();
});
