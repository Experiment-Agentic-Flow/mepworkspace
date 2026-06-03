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
 * Mirrors: LoginHelper.LoginToSite() + RegionHooks.BeforeScenario navigation.
 *
 * @example
 *   import { test } from "../Core/Configuration/fixtures";
 *   import { loginToSite } from "../Auth/login-helper";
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

  await page.goto(loginUrl);

  // Targets the desktop-visible Cognito form — the page renders both a mobile
  // and desktop form with identical IDs, so we scope to the visible container.
  const formContainer = ".modal-content.background-customizable.modal-content-mobile.visible-md.visible-lg";
  const usernameField = page.locator(`${formContainer} #signInFormUsername`);
  await usernameField.waitFor({ state: "visible", timeout: 30000 });

  await usernameField.fill(login.userName);
  await page.locator(`${formContainer} #signInFormPassword`).fill(login.password);
  await page.locator(`${formContainer} .submitButton-customizable`).click();

  // Wait for the post-login landing page
  await page.getByRole("button", { name: "Create Estimate" }).waitFor({ state: "visible", timeout: 60000 });
}
