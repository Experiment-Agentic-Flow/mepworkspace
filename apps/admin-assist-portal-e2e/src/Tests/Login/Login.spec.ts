/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from "../../Fixtures";
import { loginToSite } from "../../Auth/login-helper";

/**
 * Credential resolution priority (controlled by app-execution-env.json):
 *
 * 1. Azure Key Vault (default — useAzureAppConfig: true):
 *    UserName / CredentialsKey in DevEnv.json are Azure App Config keys.
 *    global-setup.ts resolves them to real values before any test runs.
 *
 * 2. Direct override (useAzureAppConfig: false, or credentials pre-filled):
 *    Set real values for UserName + Password directly in the env JSON.
 *    Useful for local runs without Azure access.
 */

// Allow 90 s to cover Cognito redirect latency.
test.setTimeout(90000);

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === "passed" || testInfo.status === "skipped") {
    await page.close();
  }
});

test.describe("Admin Assist Portal – Login", () => {
  test("should log in successfully and reach the app shell", async ({ page, getLogin, envConfig }) => {
    const login = getLogin("AdminUser");

    // Direct loginToSite call is intentional — this spec tests the login flow itself
    // and must not reuse a pre-authenticated context from loggedInPage/loggedInContext.
    // If future tests need authentication without validating the login flow, use the
    // loggedInPage fixture instead.
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin);

    // Confirm the OAuth redirect completed — user should no longer be on the
    // login or transition route.
    await expect(page).not.toHaveURL(/\/login|\/transition/i);

    // Post-login readiness is signalled by the user profile element being visible.
    // #userProfile is rendered inside @if (showLayout) — only present when Angular
    // has bootstrapped and the authenticated layout is active.
    await expect(page.locator("#userProfile")).toBeVisible({ timeout: 30000 });
  });
});
