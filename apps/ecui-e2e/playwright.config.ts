/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { defineConfig, devices } from '@playwright/test';
import { join } from 'path';
import { ConfigurationHelper } from './src/core/configuration/configuration-helper';

/**
 * Playwright configuration for ecui-e2e.
 *
 * To switch environments, change "executionEnvironment" in config/app-execution-env.json.
 * Each environment JSON (DevEnv.json, StgEnv.json, LocalEnv.json) contains the correct
 * BaseUrl and credential keys for that environment — no environment variables are required.
 *
 * Run all tests:        npx playwright test
 * Run headed:           npx playwright test --headed
 * Run with UI mode:     npx playwright test --ui
 * Run specific file:    npx playwright test src/Tests/Login/Login.spec.ts
 * View HTML report:     npx playwright show-report
 */

// Anchor config/ resolution to this file's directory so the VS Code/Cursor Test
// Explorer (which may set process.cwd() to the monorepo root) still finds the
// config folder correctly. The env var is the official escape hatch provided by
// ConfigurationHelper; we only set it when nothing external already set it.
if (!process.env['PLAYWRIGHT_CONFIG_DIR']) {
  process.env['PLAYWRIGHT_CONFIG_DIR'] = join(__dirname, 'config');
}

// Single source of truth for the base URL — always read from the active env JSON.
const baseURL = ConfigurationHelper.environmentConfiguration.baseUrl;

const isCI = !!process.env['CI'];
// Only start the local dev server when targeting localhost.
const isLocalhost = baseURL.includes('localhost') || baseURL.includes('127.0.0.1');

export default defineConfig({
  testDir: './src/tests',

  // Resolve Azure App Config credentials once before any worker starts.
  // global-setup.ts also performs a headless Cognito login when the cached
  // token is missing or near expiry, writing .auth/ProjectOwner.json so API
  // fixtures can read a bearer token before the worker fixture runs.
  globalSetup: require.resolve('./global-setup'),

  /**
   * Global teardown — runs ONCE after all workers finish. Deletes cost
   * libraries registered in config/environments/.runtime-ids.json when
   * per-test afterEach cleanup failed or the suite was interrupted.
   */
  globalTeardown: require.resolve('./global-teardown'),

  /**
   * Global per-test timeout (ms). Individual specs may override with test.setTimeout().
   * Login.spec.ts overrides to 90 000 ms to account for Cognito redirect latency.
   */
  timeout: 30_000,

  /**
   * Web-first assertion polling window. Playwright retries the assertion until
   * this deadline before failing. 10 s covers Angular/NgRx state transitions.
   */
  expect: { timeout: 10_000 },

  /** Fail the build on CI if test.only is left in source. */
  forbidOnly: isCI,

  /** Retry failed tests on CI only. */
  retries: isCI ? 2 : 0,

  /**
   * Always 1 worker to enforce sequential execution and prevent shared-environment
   * data collisions when manipulating cost libraries. Scale up only after full
   * test isolation is validated.
   */
  workers: 1,

  reporter: [
    ['html', { outputFolder: '../../dist/playwright-report/ecui-e2e', open: 'never' }],
    ['list'],
  ],

  use: {
    baseURL,

    /**
     * Per-action timeout — applies to every click(), fill(), etc.
     * Playwright's auto-waiting polls for visible + stable + enabled within this window.
     * Never use page.waitForTimeout(); rely on these actionability checks instead.
     */
    actionTimeout: 10_000,

    /**
     * Navigation timeout — applies to page.goto() and page.waitForURL().
     * Kept at 30 s to match the per-test timeout ceiling.
     */
    navigationTimeout: 30_000,

    /**
     * Run headless on CI, headed locally. Playwright already defaults to
     * headless when CI=true, but being explicit here makes the intent clear
     * and searchable.
     */
    headless: isCI,

    /** Collect a trace on the first retry of a failed test for debugging. */
    trace: 'on-first-retry',

    /** Capture a screenshot only when a test fails. */
    screenshot: 'only-on-failure',

    /** Record video only when a test fails. */
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1920, height: 1080 } },
      testIgnore: /\.seed\.spec\.ts/,
    },
  ],

  /**
   * Only start the local dev server when the resolved base URL is localhost.
   * When targeting any deployed environment (dev, stg, prod) the web server
   * is skipped automatically — no env vars required.
   * On CI, the server is expected to be running separately.
   */
  ...(isLocalhost
    ? {
        webServer: {
          command: 'npx nx run ecui:serve',
          url: baseURL,
          reuseExistingServer: !isCI,
          timeout: 240_000,
        },
      }
    : {}),
});
