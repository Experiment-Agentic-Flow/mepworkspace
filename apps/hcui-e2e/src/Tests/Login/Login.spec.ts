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

// The login flow navigates to Cognito, fills credentials, and waits for
// post-redirect landing. Allow 90 s to cover slow network + Cognito latency.
test.setTimeout(90000);

// Close the page only when the test passed or was skipped. Being explicit avoids
// the ambiguity of `status === expectedStatus`, which would also match timedOut
// tests (both status and expectedStatus would be 'timedOut') and inadvertently
// close the page before Playwright's trace/screenshot teardown runs.
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === "passed" || testInfo.status === "skipped") {
    await page.close();
  }
});

test("Login Test", async ({ page, getLogin, envConfig }) => {
  const allEstimatesPage = new AllEstimatesPage(page);
  const login = getLogin("ProjectOwner");

  await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
  // Post-login readiness is now signalled by the toolbar "Create Estimate"
  // button being ENABLED (not just visible) — that is the gate that proves
  // the post-login bootstrap chain (auth/user identity, license, permissions,
  // customer forest) has fully wired up the NgRx state the wizard depends
  // on. The previous `breadcrumb` visibility check was removed from
  // `AllEstimatesPage` during HON-38253 because it could turn green before
  // bootstrap completed and produced flakes on cold logins.
  await expect(allEstimatesPage.createEstimateButton).toBeEnabled({ timeout: 30000 });
});
