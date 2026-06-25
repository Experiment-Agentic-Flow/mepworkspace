/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";

import {
  type BrowserContext,
  type Page,
} from "@playwright/test";

import { test as base, expect } from "../core/configuration/fixtures";
import { AUTH_FILE } from "../auth/constants";
import { extractBearerToken } from "../auth/token-helper";
import { CostLibraries } from "../apis/cost-libraries/cost-libraries";

export type AppFixtures = {
  /** Pre-configured Cost Libraries API client authenticated with the current session's Bearer token. */
  costLibrariesApi: CostLibraries;
};

export type AppWorkerFixtures = {
  /** Worker-scoped BrowserContext restored from the cached auth state written by global-setup. */
  loggedInContext: BrowserContext;
  /** The single Page belonging to {@link loggedInContext}, shared across all tests in the worker. */
  loggedInPage: Page;
  /**
   * Bearer token read from AUTH_FILE exactly once per worker, after {@link loggedInContext}
   * has written the refreshed storageState. All API fixtures must consume this instead
   * of calling `extractBearerToken(AUTH_FILE)` directly.
   */
  bearerToken: string;
  /**
   * Resolved API base URL for the Cost Libraries service, computed once per worker
   * from the active environment config. Falls back to `baseUrl` when
   * `platformServicesApiBaseUrl` is not set.
   */
  apiBaseUrl: string;
};

/**
 * Extended test with app-specific fixtures.
 * Import `test` and `expect` from this file in all spec files
 * instead of from `@playwright/test` directly.
 */
export const test = base.extend<AppFixtures, AppWorkerFixtures>({
  /**
   * Drive a fresh Cognito UI login once per worker and keep the
   * resulting BrowserContext alive for the worker's lifetime. See the
   * detailed rationale on {@link AppWorkerFixtures.loggedInContext}.
   */
  loggedInContext: [
    async ({ browser }, use, workerInfo) => {
      // AUTH_FILE is a single static path (.auth/ProjectOwner.json) and
      // this fixture writes the resulting storageState to it. With more
      // than one worker each worker would overwrite the file at roughly
      // the same time, and a peer worker that calls `extractBearerToken(AUTH_FILE)`
      // could read a partial JSON document and fail with a cryptic parse error.
      if (workerInfo.config.workers > 1) {
        throw new Error(
          `[loggedInContext] Detected workers=${workerInfo.config.workers} in ` +
            `playwright.config.ts but AUTH_FILE is a single shared path ` +
            `(.auth/ProjectOwner.json). Multiple workers writing concurrently ` +
            `will race storageState writes and any peer worker reading the ` +
            `bearer token from disk mid-write will see malformed JSON. Either ` +
            `revert to workers=1 or refactor AUTH_FILE to be per-worker.`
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

      // Bootstrap-complete gate: Navigate to a page and wait for Angular to bootstrap.
      // After storageState restore, the session tokens are already in localStorage.
      // Use an explicit 90s timeout (matching login-helper.ts) so Cognito's redirect
      // chain and Angular's app-init do not hit the 30s navigationTimeout from config.
      try {
        await page.goto("/estimates", { timeout: 90_000, waitUntil: "domcontentloaded" });
        await page.locator("#add-estimate").waitFor({
          state: "visible",
          timeout: 60_000,
        });
      } catch (e) {
        // The most common cause is an expired or invalid cached auth token — Cognito's
        // redirect chain never completes within the 90s window. Delete the stale cache
        // so the next run's global-setup performs a fresh login automatically.
        if (fs.existsSync(AUTH_FILE)) {
          fs.unlinkSync(AUTH_FILE);
          console.warn(
            `[loggedInContext] Navigation to /estimates failed — deleted stale auth cache "${AUTH_FILE}". ` +
              `Re-run to trigger a fresh Cognito login.`
          );
        }
        throw e;
      }

      // Write the post-bootstrap storageState back to AUTH_FILE so that any
      // token silently refreshed by the app during Angular init is captured.
      // API fixtures read tokens from AUTH_FILE at test time — without this
      // write they would read the pre-refresh token and get 401s mid-suite.
      await context.storageState({ path: AUTH_FILE });
      console.log(
        `[loggedInContext] Restored from cached auth state; storageState refreshed; ready for test.`
      );

      await use(context);
      await context.close();
    },
    { scope: "worker", timeout: 180_000 },
  ],

  /**
   * Hand back the long-lived Page that {@link loggedInContext} created
   * during login. NEVER call `context.newPage()` from a test — a fresh
   * tab gets its own Angular bootstrap and loses the in-memory NgRx
   * state that this whole fixture stack exists to preserve.
   */
  loggedInPage: [
    async ({ loggedInContext }, use) => {
      const existing = loggedInContext.pages();
      if (existing.length === 0) {
        throw new Error(
          "[loggedInPage] loggedInContext has no pages — the fixture must " +
            "have created and yielded a page. Check that the context was " +
            "properly initialized."
        );
      }
      await use(existing[0]);
    },
    { scope: "worker" },
  ],

  /**
   * Override the built-in `page` fixture to return the worker-scoped
   * {@link loggedInPage}. All tests receive the same long-lived Page across
   * every test in the worker. Every spec must call its own `page.goto()` at
   * the start to put the page on a known URL — relying on it being "where the
   * previous test left it" couples tests and breaks when another test is
   * inserted between them.
   */
  page: async ({ loggedInPage }, use) => {
    await use(loggedInPage);
  },

  /**
   * Read the Bearer token from AUTH_FILE once per worker, after loggedInContext
   * has written the refreshed storageState to disk. Consumed by API fixtures —
   * tests and API fixtures must never call `extractBearerToken` directly.
   */
  bearerToken: [
    async ({ loggedInContext: _ }, use) => {
      await use(extractBearerToken(AUTH_FILE));
    },
    { scope: 'worker' },
  ],

  /**
   * API base URL resolved once per worker from the active environment config.
   * Uses `platformServicesApiBaseUrl` when available, falling back to `baseUrl`.
   */
  apiBaseUrl: [
    async ({ envConfig }, use) => {
      await use(envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl);
    },
    { scope: 'worker' },
  ],

  /**
   * Pre-configured Cost Libraries API client authenticated with the current
   * session's Bearer token. Token and base URL are resolved once per worker
   * via the worker fixtures above.
   */
  costLibrariesApi: async ({ request, bearerToken, apiBaseUrl }, use) => {
    await use(new CostLibraries(request, bearerToken, apiBaseUrl));
  },
});

export { expect, AUTH_FILE };
