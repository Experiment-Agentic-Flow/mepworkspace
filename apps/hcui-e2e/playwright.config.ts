/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { defineConfig, devices } from '@playwright/test';
import { ConfigurationHelper } from './src/core/configuration/configuration-helper';

/**
 * Playwright configuration for hcui-e2e.
 *
 * To switch environments, change "executionEnvironment" in config/app-execution-env.json.
 * Each environment JSON (dev-env.json, stg-env.json, local-env.json) contains the correct
 * BaseUrl and credential keys for that environment — no environment variables are required.
 *
 * Run all tests:        npx playwright test
 * Run headed:           npx playwright test --headed
 * Run with UI mode:     npx playwright test --ui
 * Run specific file:    npx playwright test src/tests/est-mep/create-project.spec.ts
 * View HTML report:     npx playwright show-report
 */

// Single source of truth for the base URL — always read from the active env JSON.
const baseURL = ConfigurationHelper.environmentConfiguration.baseUrl;

const isCI = !!process.env['CI'];
// Only start the local dev server when targeting localhost.
const isLocalhost = baseURL.includes('localhost') || baseURL.includes('127.0.0.1');

export default defineConfig({
  testDir: './src/tests',

  // Resolve Azure App Config credentials once before any worker starts.
  // global-setup.ts ALSO performs an initial headless Cognito login and writes
  // .auth/ProjectOwner.json so tests that read AUTH_FILE before the worker
  // fixture has run (none in the EstMep suite, but defensive) still see a
  // valid storageState. The EstMep-ProjectOwner project additionally re-logs
  // in per worker via the `loggedInContext` worker fixture in src/fixtures
  // (preserves the in-memory NgRx state the takeoff route resolver needs).
  globalSetup: './global-setup.ts',

  /**
   * Global teardown — runs ONCE in the main process after all workers finish
   * (pass, fail, or Playwright-level timeout / --max-failures). Deletes the
   * shared drawing-bearing estimate (project + drawings + scales + estimate)
   * provisioned by Drawing.seed.spec.ts so no orphaned resources accumulate
   * across suite runs.
   *
   * Why here rather than a fixture `finally` block: a SIGINT/SIGTERM kill
   * during a test run bypasses `finally` blocks in worker processes entirely.
   * The main-process teardown is the last reliable hook in Playwright's
   * lifecycle and is the correct home for "must-delete" global resources.
   *
   * Note: a hard SIGKILL / OOM-kill will still bypass this. The seed's own
   * idempotency guard (GET the stale id → 404 → provision fresh) ensures
   * the NEXT seed run self-heals without operator intervention.
   */
  globalTeardown: './global-teardown.ts',

  /**
   * Global per-test timeout (ms). Individual specs may override with test.setTimeout().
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
   * Always 1 worker. Two independent constraints currently force this:
   *   1. Shared environment data — the EstMep suite mutates Estimates,
   *      Projects, and Layers in the dev tenant. Parallel workers would
   *      collide on resource names and the per-test teardown sequence
   *      can race a peer worker's create. Resource-name suffixes
   *      (see `Utils/run-id.ts`) handle within-worker collisions only.
   *   2. Shared auth file — `AUTH_FILE` (`.auth/ProjectOwner.json`) is
   *      a single static path. The `loggedInContext` worker fixture in
   *      `src/fixtures/index.ts` writes the live storageState to that
   *      path so the API helpers can read the bearer token from disk.
   *      With >1 worker, peer workers would race overwriting writes
   *      and any concurrent `extractBearerToken(AUTH_FILE)` read could
   *      see a partial JSON document, surfacing as a cryptic parse
   *      error instead of an auth failure.
   *
   * `loggedInContext` enforces (2) at runtime: it throws on
   * `workerInfo.config.workers > 1` with a pointer to the migration
   * steps, so this constraint cannot be silently violated.
   *
   * To scale workers, both (1) and (2) must be addressed — make
   * AUTH_FILE per-worker AND audit every shared resource name for
   * inter-worker collision.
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
      // fixture in `src/fixtures/index.ts` for their session, not the
      // chromium project's default unauthenticated context. Skip them
      // here so they only run under their own project below.
      testIgnore: /est-mep[\\/]/,
    },

    // EstMep tests — each worker uses the `loggedInContext` worker fixture
    // (see `src/fixtures/index.ts`) which reuses the cached
    // `.auth/ProjectOwner.json` session when the token is still valid, and
    // falls back to a full Cognito UI login only when it has expired. The
    // resulting BrowserContext + Page are kept alive for the worker's
    // lifetime and reused by every test in the worker, preserving the
    // in-memory NgRx state that the takeoff route resolver depends on.
    // We deliberately do NOT set `storageState` here: the project-level
    // storageState option would create a new context per test (losing the
    // in-memory NgRx state); session management is handled entirely by the
    // `loggedInContext` fixture instead.
    {
      name: 'EstMep-ProjectOwner',
      testMatch: /est-mep[\\/].*\.spec\.ts/,
      testIgnore: [
        /est-mep[\\/].*\.seed\.spec\.ts/,
        // Exclude subdirectories reserved for dedicated-logon projects below.
        /est-mep[\\/](us-pro|us-mech|us-elec|uk-elec|sx-us-elec|sx-uk-elec)[\\/]/,
      ],      // Override the global 30 s timeout for every EstMep test.
      // The worker-scoped `loggedInContext` fixture performs a full
      // Cognito UI login (60–120 s) and `sharedDrawingTakeoffEstimate`
      // may additionally run auto-provisioning API calls. Both phases
      // count against the FIRST test's timeout in a fresh worker.
      // 300 s is the safe floor; individual specs that need longer
      // (e.g. graphical assembly edit/re-takeoff) still call
      // `test.setTimeout(600_000)` to extend beyond this baseline.
      timeout: 300_000,      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
      },
    },

    // ── Dedicated-logon projects ─────────────────────────────────────────────
    // Each project maps a RegionIndustryId (accountId) to a test subdirectory.
    // Tests placed under src/tests/est-mep/<subdir>/ automatically run under
    // the matching account.  Seed specs (*.seed.spec.ts) are excluded across
    // all dedicated-logon projects — they always run under ProjectOwner.
    //
    // To add tests for a new account:
    //   1. Create the subdirectory under src/tests/est-mep/.
    //   2. Add the corresponding user to every environment JSON under
    //      config/environments/ following the existing UserList schema.
    //   3. (If needed) Add a new project entry below with the matching
    //      accountId and testMatch pattern.

    {
      name: 'EstMep-USPro',
      testMatch: /est-mep[\\/]us-pro[\\/].*\.spec\.ts/,
      testIgnore: /\.seed\.spec\.ts/,
      timeout: 300_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        accountId: 'USPro',
      },
    },
    {
      name: 'EstMep-USMech',
      testMatch: /est-mep[\\/]us-mech[\\/].*\.spec\.ts/,
      testIgnore: /\.seed\.spec\.ts/,
      timeout: 300_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        accountId: 'USMech',
      },
    },
    {
      name: 'EstMep-USElec',
      testMatch: /est-mep[\\/]us-elec[\\/].*\.spec\.ts/,
      testIgnore: /\.seed\.spec\.ts/,
      timeout: 300_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        accountId: 'USElec',
      },
    },
    {
      name: 'EstMep-UKElec',
      testMatch: /est-mep[\\/]uk-elec[\\/].*\.spec\.ts/,
      testIgnore: /\.seed\.spec\.ts/,
      timeout: 300_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        accountId: 'UKElec',
      },
    },
    {
      name: 'EstMep-SXUSElec',
      testMatch: /est-mep[\\/]sx-us-elec[\\/].*\.spec\.ts/,
      testIgnore: /\.seed\.spec\.ts/,
      timeout: 300_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        accountId: 'SXUSElec',
      },
    },
    {
      name: 'EstMep-SXUKElec',
      testMatch: /est-mep[\\/]sx-uk-elec[\\/].*\.spec\.ts/,
      testIgnore: /\.seed\.spec\.ts/,
      timeout: 300_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        accountId: 'SXUKElec',
      },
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
