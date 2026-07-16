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
import { Estimates } from "../apis/estimates/estimates";
import { extractBearerToken } from "../auth/token-helper";
import { AUTH_FILE } from "../auth/constants";
import { loginToSite } from "../auth/login-helper";
import { EstimatesPage } from "../pages/estimates.page";
import { restrictAuthFilePermissions } from "../utils/secure-auth-file";

const workerViewport = { width: 1920, height: 1080 };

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

  /** Pre-configured Estimates API client for the current session. */
  estimatesApi: Estimates;

  /**
   * Bearer token extracted from the cached auth file for the current session.
   * Use this in tests that need to call APIs directly without going through a
   * pre-configured API client fixture.
   */
  bearerToken: string;

  /**
   * Base URL for the platform services API (e.g. the Cost Libraries service).
   * Resolved from `envConfig.platformServicesApiBaseUrl`, falling back to
   * `envConfig.baseUrl`. Passes through the non-production host guard to
   * prevent accidental mutations of production data.
   */
  apiBaseUrl: string;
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

      // First try to reuse the cached storageState written by global-setup.
      // If the cached session is stale (smoke check on /estimates fails), the
      // polluted context is discarded and a CLEAN context (no storageState)
      // drives a fresh Cognito UI login — a stale session left in the context
      // makes the /login route stall on a blank page instead of rendering the
      // Cognito form.
      let context = await browser.newContext({
        baseURL: envConfig.baseUrl,
        viewport: workerViewport,
        storageState: fs.existsSync(AUTH_FILE) ? AUTH_FILE : undefined,
      });
      let page = await context.newPage();
      let estimatesPage = new EstimatesPage(page);
      let authenticated = false;

      try {
        await estimatesPage.goto();
        await estimatesPage.expectListingPage();
        authenticated = true;
      } catch {
        authenticated = false;
      }

      if (!authenticated) {
        // Discard the polluted context and log in from a clean slate.
        await context.close();
        context = await browser.newContext({
          baseURL: envConfig.baseUrl,
          viewport: workerViewport,
        });
        page = await context.newPage();
        estimatesPage = new EstimatesPage(page);

        const login = getLogin("ProjectOwner");
        await loginToSite(
          page,
          login,
          envConfig.baseUrl,
          envConfig.automationLogin ?? true
        );

        await estimatesPage.goto();
        await estimatesPage.expectListingPage();

        await context.storageState({ path: AUTH_FILE });
        restrictAuthFilePermissions(AUTH_FILE);
        console.log(
          `[loggedInContext] Live login complete; storageState saved to "${AUTH_FILE}".`
        );
      }

      await use(context);
      await context.close();
    },
    { scope: "worker", timeout: 180_000 },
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

  bearerToken: async ({ loggedInContext: _loggedInContext }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    await use(token);
  },

  apiBaseUrl: async ({ envConfig }, use) => {
    const url = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(url, "apiBaseUrl");
    await use(url);
  },

  costLibrariesApi: async (
    { request, bearerToken, apiBaseUrl },
    use
  ) => {
    const api = new CostLibraries(request, bearerToken, apiBaseUrl);
    await use(api);
  },

  estimatesApi: async (
    { request, bearerToken, apiBaseUrl },
    use
  ) => {
    const api = new Estimates(request, bearerToken, apiBaseUrl);
    await use(api);
  },
});

export { expect, AUTH_FILE };
