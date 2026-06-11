/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  type BrowserContext,
  type Page,
} from "@playwright/test";

import { test as base, expect } from "../core/configuration/fixtures";
import { AUTH_FILE } from "../auth/constants";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type AppFixtures = {};

export type AppWorkerFixtures = {
  /** Worker-scoped BrowserContext restored from the cached auth state written by global-setup. */
  loggedInContext: BrowserContext;
  /** The single Page belonging to {@link loggedInContext}, shared across all tests in the worker. */
  loggedInPage: Page;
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
      await page.goto("/estimates", { timeout: 90_000, waitUntil: "domcontentloaded" });
      await page.locator("#add-estimateButton").waitFor({
        state: "visible",
        timeout: 60_000,
      });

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
});

export { expect, AUTH_FILE };
