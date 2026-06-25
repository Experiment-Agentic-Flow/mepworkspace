/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";

import {
  type BrowserContext,
  type Page,
} from "@playwright/test";

import { test as base, expect } from "../core/configuration/fixtures";
import { CostLibraries } from "../apis/cost-libraries/cost-libraries";
import { extractBearerToken } from "../auth/token-helper";
import { AUTH_FILE } from "../auth/constants";
import { loginToSite } from "../auth/login-helper";
import { CostLibrariesPage } from "../pages/cost-libraries.page";
import { restrictAuthFilePermissions } from "../utils/secure-auth-file";

const ALLOWED_API_HOSTS =
  /\.stage\.|\.stg\.|\b\.dev\.|\btest\.|localhost|\b(dev|stg|staging|test)-[^.]+\.trimbleplatform\.ninja$/i;

function assertNonProdHost(apiBaseUrl: string, fixtureName: string): void {
  const hostname = new URL(apiBaseUrl).hostname;
  if (!ALLOWED_API_HOSTS.test(hostname)) {
    throw new Error(
      `[${fixtureName} fixture] Hostname "${hostname}" is not a recognised non-production host. ` +
        `Check the active environment JSON's PlatformServicesApiBaseUrl value.`
    );
  }
}

export type AppFixtures = {
  /** Pre-configured Cost Libraries API client for the current session. */
  costLibrariesApi: CostLibraries;
};

export type AppWorkerFixtures = {
  /**
   * Worker-scoped BrowserContext driven through Cognito UI login once per
   * worker. Stays alive so every authenticated UI test reuses the same session
   * without logging in again.
   *
   * Trade-offs accepted for the shared Page:
   *   • Open modals, toasts, or route listeners from a prior test remain in
   *     the DOM until navigation clears them — each test must call its POM
   *     `goto()` at the start to land on a known URL.
   *   • Never call `context.newPage()` from a test; a fresh tab loses the
   *     in-memory session this fixture preserves.
   */
  loggedInContext: BrowserContext;

  /**
   * Worker-scoped Page belonging to {@link loggedInContext}. Tests must reuse
   * this Page and navigate via POM `goto()` — never `context.newPage()`.
   */
  loggedInPage: Page;
};

/**
 * Extended test with authenticated session + API client fixtures.
 * Import `test` and `expect` from this file in authenticated UI specs.
 */
export const test = base.extend<AppFixtures, AppWorkerFixtures>({
  /**
   * Drive a fresh Cognito UI login once per worker and keep the
   * resulting BrowserContext alive for the worker's lifetime. See the
   * detailed rationale on {@link AppWorkerFixtures.loggedInContext}.
   */
  loggedInContext: [
    async ({ browser, getLogin, envConfig }, use, workerInfo) => {
      if (workerInfo.config.workers > 1) {
        throw new Error(
          `[loggedInContext] Detected workers=${workerInfo.config.workers} but AUTH_FILE is a ` +
            `single shared path (.auth/ProjectOwner.json). Revert to workers=1 or make AUTH_FILE ` +
            `per-worker before scaling parallelism.`
        );
      }

      // Restore authentication from the storageState saved by global-setup.ts.
      // This avoids performing a fresh Cognito login for every test and reuses
      // the session cached during the global setup phase.
      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        storageState: AUTH_FILE,
      });
      const page = await context.newPage();
      const login = getLogin("ProjectOwner");

      await loginToSite(
        page,
        login,
        envConfig.baseUrl,
        envConfig.automationLogin ?? true
      );

      const librariesPage = new CostLibrariesPage(page);
      await librariesPage.goto();
      await librariesPage.expectListingPage();

      await context.storageState({ path: AUTH_FILE });
      restrictAuthFilePermissions(AUTH_FILE);
      console.log(
        `[loggedInContext] Live login complete; storageState saved to "${AUTH_FILE}".`
      );

      await use(context);
      await context.close();
    },
    { scope: "worker", timeout: 120_000 },
  ],

  loggedInPage: [
    async ({ loggedInContext }, use) => {
      const existing = loggedInContext.pages();
      if (existing.length === 0) {
        throw new Error(
          "[loggedInPage] loggedInContext has no pages — did loginToSite throw?"
        );
      }
      await use(existing[0]);
    },
    { scope: "worker" },
  ],

  page: async ({ loggedInPage }, use) => {
    await use(loggedInPage);
  },

  costLibrariesApi: async (
    { request, envConfig, loggedInContext: _loggedInContext },
    use
  ) => {
    const token = extractBearerToken(AUTH_FILE);
    const apiBaseUrl =
      envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "costLibrariesApi");
    const api = new CostLibraries(request, token, apiBaseUrl);
    await use(api);
  },
});

export { expect, AUTH_FILE };
