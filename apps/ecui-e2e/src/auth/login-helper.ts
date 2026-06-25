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

  // "commit" fires as soon as Playwright receives the first bytes of the final
  // redirect target (the Cognito login form) — well before "domcontentloaded"
  // or "load". This makes page.goto() robust to the cold-start latency seen on
  // the first fresh-context navigation to the dev server: Chrome's TLS + DNS
  // setup can take 60–90 s on a fully cold context. Using "commit" lets us
  // unblock immediately on the server response and rely on the explicit element
  // waits below (usernameField.waitFor) as the actual readiness gate.
  await page.goto(loginUrl, { timeout: 90_000, waitUntil: "commit" });

  // Targets the desktop-visible Cognito form — the page renders both a mobile
  // and desktop form with identical IDs, so we scope to the visible container.
  const formContainer =
    ".modal-content.background-customizable.modal-content-mobile.visible-md.visible-lg";
  const usernameField = page.locator(`${formContainer} #signInFormUsername`);
  await usernameField.waitFor({ state: "visible", timeout: 30_000 });

  await usernameField.fill(login.userName);
  await page.locator(`${formContainer} #signInFormPassword`).fill(login.password);
  await page.locator(`${formContainer} .submitButton-customizable`).click();

  // Wait until the browser navigates away from the login page.
  await page.waitForURL((url) => !url.pathname.includes("/login"), {
    timeout: 60_000,
  });
  // Wait for the app shell to render — #content is present after Angular bootstraps.
  await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });
}
