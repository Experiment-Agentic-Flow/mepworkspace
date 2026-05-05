/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';
import { resolve } from 'path';

// Use __dirname so dotenv always finds .env relative to this config file,
// regardless of the working directory VS Code's Playwright extension uses.
config({ path: resolve(__dirname, '.env') });

/**
 * Playwright configuration for hcui-e2e.
 *
 * Environments are selected via the HCUI_BASE_URL environment variable.
 * If unset, defaults to localhost:4200 with webServer auto-start.
 *
 * Run all tests:           npx playwright test
 * Run headed:              npx playwright test --headed
 * Run with UI mode:        npx playwright test --ui
 * Run specific file:       npx playwright test src/tests/app-basic.spec.ts
 * View HTML report:        npx playwright show-report
 */

const baseURL = process.env['HCUI_BASE_URL'] ?? 'http://localhost:4200';
const isCI = !!process.env['CI'];
const isRemote = !!process.env['HCUI_BASE_URL'];
const automationLogin = process.env['AUTOMATION_LOGIN'] === 'true';

// Guard: AUTOMATION_LOGIN requires an explicit HCUI_BASE_URL so the bypass
// flag can never fire against an unintended environment.
if (automationLogin && !isRemote) {
  throw new Error(
    'AUTOMATION_LOGIN=true requires HCUI_BASE_URL to be set. ' +
      'Set HCUI_BASE_URL to the target environment URL before enabling the automation bypass.',
  );
}

export default defineConfig({
  testDir: './src/tests',

  /** Run test files in parallel. */
  fullyParallel: true,

  /** Fail the build on CI if test.only is left in source. */
  forbidOnly: isCI,

  /** Retry failed tests on CI only. */
  retries: isCI ? 2 : 0,

  /** Limit workers on CI to avoid resource contention. */
  workers: isCI ? 1 : undefined,

  reporter: [
    ['html', { outputFolder: '../../dist/playwright-report/hcui-e2e', open: 'never' }],
    ['list'],
  ],

  use: {
    baseURL,
    automationLogin,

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
   * Only start the local dev server when no HCUI_BASE_URL is provided.
   * When targeting a deployed environment, skip the webServer entirely.
   * On CI, the server is expected to be running separately.
   */
  ...(isRemote
    ? {}
    : {
        webServer: {
          command: 'nx run hcui:serve',
          url: baseURL,
          reuseExistingServer: !isCI,
          timeout: 240_000,
        },
      }),
});
