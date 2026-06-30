import { type Page } from "@playwright/test";
import type { ILogin } from "../core/configuration/types";

/**
 * Logs in to the application with the given login credentials.
 *
 * The caller is responsible for providing a fully-resolved login object
 * (i.e. login.userName and login.password are real values, not Azure App
 * Config key names). Use the `getLogin` fixture from
 * `core/configuration/fixtures.ts` to obtain one.
 *
 * @example
 *   import { test } from "../core/configuration/fixtures";
 *   import { loginToSite } from "../auth/login-helper";
 *
 *   test("user can log in", async ({ page, getLogin, envConfig }) => {
 *     const login = getLogin("ProjectOwner");
 *     await loginToSite(page, login, envConfig.baseUrl);
 *   });
 */
export async function loginToSite(
  page: Page,
  login: ILogin,
  baseUrl: string,
  /**
   * When true (default), appends `?automation=true` to the login URL to
   * bypass the interactive SSO redirect. Callers should always pass
   * `envConfig.automationLogin ?? true` rather than hardcoding this value,
   * so the behaviour is driven by the active environment JSON.
   */
  automationLogin = true
): Promise<void> {
  const extraParams = login.additionalUrlQueryParams
    ?.map((p) => `${encodeURIComponent(p.name)}=${encodeURIComponent(p.value)}`)
    .join("&");

  const baseQuery = automationLogin ? "?automation=true" : "";
  const separator = automationLogin ? "&" : "?";
  const loginUrl =
    `${baseUrl}/login${baseQuery}` +
    (extraParams ? `${separator}${extraParams}` : "");

  // "commit" unblocks as soon as the first HTTP bytes arrive. The Angular SPA
  // redirect to Cognito then happens asynchronously via the auth guard, so we
  // cannot rely on any single load-state event. Instead we race two signals:
  // – Cognito username field visible  → fill credentials
  // – URL navigates away from /login  → already authenticated, nothing to fill
  // 120 s covers cold-start + DNS + TLS + Cognito render on a slow connection.
  //
  // NOTE: we do NOT race on #content because Angular renders that element
  // inside its app shell immediately on the /login page itself (before the
  // auth guard triggers the Cognito redirect), which would produce a false
  // "authenticated" signal and skip credential entry.
  await page.goto(loginUrl, { timeout: 120_000, waitUntil: "commit" });

  const usernameField = page
    .locator("#signInFormUsername")
    .filter({ visible: true })
    .first();

  const winner = await Promise.any([
    usernameField
      .waitFor({ state: "visible", timeout: 120_000 })
      .then(() => "form" as const),
    page
      .waitForURL((url) => !url.pathname.includes("/login"), { timeout: 120_000 })
      .then(() => "redirected" as const),
  ]).catch(() => "none" as const);

  if (winner === "none") {
    throw new Error(
      `[loginToSite] Neither Cognito form (#signInFormUsername) appeared ` +
        `nor did the URL navigate away from /login within 120 s. ` +
        `Current URL: ${page.url()}`
    );
  }

  if (winner === "redirected") {
    // Already authenticated — Angular auth guard redirected away from /login.
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });
    return;
  }

  // winner === "form" — fill credentials and submit
  await usernameField.fill(login.userName);
  await page
    .locator("#signInFormPassword")
    .filter({ visible: true })
    .first()
    .fill(login.password);
  await page
    .locator(".submitButton-customizable")
    .filter({ visible: true })
    .first()
    .click();

  // Wait until the browser navigates away from the login page.
  await page.waitForURL((url) => !url.pathname.includes("/login"), {
    timeout: 60_000,
  });
  // Wait for the app shell to render — #content is present after Angular bootstraps.
  await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });
}
