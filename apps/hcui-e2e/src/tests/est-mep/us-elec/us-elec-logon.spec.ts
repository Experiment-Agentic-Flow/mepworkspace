/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from "../../../fixtures/index";
import { AllEstimatesPage } from "../../../pages/all-estimates.page";

/**
 * Verifies that the USElec account can authenticate and reach the
 * All Estimates landing page.
 *
 * This spec runs exclusively under the EstMep-USElec Playwright project
 * (see playwright.config.ts), which sets `accountId: "USElec"`. The
 * `loggedInContext` worker fixture performs the full Cognito login for
 * that account before this test body executes.
 *
 * The beforeAll hook skips the entire suite when USElec credentials have
 * not been resolved from Azure App Configuration (e.g. on dev environments
 * where the account is not provisioned). This prevents the `loggedInContext`
 * fixture from attempting a Cognito login with an unresolved key reference
 * string, which would block all subsequent projects for up to 60 seconds.
 */

const RESOLVED_EMAIL_RE = /^[^@]+@[^@]+\.[^@]+$/;

test.beforeAll(async ({ envConfig }) => {
  const login = envConfig.users.userList.find((l) => l.regionIndustryId === 'USElec');
  test.skip(
    !login || !RESOLVED_EMAIL_RE.test(login.userName) || !login.password,
    'USElec credentials are not configured in this environment — skipping logon verification'
  );
});

test("USElec user can log in and reach All Estimates", async ({ page }) => {
  const allEstimatesPage = new AllEstimatesPage(page);

  await allEstimatesPage.goto();

  await expect(allEstimatesPage.createEstimateButton).toBeEnabled();
  await expect(allEstimatesPage.breadcrumb).toBeVisible();
});
