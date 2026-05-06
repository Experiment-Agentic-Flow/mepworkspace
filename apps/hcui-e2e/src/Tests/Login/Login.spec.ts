import { test, expect } from "../../Core/Configuration/fixtures";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";
import { loginToSite } from "../../Auth/login-helper";

/**
 * Credential resolution priority (controlled by app-execution-env.json):
 *
 * 1. Azure Key Vault (default — useAzureAppConfig: true):
 *    UserName / CredentialsKey in DevEnv.json are Azure App Config keys.
 *    global-setup.ts resolves them to real values before any test runs.
 *
 * 2. Direct override (useAzureAppConfig: false, or credentials pre-filled):
 *    Set real values for UserName + Password directly in the env JSON
 *    (e.g. DevEnv.json).  If Password is non-empty the vault lookup is
 *    skipped automatically; UserName is used as-is if the key lookup returns
 *    nothing.  Useful for local runs without Azure access.
 */

// Close the page after each test only when the test passed (or was skipped).
// On failure, Playwright captures the screenshot and trace during the page
// fixture teardown (which runs AFTER afterEach). Closing the page here on
// failure would destroy the page before that teardown runs, preventing any
// failure artifacts from being captured.
// The login flow navigates to Cognito, fills credentials, and waits for
// post-redirect landing. Allow 90 s to cover slow network + Cognito latency.
test.setTimeout(90000);

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === testInfo.expectedStatus) {
    await page.close();
  }
});

test("Login Test", async ({ page, getLogin, envConfig }) => {
  const allEstimatesPage = new AllEstimatesPage(page);
  const login = getLogin("ProjectOwner");

  await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
  await expect(allEstimatesPage.breadcrumb).toBeVisible({ timeout: 30000 });
});
