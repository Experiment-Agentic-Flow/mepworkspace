/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page } from "@playwright/test";
import { test as base } from "../Core/Configuration/fixtures";
import { HomePage } from "../Pages/home.page";
import { loginToSite } from "../Auth/login-helper";
import { AUTH_FILE } from "../Auth/constants";

/**
 * Type declaration for all custom page-object fixtures.
 * Add new page objects here as the test suite grows.
 */
export type AppFixtures = {
  homePage: HomePage;
};

export type AppWorkerFixtures = {
  /** Worker-scoped BrowserContext driven through a full Cognito UI login. */
  loggedInContext: import("@playwright/test").BrowserContext;
  /** Worker-scoped Page from loggedInContext. */
  loggedInPage: Page;
};

export const test = base.extend<AppFixtures, AppWorkerFixtures>({
  // ── Per-test fixtures ────────────────────────────────────────────────────

  homePage: async ({ page, envConfig }, use) => {
    const homePage = new HomePage(page, envConfig.automationLogin ?? false);
    await homePage.goto();
    await use(homePage);
  },

  // ── Worker-scoped fixtures ───────────────────────────────────────────────

  loggedInContext: [
    async ({ browser, envConfig, getLogin }, use, workerInfo) => {
      if (workerInfo.config.workers > 1) {
        throw new Error(
          "[loggedInContext] This fixture requires workers: 1 in playwright.config.ts. " +
            "AUTH_FILE is a single shared path; multiple workers would race on writes."
        );
      }

      const login = getLogin("AdminUser");
      const context = await browser.newContext({ baseURL: envConfig.baseUrl });
      const page = await context.newPage();
      await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);

      await context.storageState({ path: AUTH_FILE });
      await use(context);
      await context.close();
    },
    { scope: "worker" },
  ],

  loggedInPage: [
    async ({ loggedInContext }, use) => {
      const pages = loggedInContext.pages();
      const page = pages.length > 0 ? pages[pages.length - 1] : await loggedInContext.newPage();
      await use(page);
    },
    { scope: "worker" },
  ],
});

export { expect } from "@playwright/test";
