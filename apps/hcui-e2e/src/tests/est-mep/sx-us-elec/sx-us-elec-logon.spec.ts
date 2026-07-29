/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from "../../../fixtures/index";
import { AllEstimatesPage } from "../../../pages/all-estimates.page";

/**
 * Verifies that the SXUSElec account can authenticate and reach the
 * All Estimates landing page.
 *
 * This spec runs exclusively under the EstMep-SXUSElec Playwright project
 * (see playwright.config.ts), which sets `accountId: "SXUSElec"`. The
 * `loggedInContext` worker fixture performs the full Cognito login for
 * that account before this test body executes.
 *
 * Credentials: E2E:TestUserUserNameSXUSElec
 */
test("SXUSElec user can log in and reach All Estimates", async ({ page }) => {
  const allEstimatesPage = new AllEstimatesPage(page);

  await allEstimatesPage.goto();

  await expect(allEstimatesPage.createEstimateButton).toBeEnabled();
  await expect(allEstimatesPage.breadcrumb).toBeVisible();
});
