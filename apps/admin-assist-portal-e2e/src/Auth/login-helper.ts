import { type Page } from "@playwright/test";
import type { ILogin } from "../Core/Configuration/types";

/**
 * Logs in to the application with the given login credentials.
 *
 * The caller is responsible for providing a fully-resolved login object
 * (i.e. login.userName and login.password are real values, not Azure App
 * Config key names). Use the `getLogin` fixture from
 * `Core/Configuration/fixtures.ts` to obtain one.
 *
 * @example
 *   import { test } from "../Core/Configuration/fixtures";
 *   import { loginToSite } from "../Auth/login-helper";
 *
 *   test("user can log in", async ({ page, getLogin, envConfig }) => {
 *     const login = getLogin("AdminUser");
 *     await loginToSite(page, login, envConfig.baseUrl);
 *   });
 */
export async function loginToSite(
  page: Page,
  login: ILogin,
  baseUrl: string,
  automationLogin = false
): Promise<void> {
  const extraParams = login.additionalUrlQueryParams
    ?.map((p) => `${encodeURIComponent(p.name)}=${encodeURIComponent(p.value)}`)
    .join("&");

  const loginUrl = `${baseUrl}/login` + (extraParams ? `?${extraParams}` : "");

  await page.goto(loginUrl);

  // Wait for Angular to finish bootstrapping and render the login page.
  await page.locator("#signInButton").waitFor({ state: "visible", timeout: 30000 });

  if (automationLogin) {
    // Load /login first so Angular's router records it as the previous navigation.
    // Then trigger an in-app Angular navigation to /transition?automation=true via
    // history.pushState + popstate event. Angular's BrowserPlatformLocation listener
    // processes the new URL as an in-app navigation with /login as previousNavigation
    // (prevUrl), satisfying the deployed TransitionComponent's prevUrl guard while
    // also setting isAutomation='true' so it injects identity_provider=trimble_automation
    // into the TPAAS URL — producing the standard Cognito username/password form.
    // Navigating directly to /transition?automation=true via page.goto resets the
    // Angular app, leaves prevUrl undefined, and causes the component to redirect to
    // /login instead of Cognito.

    // Trigger an in-app Angular router navigation to /transition?automation=true.
    // history.pushState updates window.location without a page reload; the popstate
    // event causes Angular's BrowserPlatformLocation listener to process it as a
    // navigation, preserving /login as previousNavigation.
    await page.evaluate(() => {
      window.history.pushState({}, "", "/transition?automation=true");
      window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
    });

    // AWS Cognito hosted UI renders two copies of the form (mobile + desktop) with
    // identical IDs. Use .filter({ visible: true }) to target the one actually
    // displayed at the current viewport rather than relying on Bootstrap responsive
    // utility classes that may change across Cognito UI versions.
    const usernameField = page.locator("#signInFormUsername").filter({ visible: true });
    // Allow up to 60 s to cover the full TPAAS → Cognito redirect chain latency.
    await usernameField.waitFor({ state: "visible", timeout: 60000 });

    await usernameField.fill(login.userName);
    await page.locator("#signInFormPassword").filter({ visible: true }).fill(login.password);
    await page.locator(".submitButton-customizable").filter({ visible: true }).click();

    // Wait for the post-login redirect to complete. After the Cognito callback the
    // TransitionComponent exchanges the code for a token and navigates to /home.
    // Waiting for a URL outside /login and /transition is more reliable than waiting
    // for a specific DOM element because modus-wc-navbar visibility depends on both
    // the Angular isAuthenticated$ signal and web-component CSS hydration state.
    await page.waitForURL(
      (url) => !url.href.includes("/login") && !url.href.includes("/transition"),
      { timeout: 60000 }
    );
  }
}
