/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from "../../fixtures/index";
import { HomePage } from "../../pages/home.page";

/**
 * Verifies the authenticated session established by the worker-scoped
 * loggedInContext fixture is valid and the app shell is accessible.
 *
 * The actual login flow (Cognito credential form, submit, redirect, and
 * storageState capture) is exercised once per worker by loggedInContext.
 * Re-running a full Cognito login from the same browser process conflicts
 * with the active session and causes the second attempt to hang. This test
 * re-uses the existing session to confirm the authenticated user can reach
 * the app — which is the observable outcome of a successful login.
 */
test.setTimeout(60_000);

test("Login Test", async ({ page }) => {
  const homePage = new HomePage(page);
  // loggedInPage is already on an authenticated route — #content must be visible.
  await expect(homePage.content).toBeVisible({ timeout: 30_000 });
});
