/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { defineConfig, devices } from '@playwright/test';
import { ConfigurationHelper } from './src/Core/Configuration/configuration-helper';

/**
 * Playwright configuration for admin-assist-portal-e2e.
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
   */
  timeout: 30_000,

  /**
   * Web-first assertion polling window. Playwright retries the assertion until
   * this deadline before failing. 10 s covers Angular/NgRx state transitions.
   */
  expect: { timeout: 10_000 },

  /** Sequential execution — prevents data collisions on shared data. */
  fullyParallel: false,

  /** Fail the build on CI if test.only is left in source. */
  forbidOnly: isCI,

  /** Retry failed tests on CI only. */
  retries: isCI ? 2 : 0,

  workers: 1,

  reporter: [
    ['html', { outputFolder: '../../dist/playwright-report/admin-assist-portal-e2e', open: 'never' }],
    ['list'],
  ],

  use: {
    baseURL,

    /**
     * Per-action timeout — applies to every click(), fill(), etc.
     */
    actionTimeout: 10_000,

    /**
     * Navigation timeout — applies to page.goto() and page.waitForURL().
     */
    navigationTimeout: 30_000,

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
    },
  ],

  /**
   * Only start the local dev server when the resolved base URL is localhost.
   */
  ...(isLocalhost
    ? {
        webServer: {
          command: 'nx run admin-assist-portal:serve',
          url: baseURL,
          reuseExistingServer: !isCI,
          timeout: 240_000,
        },
      }
    : {}),
});
