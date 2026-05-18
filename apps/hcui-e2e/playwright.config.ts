/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { defineConfig, devices } from '@playwright/test';
import { ConfigurationHelper } from './src/Core/Configuration/configuration-helper';

/**
 * Playwright configuration for hcui-e2e.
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

// Single source of truth for the base URL — always read from the active env JSON.
const baseURL = ConfigurationHelper.environmentConfiguration.baseUrl;

const isCI = !!process.env['CI'];
// Only start the local dev server when targeting localhost.
const isLocalhost = baseURL.includes('localhost') || baseURL.includes('127.0.0.1');

export default defineConfig({
  testDir: './src/Tests',

  // Resolve Azure App Config credentials once before any worker starts.
  globalSetup: require.resolve('./global-setup'),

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

  /** Sequential execution — prevents data collisions on shared Estimates/Projects data. */
  fullyParallel: false,

  /** Fail the build on CI if test.only is left in source. */
  forbidOnly: isCI,

  /** Retry failed tests on CI only. */
  retries: isCI ? 2 : 0,

  /**
   * Always 1 worker to enforce sequential execution and prevent shared-environment
   * data collisions when manipulating Estimates or Projects. Scale up only after
   * full test isolation is validated.
   */
  workers: 1,

  reporter: [
    ['html', { outputFolder: '../../dist/playwright-report/hcui-e2e', open: 'never' }],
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
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
      // EstMep specs go through the worker-scoped `loggedInContext`
      // fixture in `src/Fixtures/index.ts` for their session, not the
      // chromium project's default unauthenticated context. Skip them
      // here so they only run under their own project below.
      testIgnore: /EstMep[\\/]/,
    },

    // EstMep tests — each worker drives a fresh Cognito UI login on
    // first use (see the `loggedInContext` worker fixture in
    // `src/Fixtures/index.ts`) and reuses the resulting BrowserContext
    // + Page for every test in the worker. We deliberately do NOT set
    // `storageState` here: the previous `storageState`-replay design
    // restored cookies + localStorage but lost the in-memory NgRx
    // state populated by the login bootstrap chain, which the takeoff
    // route resolver depends on. Keeping the live login context alive
    // for the worker's lifetime is what the legacy Selenium suite does
    // and is what makes the dblclick → takeoff navigation reliable.
    {
      name: 'EstMep-ProjectOwner',
      testMatch: /EstMep[\\/].*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
      },
    },

    // Standalone Cognito login validation. Kept for ad-hoc verification
    // that the login flow itself still works (useful when triaging
    // credential or Cognito changes), and as a way to regenerate
    // `.auth/ProjectOwner.json` for non-EstMep flows that still rely on
    // storageState. NOT a dependency of EstMep-ProjectOwner anymore —
    // that project performs its own UI login via the worker fixture.
    {
      name: 'EstMep-setup',
      testMatch: /EstMep[\\/]auth\.setup\.ts/,
      timeout: 90000,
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
          command: 'nx run hcui:serve',
          url: baseURL,
          reuseExistingServer: !isCI,
          timeout: 240_000,
        },
      }
    : {}),
});
