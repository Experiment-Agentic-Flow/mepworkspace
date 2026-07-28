/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  request as apiRequest,
  expect as baseExpect,
  type BrowserContext,
  type Page,
  type TestInfo,
} from '@playwright/test';
import { randomUUID } from 'crypto';

import { test as base, expect } from '../core/configuration/fixtures';
import { Projects } from '../apis/projects/projects';
import { Estimates } from '../apis/estimates/estimates';
import { Layers } from '../apis/layers/layers';
import { CustomLibraries } from '../apis/custom-libraries/custom-libraries';
import { Drawings } from '../apis/drawings/drawings';
import { Favorites } from '../apis/favorites/favorites';
import type { IDrawing, IScale } from '../core/configuration/types';
import { SCALE_TYPE_IMPERIAL } from '../core/configuration/types';
import { AllEstimatesPage } from '../pages/all-estimates.page';
import {
  extractBearerToken,
  extractUserId,
  readConnectLicenseId,
  readUserApplicationSettings,
  readTokenExpiry,
} from "../auth/token-helper";
import { authFileForUser } from "../auth/constants";
import { loginToSite } from "../auth/login-helper";
import { provisionDrawingEstimateDirectly } from "../utils/provision-drawing-directly";
import {
  saveDrawingEstimateIds,
  resolveActiveEnvPath,
  readRuntimeIds,
  clearRuntimeIdsFile,
} from '../utils/save-env-ids';
import { registerOrphanProject, unregisterOrphanProject } from '../utils/orphan-project-registry';
import { sanitiseAfterTest } from '../utils/ui-state-recovery';
import {
  type WorkerState,
  type TestProfile,
  resolveTestProfile,
  recoverManagedPageBefore,
  recordManagedPageOutcome,
} from './managed-page';

/**
 * Default Trimble Connect Organisation API host used by the layers
 * fixture when the active environment JSON does not specify one. The
 * dev tenant we currently run against lives in the US East region, so
 * the matching org-api endpoint is `org-api.us-east-1.stage.connect.trimble.com`.
 * Environments whose data region differs should set
 * `layersApiBaseUrl` in their environment JSON to override.
 */
const DEFAULT_LAYERS_API_BASE_URL = 'https://org-api.us-east-1.stage.connect.trimble.com';

/**
 * Default Topaz Trimble Assemblies catalog host used by the favourites
 * fixture when the active environment JSON does not specify one.
 *
 * Verified against
 * `libs/shared/estimating/content/topaz/tokens.ts:27-42` —
 * `TOPAZ_ASSEMBLIES_URI` resolves to this exact value for both `dev`
 * and `stg` environments (the dev tenant we currently run against
 * shares the stage Topaz instance, per the product code's
 * `case 'dev': case 'stg':` switch arm).
 *
 * Environments whose Topaz host differs should set
 * `topazAssembliesApiBaseUrl` in their environment JSON to override.
 */
const DEFAULT_TOPAZ_ASSEMBLIES_API_BASE_URL = 'https://stg-topaz.mepdevelopment.net/assembly';

/**
 * Default base URL for the Topaz Component Discovery API. Shared by dev, stg,
 * and local environments — all three point at the same staging Trimble Cloud
 * origin. Environments that override it set `topazComponentDiscoveryBaseUrl`
 * in their env JSON.
 */
export const DEFAULT_TOPAZ_COMPONENT_DISCOVERY_BASE_URL = 'https://cloud.stage.api.trimblecloud.com/topaz/discovery/v3';

/**
 * Allowlist of non-production hostnames that the API fixtures will talk to.
 * Centralised here so the same guard protects both `projectsApi`,
 * `estimatesApi`, and `sharedTakeoffEstimate` — anything that creates,
 * mutates, or deletes data must run through this gate.
 *
 * Patterns:
 *   \.stage\.            — Trimble Connect stage hosts, e.g. app.stage.connect.trimble.com
 *   \.stg\.              — alternate stage segment
 *   \b\.dev\.            — any .dev. segment that follows a word boundary
 *   \btest\.             — test.* hostnames
 *   localhost            — local dev
 *   (dev|stg|staging|test)-[^.]+\.trimbleplatform\.ninja$
 *                        — anchored prefix check: only subdomains whose first
 *                          label starts with a known non-production prefix
 *                          AND whose host ends with `.trimbleplatform.ninja`
 *                          are allowed. Prevents an attacker-controlled name
 *                          like `evil-trimbleplatform.ninja.attacker.com` (or
 *                          a future `prod-*.trimbleplatform.ninja`) from
 *                          passing the guard.
 */
const ALLOWED_API_HOSTS =
  /\.stage\.|\.stg\.|\b\.dev\.|\btest\.|localhost|\b(dev|stg|staging|test)-[^.]+\.trimbleplatform\.ninja$|\b(dev|stg|staging|test)-[^.]+\.mepdevelopment\.net$/i;

/**
 * Asserts that `apiBaseUrl` resolves to a non-production hostname before the
 * caller wires it into a destructive API client. Throws with a clear message
 * if the URL is unrecognised so the test fails fast in setup rather than at
 * the first POST/DELETE call.
 */
function assertNonProdHost(apiBaseUrl: string, fixtureName: string): void {
  const hostname = new URL(apiBaseUrl).hostname;
  if (!ALLOWED_API_HOSTS.test(hostname)) {
    throw new Error(
      `[${fixtureName} fixture] Hostname "${hostname}" is not a recognised non-production host. ` +
        `Only dev, stage, .ninja non-prod subdomains, .test., and localhost URLs are permitted. ` +
        `Check the active environment JSON's *ApiBaseUrl values or target a non-production environment.`
    );
  }
}

/**
 * Read-only handle to the Project + Estimate that every takeoff-type test in
 * a worker shares. Created once per worker, torn down when the worker exits.
 */
export interface ISharedTakeoffEstimate {
  readonly projectId: string;
  readonly projectName: string;
  readonly estimateId: string;
  readonly estimateName: string;
  /** Drawing id if a drawing was uploaded and converted. */
  readonly drawingId?: string;
  /** Scale id if a drawing was uploaded and calibrated. */
  readonly scaleId?: string;
  /** Full drawing row returned by the platform, if available. */
  readonly drawing?: IDrawing;
  /** Scale applied to the drawing, if available. */
  readonly scale?: IScale;
}

/**
 * Read-only handle to the single, persistent shared drawing-bearing
 * estimate that every graphical takeoff UI test in the worker reuses
 * (HON-38503). Mirrors how non-graphical takeoff tests share
 * {@link ISharedTakeoffEstimate} — the estimate, project, drawing,
 * and calibrated scale persist across runs. Each test annotates,
 * commits, and deletes only its own line items + linked annotation
 * groups at teardown (`Estimates.deleteLineItems` accepts both lists
 * in one atomic saga POST).
 *
 * Provisioned ONCE per environment by `drawing-seed.spec.ts`; the
 * resulting ids are pasted into the env JSON under
 * `SharedDrawingTakeoffEstimateId` / `SharedDrawingTakeoffProjectId`.
 *
 * Distinct from {@link ISharedTakeoffEstimate} because the two
 * fixtures serve different workflows:
 *   - `sharedTakeoffEstimate` is for grid-based / non-graphical
 *     takeoff (Items tab, Favourites tab, Assemblies tab) and is
 *     created fresh per-worker.
 *   - `sharedDrawingTakeoffEstimate` is for canvas-based takeoff
 *     (Drawings view, annotation tools, right-click commit) and is
 *     reused from the env config across all runs.
 *
 * Tests that need both can depend on both.
 */
export interface ISharedDrawingTakeoffEstimate {
  readonly projectId: string;
  readonly estimateId: string;
  readonly estimateName: string;
  /** id of the (single) drawing that lives on the shared estimate. */
  readonly drawingId: string;
  readonly drawingName: string;
  /** Resolved scale applied to {@link drawingId}, including the FK id. */
  readonly scale: IScale;
  /** Full drawing row as returned by the platform GET /drawing/list call. */
  readonly drawing: IDrawing;
}

/**
 * Handle returned by the `lineItemCleanup` fixture.
 *
 * Call `setEstimateId` before any side-effecting step so the teardown
 * knows which estimate to delete from. Call `stashIds` after each
 * successful POST to register the created ids. On the happy path call
 * `deleteAll` at the end of the test body — teardown then becomes a
 * no-op. On the failure path the fixture's own teardown drains any
 * remaining ids automatically.
 */
export interface LineItemCleanupFixture {
  /**
   * Record the estimate id that owns all line items created in this
   * test. Must be called before any side-effecting step.
   */
  setEstimateId(id: string): void;
  /**
   * Drain a parent line item (parent id + every child id) into the
   * cleanup Set. Safe to call multiple times with different line items.
   *
   * @throws if {@link setEstimateId} has not been called first — misuse
   * is surfaced immediately rather than silently skipping cleanup.
   */
  stashIds(lineItem: { id: string; children?: readonly { id: string }[] }): void;
  /**
   * Explicitly delete all stashed ids. Call at the end of the test
   * body on the happy path — proves the delete API works and clears
   * the Set so the fixture teardown becomes a no-op.
   *
   * Unlike the fixture teardown this call is NOT wrapped in try/catch:
   * a delete failure on the happy path should fail the test.
   */
  deleteAll(estimatesApi: Estimates): Promise<void>;
}

/**
 * Type declaration for all custom page-object fixtures available in tests.
 * Add new page objects here as the test suite grows.
 */
export type AppFixtures = {
  /** Pre-configured Projects API client authenticated with the current session's Bearer token. */
  projectsApi: Projects;
  /**
   * Pre-configured Estimates API client (estimatedata + estimatelineitem +
   * takeofforchestrators) authenticated with the current session's Bearer
   * token. Mirrors the {@link projectsApi} pattern, including the prod-host
   * guard.
   */
  estimatesApi: Estimates;
  /**
   * Pre-configured helper that creates a new estimate and immediately seeds
   * it with a Trade Service line item via API. Use this helper directly in
   * tests instead of through a custom fixture.
   */
  // TODO(HON-38725): wire up `estimateWithTakeoffItemApi` fixture when needed.
  /**
   * Pre-configured Custom Libraries API client (List Management service)
   * authenticated with the current session's Bearer token.
   *
   * Hosted on the SAME MEP Platform Services origin as `estimatesApi` —
   * the List Management service lives at
   * `${platformServicesUrl}/contentlistmanager`, so the fixture reuses
   * `envConfig.estimatesApiBaseUrl` (with the standard
   * `projectsApiBaseUrl` / `baseUrl` fallback chain) and the client
   * appends the `/contentlistmanager` path internally. No separate env
   * field is required.
   *
   * Used by HON-38417 to provision a Count- (or Length-) based Custom
   * Library and clean up residuals from prior failed runs.
   */
  customLibrariesApi: CustomLibraries;
  /**
   * Pre-configured Drawings API client (drawings + conversion + scales
   * sub-services) authenticated with the current session's Bearer
   * token. Mirrors the {@link estimatesApi} pattern, including the
   * prod-host guard.
   *
   * Used by:
   *   - `drawing-seed.spec.ts` — drives the full upload + convert +
   *     calibrate pipeline once per environment.
   *   - `sharedDrawingTakeoffEstimate` (worker fixture below) — reads
   *     the drawings list after the orchestrator-copy completes, to
   *     verify the COPY actually carried the drawing across.
   *   - Future graphical takeoff scenario specs — annotation cleanup,
   *     drawing-state assertions.
   */
  drawingsApi: Drawings;
  /**
   * Pre-configured Favourites API client (List Management +
   * Topaz Assemblies catalog) authenticated with the current session's
   * Bearer token.
   *
   * Hosts:
   *   - List Management: `${platformServicesUrl}/contentlistmanager`
   *     (shared with `estimatesApi` / `customLibrariesApi`).
   *   - Topaz catalog search: `envConfig.topazAssembliesApiBaseUrl`
   *     (default `https://stg-topaz.mepdevelopment.net/assembly`).
   *
   * Used by HON-38428 to seed a favourites list with a Trimble Assembly
   * via API (Topaz search → resolve assemblyId → POST item) and to
   * reset / clean up favourites at test boundaries. Both hosts pass
   * through `assertNonProdHost` so the fixture cannot accidentally
   * mutate production data.
   */
  favoritesApi: Favorites;
  /**
   * Per-test line-item cleanup scaffold.
   *
   * Owns the `Set<string>` of created ids and the target `estimateId`.
   * Automatically calls `deleteLineItems` in teardown if the test did
   * not already call `deleteAll()` explicitly on the happy path.
   * The only difference between the two specs that use this fixture
   * is the log prefix string, which is supplied via `setEstimateId`
   * and stashed internally.
   */
  lineItemCleanup: LineItemCleanupFixture;

  /** Auto-run inter-test UI reset for shared worker page state. */
  _interTestUiRecovery: void;
  /**
   * A test-scoped handle to the worker-scoped `Page` with an intelligent
   * before/after lifecycle wrapper. Replaces `page` in tests that require
   * profile-aware state recovery:
   *
   *   - Fast path: previous test passed → no-op before-phase.
   *   - Slow path: previous test failed → full bootstrap navigation
   *     (all three NgRx-bootstrap gates) before the test body runs.
   *
   * Tests that use `managedPage` should NOT also destructure `page`
   * separately — they are the same underlying `Page` object.
   */
  managedPage: Page;
};

/**
 * Mutable worker-scoped state shared by `managedPage` across the lifetime
 * of the worker. Aliased from `WorkerState` (defined in `managed-page.ts`)
 * so callers that import only from `fixtures/index.ts` have a single entry
 * point.
 */
export type IWorkerTestOutcome = WorkerState;

export type AppWorkerFixtures = {
  /**
   * Worker-scoped BrowserContext that has been driven through a full
   * Cognito UI login (HCUI's standard sign-in flow). Stays alive for
   * the worker's lifetime so the in-memory NgRx state populated by the
   * login bootstrap chain (auth/identity/permissions/license/customer
   * forest) is reused by every test instead of being discarded.
   *
   * Why this fixture exists (R2):
   *   The previous design used `storageState` replay — `auth.setup.ts`
   *   (now removed; replaced by `global-setup.ts`) logged in once,
   *   saved cookies + localStorage to disk, and every subsequent test
   *   created a fresh BrowserContext that auto-loaded that state.
   *   Cookies/localStorage came back, but the IN-MEMORY NgRx slices
   *   populated by login-time effects (which only fire when the OAuth
   *   callback route is traversed) did NOT. The takeoff route resolver
   *   subscribes via `combineLatest(...) → take(1) → filter(...)` on
   *   one of those slices, sat there waiting for an emission that
   *   never came, and the dblclick "did nothing" symptom appeared.
   *
   *   This fixture replicates the Selenium suite's `Login()` behaviour:
   *   drive the Cognito form, wait for the post-login bootstrap to
   *   actually complete (toolbar "Create Estimate" button ENABLED, not
   *   just visible), then hand the live context to the test suite.
   *
   * Also writes the resulting storageState to `AUTH_FILE` as a side
   * effect so the existing AUTH_FILE-based API helpers
   * (`extractBearerToken`, `readConnectLicenseId`,
   * `readUserApplicationSettings`) continue to work unchanged.
   */
  loggedInContext: BrowserContext;

  /**
   * Worker-scoped Page belonging to {@link loggedInContext}. This is the
   * SAME Page object across every test in the worker — opening a fresh
   * page via `context.newPage()` would lose the in-memory NgRx state
   * because each tab has its own JS runtime / Angular bootstrap, which
   * is exactly the problem `loggedInContext` exists to solve. Tests
   * must therefore reuse this Page and call their own POM `goto()` at
   * the start to put it on a known URL.
   *
   * The `page` fixture below is overridden to return this Page so
   * existing tests continue to type `async ({ page }, ...)` without
   * any caller-side change.
   */
  loggedInPage: Page;

  /**
   * Worker-scoped Project + Estimate pair shared by every UI test in the
   * worker that operates against a takeoff (HON-38253 and follow-ups).
   *
   * Created via API on first use and torn down at worker close. Per-test
   * line-item cleanup remains the test's responsibility (use the
   * `estimatesApi.deleteLineItem(...)` helper in `afterEach`).
   */
  sharedTakeoffEstimate: ISharedTakeoffEstimate;

  /**
   * Worker-scoped read-only handle to the single, persistent shared
   * drawing-bearing estimate (HON-38503). Every graphical takeoff UI
   * test in the worker reuses the same one, mirroring how
   * non-graphical tests reuse {@link sharedTakeoffEstimate}.
   *
   * How it's resolved:
   *   1. Read `envConfig.sharedDrawingTakeoffEstimateId` /
   *      `envConfig.sharedDrawingTakeoffProjectId` (provisioned ONCE
   *      per environment by `drawing-seed.spec.ts` — if either is
   *      missing the fixture throws with a remediation pointer to the
   *      seed instructions).
   *   2. GET the estimate to confirm it is still reachable for the
   *      automation user.
   *   3. `drawingsApi.listDrawingsForEstimate(...)` to confirm at
   *      least one converted drawing with a calibrated scale is
   *      present — fails loudly at fixture setup rather than a
   *      misleading "canvas not visible" timeout 60 seconds later.
   *
   * No teardown of the estimate itself — it persists across runs.
   * Per-test cleanup of line items + linked annotation groups is the
   * test's own responsibility (use the orchestrator saga's atomic
   * cleanup via `estimatesApi.deleteLineItems(estimateId, ids, annoGroupIds)`,
   * which is the same payload the audit-trail Delete button sends in
   * the UI — see
   * `libs/hcui/takeoff/estimate/feature/.../takeoff-audit-trail-grid.component.ts`).
   */
  sharedDrawingTakeoffEstimate: ISharedDrawingTakeoffEstimate;
  /**
   * Worker-scoped mutable record tracking the outcome of the last test.
   * Consumed by `_interTestUiRecovery` to decide between a fast no-op
   * path and a full bootstrap-aware recovery navigation.
   */
  workerTestOutcome: IWorkerTestOutcome;
  /**
   * The `RegionIndustryId` of the logon account this Playwright project uses.
   * Set via `use: { accountId: '...' }` in `playwright.config.ts`.
   * Defaults to `"ProjectOwner"` so existing projects require no change.
   */
  accountId: string;
  /**
   * Absolute path to the saved Cognito session file for the active account
   * (resolved from `accountId`). All fixtures that read the bearer token or
   * session data from disk should consume this worker fixture rather than
   * importing the static `AUTH_FILE` constant directly.
   */
  authFilePath: string;
};

/**
 * Extend Playwright's built-in WorkerOptions interface so `accountId` is
 * recognised as a valid option in `playwright.config.ts`'s per-project
 * `use` blocks without requiring a type cast.
 *
 * Declared here, alongside the fixture implementation, to keep the
 * option declaration and its default co-located.
 */
declare module "@playwright/test" {
  interface PlaywrightWorkerOptions {
    /**
     * The `RegionIndustryId` of the logon account for this Playwright project.
     * Maps to a `UserList` entry in the active environment JSON.
     * Defaults to `"ProjectOwner"` when not set in the project `use` block.
     */
    accountId: string;
  }
}

/**
 * Extended test with app-specific fixtures.
 * Import `test` and `expect` from this file in all spec files
 * instead of from `@playwright/test` directly.
 */
export const test = base.extend<AppFixtures, AppWorkerFixtures>({
  // ── Account identity ─────────────────────────────────────────────────────
  // Worker-scoped Playwright option. Set per-project in playwright.config.ts:
  //   use: { accountId: 'USElec' }
  // Omitting it falls back to 'ProjectOwner' so the default project
  // (EstMep-ProjectOwner) requires no change.
  accountId: ["ProjectOwner", { scope: "worker", option: true }],

  // ── Session file path ─────────────────────────────────────────────────────
  // Derived from accountId so every fixture that reads the bearer token or
  // storageState from disk uses the correct per-account file.
  authFilePath: [
    async ({ accountId }, use) => {
      await use(authFileForUser(accountId));
    },
    { scope: "worker" },
  ],

  _interTestUiRecovery: [
    // Lightweight auto sanitization that runs for EVERY test, regardless
    // of whether the test uses `managedPage`. Its sole job is to dismiss
    // DevExtreme overlays and issue a fast commit-wait navigate to
    // /all-estimates so the DOM is clean when each test starts.
    //
    // Smart routing (full bootstrap nav, outcome tracking, profile detection)
    // is the responsibility of `managedPage` for tests that opt in.
    //
    // Clean-slate skip: when `workerTestOutcome.lastTestProfile === null`,
    // no test has yet run in this worker. The browser context was just
    // created by `loggedInContext` and the page is already on a clean
    // /all-estimates route — there is nothing to sanitise before the first
    // test fires. The before-phase is skipped to avoid an unnecessary
    // reload that would add latency and re-fire the resolver unnecessarily.
    async ({ page, workerTestOutcome }, use, testInfo: TestInfo) => {
      const testLabel = testInfo.titlePath.join(' > ');

      // Before: skip on clean slate (first test in worker); otherwise
      // dismiss overlays + fast commit-wait nav to /all-estimates.
      if (workerTestOutcome.lastTestProfile !== null) {
        await sanitiseAfterTest(page, testLabel).catch((err: unknown) => {
          console.warn(
            `[ui-recovery] pre-test sanitise failed for "${testLabel}": ` +
              `${err instanceof Error ? err.message : String(err)}`
          );
        });
      } else {
        console.log(`[ui-recovery] Clean-slate worker — skipping before-phase sanitise for "${testLabel}".`);
      }

      await use();

      // After: sanitise always — leave the page clean for the next test's
      // before-phase (whether that is this auto-fixture again, or managedPage).
      await sanitiseAfterTest(page, testLabel).catch((err: unknown) => {
        console.warn(
          `[ui-recovery] post-test sanitise failed for "${testLabel}": ` +
            `${err instanceof Error ? err.message : String(err)}`
        );
      });
    },
    { auto: true },
  ],

  /**
   * Establish an authenticated BrowserContext once per worker and keep it
   * alive for the worker's lifetime. See the detailed rationale on
   * {@link AppWorkerFixtures.loggedInContext}.
   *
   * **Fast path — cached auth (token still valid):**
   *   1. Create a context pre-seeded with `storageState: AUTH_FILE`
   *      (written by the previous run's live login or by global-setup.ts).
   *   2. Navigate to `envConfig.baseUrl` so Angular bootstraps and the
   *      `ngrx-store-localstorage` meta-reducer re-hydrates the NgRx store
   *      from the restored localStorage (including `customerForest`).
   *   3. Verify `workBreakdownStructures.customerForest` and
   *      `applicationSettings` are present in localStorage.
   *
   * **Slow path — fresh Cognito UI login (token expired/missing or
   * `PLAYWRIGHT_FORCE_REAUTH=1`):**
   *   Mirrors the legacy Selenium `EstimationMEPSupporter.Login()`:
   *   1. Open a fresh context + page.
   *   2. Submit Cognito credentials and wait for the post-login landing.
   *   3. Block on the toolbar "Create Estimate" button being ENABLED
   *      — the same `WaitUntilElementIsDisplayedAndEnabled` gate
   *      Selenium relies on. The button is bound to a predicate that
   *      goes false only after the full bootstrap chain finishes
   *      hydrating the slices the takeoff resolver requires, so
   *      waiting for ENABLED (not merely VISIBLE) is critical.
   *   4. Wait for `workBreakdownStructures.customerForest` to land in
   *      localStorage — the real bootstrap-complete signal the takeoff
   *      route resolver depends on.
   *
   * Both paths persist storageState to `authFilePath` so
   * `extractBearerToken` / `readConnectLicenseId` /
   * `readUserApplicationSettings` continue to work unchanged.
   */
  loggedInContext: [
    async ({ browser, getLogin, envConfig, accountId, authFilePath }, use, workerInfo) => {
      // `authFilePath` is a per-account session file (.auth/<accountId>.json).
      // With more than one worker each worker would overwrite the file at
      // roughly the same time, and a peer worker that calls
      // `extractBearerToken(authFilePath)` from `projectsApi` /
      // `estimatesApi` / `sharedTakeoffEstimate` could read a partial
      // JSON document and fail with a cryptic parse error instead of a
      // structured auth failure.
      //
      // `playwright.config.ts` pins `workers: 1` today, so this
      // guard's negative path is unreachable in production. It exists
      // to make the next person who edits the worker count fail fast
      // with a clear pointer to the refactor work, rather than ship
      // an intermittently broken suite. To scale workers:
      //   1. Make authFilePath per-worker (e.g. include
      //      workerInfo.parallelIndex in the filename).
      //   2. Audit shared resource names (project/estimate prefixes,
      //      forest ids) for inter-worker collision the same way.
      if (workerInfo.config.workers > 1) {
        throw new Error(
          `[loggedInContext] Detected workers=${workerInfo.config.workers} in ` +
            `playwright.config.ts but authFilePath is a single shared path ` +
            `(${authFilePath}). Multiple workers writing concurrently ` +
            `will race storageState writes and any peer worker reading the ` +
            `bearer token from disk mid-write will see malformed JSON. Either ` +
            `revert to workers=1 or make authFilePath per-worker.`
        );
      }

      // Same 5-minute buffer used by global-setup.ts — tokens within this
      // window of expiry are treated as expired to avoid a token expiring
      // mid-suite.
      const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1_000;
      const FORCE_REAUTH = process.env['PLAYWRIGHT_FORCE_REAUTH'] === '1';

      const tokenExpiry = FORCE_REAUTH ? null : readTokenExpiry(authFilePath);
      const canUseCache =
        !FORCE_REAUTH && tokenExpiry !== null && tokenExpiry.getTime() - Date.now() >= TOKEN_EXPIRY_BUFFER_MS;

      let context: BrowserContext;
      let page: Page;

      if (canUseCache) {
        // ── Fast path: restore the saved session ──────────────────────────
        // Create the context with the storageState written by the previous
        // loggedInContext run (or by global-setup.ts). Angular will bootstrap
        // once and the ngrx-store-localstorage meta-reducer will re-hydrate
        // the NgRx store from the restored localStorage (including
        // workBreakdownStructures.customerForest), so the WbsNodesResolver
        // will find customerForestId on first navigation — no Cognito
        // round-trip required.
        console.log(
          `[loggedInContext] Reusing cached auth state (token valid until ` + `${tokenExpiry!.toISOString()}).`
        );
        context = await browser.newContext({
          viewport: { width: 1920, height: 1080 },
          storageState: authFilePath,
        });
        page = await context.newPage();
        // Navigate to the app so Angular bootstraps and the meta-reducer
        // re-hydrates. domcontentloaded is sufficient — we gate on the
        // localStorage checks below rather than networkidle.
        // Use 60 s here instead of the global 30 s navigationTimeout: the
        // initial Angular bootstrap on a cold CDN edge can exceed 30 s on
        // a briefly-congested dev environment without indicating a real
        // test failure.
        await page.goto(envConfig.baseUrl, { waitUntil: 'domcontentloaded', timeout: 60_000 });
      } else {
        // ── Slow path: full Cognito UI login ──────────────────────────────
        if (FORCE_REAUTH) {
          console.log('[loggedInContext] PLAYWRIGHT_FORCE_REAUTH=1 — performing fresh login.');
        } else {
          console.log('[loggedInContext] Cached token expired or missing — performing fresh login.');
        }
        context = await browser.newContext({
          viewport: { width: 1920, height: 1080 },
        });
        page = await context.newPage();
        const login = getLogin(accountId);

        // Guard: if credentials are still an App Config key reference (not a
        // resolved email address), fail immediately rather than spending 60 s
        // waiting for a Cognito form that will never accept the placeholder
        // string. Tests that use an account whose credentials are unavailable
        // in the current environment should call test.skip() in a beforeAll
        // hook (checking envConfig.users.userList) before this fixture runs.
        const RESOLVED_CREDENTIAL_RE = /^[^@]+@[^@]+\.[^@]+$/;
        if (!RESOLVED_CREDENTIAL_RE.test(login.userName) || !login.password) {
          throw new Error(
            `[loggedInContext] Credentials for account "${accountId}" are not resolved in this environment ` +
              `(userName="${login.userName}" is not a valid email address). ` +
              `Add a test.skip() guard in the spec file's beforeAll hook to skip tests for environments ` +
              `where this account is not available.`
          );
        }

        await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);

        // Selenium-equivalent bootstrap-complete gate (step 1): the
        // toolbar "Create Estimate" button is ENABLED only after the
        // post-login NgRx chain has wired up auth/identity/permissions/
        // license and the customer-forest binding. This alone is NOT
        // sufficient — see step 2 below.
        const createEstimateButton = page.getByRole('button', {
          name: 'Create Estimate',
          exact: true,
        });
        await baseExpect(createEstimateButton).toBeEnabled({
          timeout: 60_000,
        });
      }

      // ── Bootstrap-complete gate (WBS): verify customerForest ───────────
      // Wait for the WBS bootstrap chain to write `customerForest` into
      // the `workBreakdownStructures` localStorage slice. This is what
      // unblocks `WbsNodesResolver` (see
      // libs/hcui/wbs/feature/src/lib/services/wbs-nodes-resolver.service.ts),
      // which filters on `customerForestId != null` and silently
      // stalls navigation if that field is undefined.
      //
      // Cached path: the value is already in localStorage (restored from
      // storageState), so this passes in milliseconds.
      // Fresh-login path: the WBS effects chain must complete within 60 s.
      //
      // Why we wait for *localStorage* rather than an in-memory signal:
      // HCUI's app shell does NOT have a `ROOT_EFFECTS_INIT` handler
      // that re-fires the WBS chain on hard reloads (compare with
      // `apps/fabui/src/app/+state/fabui-session-persistence.effects.ts`
      // which does). The chain only completes once — during the
      // initial post-Cognito login flow:
      //   SessionAcquired → loadFeatureFlags → loadFeatureFlagsByGroups
      //     → loadFeatureFlagsByGroupSuccess
      //     → HcuiWbsCommands.loadWbsReferenceData
      //     → loadWbsReferenceDataSuccess
      //     → checkForCustomerWbsForest
      //     → setCustomerForest (writes `customerForest` to the slice)
      // The slice is persisted via the redux-state-sync meta-reducer
      // (`ngxmw_w_*` localStorage keys are its handshake), so once
      // `customerForest` lands there it survives every subsequent
      // hard reload the test performs.
      //
      // If this wait ever times out, the WBS chain failed during
      // login (e.g. /wbsreferencedata/referencedata returned 401 or
      // 5xx); the error message points the operator at the right
      // service to investigate rather than re-running a brittle
      // dblclick-navigation timeout 90 seconds later.
      await page
        .waitForFunction(
          () => {
            const v = localStorage.getItem('workBreakdownStructures');
            if (!v) return false;
            try {
              // Honest cast: JSON.parse returns `unknown` at runtime. The
              // shape annotation we used previously was TypeScript-only
              // and did not guarantee the runtime structure; treat the
              // value as `unknown` and narrow explicitly so the cast
              // doesn't overstate what we know.
              const parsed: unknown = JSON.parse(v);
              if (!parsed || typeof parsed !== 'object') return false;
              const cf = (parsed as Record<string, unknown>).customerForest;
              return typeof cf === 'string' && cf.length > 0;
            } catch {
              return false;
            }
          },
          null,
          { timeout: canUseCache ? 15_000 : 60_000 }
        )
        .catch((err: unknown) => {
          throw new Error(
            '[loggedInContext] Timed out waiting for the WBS bootstrap chain ' +
              'to populate `workBreakdownStructures.customerForest` in ' +
              `localStorage within ${canUseCache ? '15s from cached storageState' : '60s after a fresh UI login'}. This means ` +
              'the takeoff route resolver will silently stall (see ' +
              'WbsNodesResolver in libs/hcui/wbs/feature). Most likely the ' +
              '/wbsreferencedata/referencedata or ' +
              '/v1/forests/MepWbsCustomerForest_<tenant>_<env>/trees call ' +
              'failed for this user. Underlying error: ' +
              (err instanceof Error ? err.message : String(err))
          );
        });

      // Sanity-check that `applicationSettings` is also in localStorage.
      // Previously we forced a hard `/projects` navigation to populate
      // it, but that reload wipes the in-memory NgRx state that just
      // hydrated `customerForest`; on HCUI nothing re-fires the WBS
      // chain after a reload. Region/tenant are already persisted by
      // the time `customerForest` is set, so we can skip the extra hop
      // entirely. Mirror the WBS wait's path-aware budget: on the fast
      // path the value is already in storageState so 5s is generous;
      // on the slow path, by the time the WBS wait above resolves,
      // region/tenant have almost always already been written by an
      // earlier link in the bootstrap chain, so 10s is sufficient.
      // Mirror the WBS wait's `.catch` wrapper so the rare timeout
      // case surfaces actionable diagnostics rather than a generic
      // Playwright timeout.
      await page
        .waitForFunction(
          () => {
            const v = localStorage.getItem('applicationSettings');
            if (!v) return false;
            try {
              // Honest cast: same rationale as the customerForest wait
              // above — `JSON.parse` returns `unknown`, narrow each
              // nested property explicitly instead of relying on a
              // TypeScript-only shape annotation that the runtime
              // cannot enforce.
              const parsed: unknown = JSON.parse(v);
              if (!parsed || typeof parsed !== 'object') return false;
              const settings = (parsed as Record<string, unknown>).applicationSettings;
              if (!settings || typeof settings !== 'object') return false;
              const { region, tenant } = settings as Record<string, unknown>;
              return typeof region === 'string' && region.length > 0 && typeof tenant === 'string' && tenant.length > 0;
            } catch {
              return false;
            }
          },
          null,
          { timeout: canUseCache ? 5_000 : 10_000 }
        )
        .catch((err: unknown) => {
          throw new Error(
            "[loggedInContext] Timed out waiting for the user's " +
              '`applicationSettings` (region + tenant) to land in ' +
              `localStorage within ${canUseCache ? '5s from cached storageState' : '10s after the WBS bootstrap chain completed'}. ` +
              'These values are required by the API fixtures ' +
              'to build orchestrator payloads (see ' +
              'readUserApplicationSettings in auth/token-helper). Most ' +
              'likely the platform-services applicationSettings call ' +
              'failed for this user, or the WBS chain raced ahead of ' +
              'the settings write. Underlying error: ' +
              (err instanceof Error ? err.message : String(err))
          );
        });

      await context.storageState({ path: authFilePath });
      console.log(
        canUseCache
          ? `[loggedInContext] Session verified from cached storageState; refreshed "${authFilePath}".`
          : `[loggedInContext] Live login complete; WBS bootstrap committed; ` +
              `storageState saved to "${authFilePath}".`
      );

      await use(context);
      await context.close();
    },
    { scope: 'worker' },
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
          '[loggedInPage] loggedInContext has no pages — the login fixture must ' +
            'leave its page open. Did `loginToSite` throw before yielding?'
        );
      }
      await use(existing[0]);
    },
    { scope: 'worker' },
  ],

  /**
   * Override the built-in `page` fixture to return the worker-scoped
   * {@link loggedInPage}. Test code that destructures `page` from the
   * fixture argument therefore receives the SAME long-lived Page across
   * every test in the worker, preserving the in-memory NgRx state that
   * the takeoff route resolver depends on (see the
   * {@link AppWorkerFixtures.loggedInContext} JSDoc above for the full
   * "why we don't use `storageState` replay" rationale).
   *
   * Trade-offs accepted in exchange for that state preservation:
   *
   * 1. Per-test artifact boundaries blur — screenshot, video, trace,
   *    and console-log capture span the worker rather than a single
   *    test boundary. A failure in test N may include UI state from
   *    test N-1 in its screenshot.
   *
   * 2. Test-to-test STATE BLEED is possible. The Playwright contract
   *    that each test gets a fresh Page is intentionally broken here.
   *    Things that can leak from test N into test N+1 in the same
   *    worker because they live on the Page object, not the fixture
   *    scope:
   *      • Open modals / dialogs / overlays the previous test forgot
   *        to close.
   *      • In-flight `waitForResponse(predicate)` listeners that the
   *        previous test registered but whose triggering request
   *        never arrived (Playwright clears these only at Page close).
   *      • Network route handlers registered via `page.route(...)`.
   *      • Console error / pageerror listeners attached via `.on(...)`.
   *      • DevTools logs / coverage data accumulating on the live
   *        BrowserContext.
   *      • Scroll position on the previous URL if the next test does
   *        not navigate before interacting.
   *
   *    Mitigation built into the suite: every spec calls a POM `goto()`
   *    (e.g. `AllEstimatesPage.goTo()`) as its first action, which
   *    navigates the shared Page to a known URL and waits for the
   *    landing-resolver response. That implicit navigation discards
   *    open dialogs and clears any scroll / focus state. New specs
   *    MUST follow that pattern — relying on the shared Page being
   *    "where the previous test left it" couples tests in a way
   *    that breaks the moment another test is inserted between them.
   *
   * Why we do NOT switch back to `context.newPage()` per test (the
   * reviewer-suggested "test isolation" fix): a fresh tab gets its
   * own Angular bootstrap and the `combineLatest(...) → take(1)`
   * subscription in `WbsNodesResolver` re-subscribes to slices that
   * the new tab never populated, so the takeoff route resolver
   * silently stalls on dblclick navigation. This is the exact bug
   * HON-38253 fixed by introducing this fixture stack. If a future
   * change makes per-tab bootstrapping cheap enough (e.g. the WBS
   * chain re-fires on `ROOT_EFFECTS_INIT`), revisit this trade-off
   * — but do not regress it for "cleanliness" alone.
   *
   * Acceptable for the est-mep suite as long as it stays sequential
   * (workers=1). Multi-worker parallelisation also requires per-worker
   * AUTH_FILE paths (see the runtime guard in `loggedInContext` above).
   */
  page: async ({ loggedInPage }, use) => {
    await use(loggedInPage);
  },

  projectsApi: async ({ request, envConfig, authFilePath }, use) => {
    const token = extractBearerToken(authFilePath);
    const apiBaseUrl = envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, 'projectsApi');
    const api = new Projects(request, token, apiBaseUrl);
    await use(api);
  },

  estimatesApi: async ({ request, envConfig, authFilePath }, use) => {
    const token = extractBearerToken(authFilePath);
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "estimatesApi");
    const api = new Estimates(request, token, apiBaseUrl);
    await use(api);
  },

  customLibrariesApi: async ({ request, envConfig, authFilePath }, use) => {
    const token = extractBearerToken(authFilePath);
    // Reuses the Platform Services origin (same host as Estimates). The
    // `CustomLibraries` client appends `/contentlistmanager` internally so
    // the fallback chain stays identical to `estimatesApi` — any env where
    // estimates can run, Custom Library calls can run too.
    const apiBaseUrl = envConfig.estimatesApiBaseUrl ?? envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, 'customLibrariesApi');
    const api = new CustomLibraries(request, token, apiBaseUrl);
    await use(api);
  },

  drawingsApi: async ({ request, envConfig, authFilePath }, use) => {
    const token = extractBearerToken(authFilePath);
    const userId = extractUserId(authFilePath);
    // Drawings + Conversion + Scales all live on the same Platform
    // Services host as Estimates. Same fallback chain so any env where
    // estimates run, drawings run too.
    const apiBaseUrl = envConfig.estimatesApiBaseUrl ?? envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, 'drawingsApi');
    const api = new Drawings(request, token, apiBaseUrl, userId);
    await use(api);
  },

  favoritesApi: async ({ request, envConfig, authFilePath }, use) => {
    const token = extractBearerToken(authFilePath);
    // Reuses the Platform Services origin (same host as Estimates) for
    // the list-management surface; the `Favorites` client appends
    // `/contentlistmanager` internally. Same fallback chain as
    // `customLibrariesApi` — both clients share that backend.
    const apiBaseUrl = envConfig.estimatesApiBaseUrl ?? envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, 'favoritesApi (list-management)');

    // Topaz Trimble Assemblies catalog host. This is a SEPARATE origin
    // from Platform Services — the Topaz service hosts the assembly
    // search the favourites resolver depends on to discover an
    // assembly's `assemblyId` from its catalog name. The default value
    // matches the dev/stg arm of the product code's `TOPAZ_ASSEMBLIES_URI`
    // injection token; envs that point at a different Topaz instance
    // must override via `topazAssembliesApiBaseUrl` in their env JSON.
    const topazAssembliesBaseUrl = envConfig.topazAssembliesApiBaseUrl ?? DEFAULT_TOPAZ_ASSEMBLIES_API_BASE_URL;
    assertNonProdHost(topazAssembliesBaseUrl, 'favoritesApi (topaz)');

    const topazComponentDiscoveryBaseUrl =
      envConfig.topazComponentDiscoveryBaseUrl ?? DEFAULT_TOPAZ_COMPONENT_DISCOVERY_BASE_URL;
    assertNonProdHost(topazComponentDiscoveryBaseUrl, 'favoritesApi (topaz component discovery)');

    // Region is read from the same `applicationSettings` slice
    // `sharedTakeoffEstimate` reads for the orchestrator payload — the
    // favourites list MUST be tagged with the user's region category
    // or it will not surface in the Estimate's Favourites tab (the
    // search adapter filters by `[Estimating:Favorites, region]`).
    // See `libs/shared/estimating/content-provider/favorite-lists/`
    // `feature/src/lib/search-config/`
    // `favorite-lists-search-config.factory.ts:23`.
    const userSettings = readUserApplicationSettings(authFilePath);
    const api = new Favorites(
      request,
      token,
      apiBaseUrl,
      topazAssembliesBaseUrl,
      topazComponentDiscoveryBaseUrl,
      userSettings.region
    );
    await use(api);
  },

  lineItemCleanup: async ({ estimatesApi }, use) => {
    let lineItemIds: Set<string> | undefined;
    let estimateId: string | undefined;

    const fixture: LineItemCleanupFixture = {
      setEstimateId(id: string): void {
        estimateId = id;
        if (!lineItemIds) {
          lineItemIds = new Set();
        }
      },
      stashIds(lineItem: { id: string; children?: readonly { id: string }[] }): void {
        if (!estimateId) {
          throw new Error(
            '[lineItemCleanup] stashIds() called before setEstimateId(). ' +
              'Call lineItemCleanup.setEstimateId(estimateId) before any ' +
              'side-effecting step so teardown knows which estimate to clean up.'
          );
        }
        if (lineItem.id) lineItemIds!.add(lineItem.id);
        if (lineItem.children) {
          for (const child of lineItem.children) {
            if (child.id) lineItemIds!.add(child.id);
          }
        }
      },
      async deleteAll(api: Estimates): Promise<void> {
        if (!estimateId || !lineItemIds || lineItemIds.size === 0) return;
        await api.deleteLineItems(estimateId, Array.from(lineItemIds));
        lineItemIds.clear();
      },
    };

    await use(fixture);

    // Fallback teardown: runs only if the test did not call deleteAll()
    // on the happy path (i.e. the test failed before reaching Step 9).
    if (estimateId && lineItemIds && lineItemIds.size > 0) {
      const ids = Array.from(lineItemIds);
      try {
        await estimatesApi.deleteLineItems(estimateId, ids);
      } catch (e) {
        console.error(
          `[lineItemCleanup] Teardown failed to delete ${JSON.stringify(ids)} ` +
            `from estimate ${estimateId}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
  },

  sharedTakeoffEstimate: [
    // `loggedInContext` is destructured above purely to establish fixture
    // ordering: Playwright awaits every destructured fixture before
    // invoking this factory, so by listing it here we guarantee the
    // worker-scoped UI login has already run to completion (and written
    // `authFilePath`) before we read the bearer token from disk below. The
    // identifier is intentionally not referenced inside the body — the
    // dependency is fully expressed by its presence in the parameter list.
    async ({ envConfig, authFilePath, loggedInContext: _loggedInContext, loggedInPage }, use) => {
      const token = extractBearerToken(authFilePath);
      const userId = extractUserId(authFilePath);
      const licenseId = readConnectLicenseId(authFilePath);

      const projectsApiBaseUrl = envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
      const estimatesApiBaseUrl = envConfig.estimatesApiBaseUrl ?? envConfig.baseUrl;
      let layersApiBaseUrl = envConfig.layersApiBaseUrl;
      if (!layersApiBaseUrl) {
        layersApiBaseUrl = DEFAULT_LAYERS_API_BASE_URL;
        // The fallback is pinned to US-East-1 stage. If the active env's
        // test user lives in a different region (eu-west-1, ap-southeast-1,
        // etc.) the layers tree will be written to the wrong forest and
        // the takeoff route resolver's per-estimate fetch will silently
        // 404. Warn loudly so the operator notices and adds an explicit
        // LayersApiBaseUrl to the active environment JSON.
        console.warn(
          `[sharedTakeoffEstimate] envConfig.layersApiBaseUrl is unset — ` +
            `falling back to the US-East-1 stage Trimble Connect Organisation ` +
            `API (${DEFAULT_LAYERS_API_BASE_URL}). If the test user is not in ` +
            `that region, set "LayersApiBaseUrl" in the active environment JSON ` +
            `to the matching org-api host or the takeoff resolver will 404 on ` +
            `the per-estimate LayersTree fetch.`
        );
      }
      assertNonProdHost(projectsApiBaseUrl, 'sharedTakeoffEstimate (projects)');
      assertNonProdHost(estimatesApiBaseUrl, 'sharedTakeoffEstimate (estimates)');
      assertNonProdHost(layersApiBaseUrl, 'sharedTakeoffEstimate (layers)');

      // Worker-scoped APIRequestContext — the per-test `request` fixture is
      // not available at worker scope, so we build a fresh context that
      // outlives any single test. Disposed in teardown below.
      const ctx = await apiRequest.newContext();
      const projectsApi = new Projects(ctx, token, projectsApiBaseUrl);
      const estimatesApi = new Estimates(ctx, token, estimatesApiBaseUrl);

      // Per-invocation suffix so multiple workers and back-to-back runs
      // never collide on resource names.
      const runId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const estimateName = `E2E-TakeoffSuite-${runId}`;
      const projectName = estimateName;

      const today = new Date();

      // Read the test user's region/industry/tenant from the storageState so
      // the orchestrator payload matches the customer's actual settings.
      // The saga silently rejects mismatched values (HTTP 202 + no event),
      // so we pull these from `applicationSettings` rather than hard-coding.
      const userSettings = readUserApplicationSettings(authFilePath);
      const customerForestId = `MepWbsCustomerForest_${userSettings.tenant}_${envConfig.environment}`;
      // The layers forest is keyed by the same (tenant, env) pair as the
      // WBS forest. The HCUI Create-Estimate wizard provisions one
      // LayersTree per estimate inside this forest after the orchestrator
      // returns — we mirror that step below so test-seeded estimates
      // satisfy the takeoff route resolver's `LayersTree_<estimateId>`
      // fetch (which would otherwise 404 and stall the dblclick).
      const layersForestId = `MepLayersCustomerForest_${userSettings.tenant}_${envConfig.environment}`;
      const layersApi = new Layers(ctx, token, layersApiBaseUrl, layersForestId);

      let estimateId: string | undefined;
      let projectId: string | undefined;
      let drawingId: string | undefined;
      let scaleId: string | undefined;
      let drawingResult: IDrawing | undefined;
      let scaleResult: IScale | undefined;
      try {
        const dueDate = new Date(today);
        dueDate.setFullYear(dueDate.getFullYear() + 1);

        // Step 1 — Create the Trimble Connect project via the TC Projects API
        // (POST /tc/api/2.0/projects). This registers the test user as the
        // project owner in Trimble Connect under their own bearer token, so
        // `allProjects()` in the Angular app will include the project after
        // the next route reload. This is necessary because the orchestrator's
        // `isNewProject: true` path creates the TC project under a service
        // identity rather than the test user, leaving the user with
        // "Not Invited to Project" in the all-estimates grid and causing
        // `WbsNodesResolver` to silently cancel navigation.
        const createdProject = await projectsApi.createProject({
          id: null,
          name: projectName,
          description: 'Created by automated e2e test — safe to delete',
          startDate: today.toISOString(),
          endDate: dueDate.toISOString(),
          licenseId,
        });
        if (!createdProject.id) {
          throw new Error('[sharedTakeoffEstimate] POST /tc/api/2.0/projects succeeded but returned no id.');
        }
        projectId = createdProject.id;
        registerOrphanProject(projectId, 'sharedTakeoffEstimate');

        // Step 2 — Create the estimate linked to the TC project we just
        // created. Using `isNewProject: false` + `projectId` skips the
        // orchestrator's own project-create saga branch entirely.
        //
        // Note: we deliberately do NOT provision per-customer WBS tag
        // nodes here (Selenium's `WbsSupporter.SetupOneTimeWbsNodesAsync`
        // equivalent). The takeoff route's `WbsNodesResolver` only
        // checks `customerForestId != null` — that slice is populated by
        // the post-login bootstrap chain and is already in localStorage
        // by the time we reach this point (see the `customerForest`
        // wait in `loggedInContext`). Tag nodes on the trees are a
        // *display-time* concern for the WBS panel inside the takeoff
        // page; they do not gate the navigation itself.
        const estimate = await estimatesApi.createEstimate({
          transactionId: randomUUID(),
          isNewProject: false,
          correlationId: randomUUID(),
          customerForestId,
          projectId,
          newEstimate: {
            name: estimateName,
            estimateid: '',
            estimatorName: 'Playwright',
            industry: userSettings.industry,
            region: userSettings.region,
            laborUnits: 'Trimble Labor',
            availableLaborUnits: ['Trimble Labor'],
            mcaaLaborChosen: false,
            currency: 'USD',
            // The HCUI "Create Estimate" wizard defaults new estimates to
            // "Draft", and we mirror that here so the takeoff route
            // resolver treats the seeded estimate the same way it
            // treats a user-created one.
            status: 'Draft',
            measurementSystem: 'US customary units (feet, inches)',
            // Wizard-created estimates leave `dueDate` as `null` when
            // the user skips the optional "Submit By Date" field. Some
            // downstream resolver/effect in HCUI parses this value and
            // silently aborts on any non-null/non-ISO format — and ISO
            // strings with milliseconds (`.943Z`) trip that path. The
            // one-shot HON-38253 probe (since deleted) confirmed
            // `dueDate` is the *only* remaining structural difference
            // between a wizard-created estimate and our API-seeded one
            // once status is set to "Draft", so we match the wizard
            // exactly by sending `null`.
            //
            // ⚠ If a future test genuinely needs a non-null dueDate
            // it must round-trip through the same date-only formatter
            // the wizard uses (look for `submitByDate` in
            // `apps/hcui/src/.../create-estimate-dialog`) — do NOT
            // just inline an `.toISOString()`.
            dueDate: null,
            version: 2,
            isDeleted: false,
            isModelBased: false,
            contentLanguage: 'en',
            physicalDrawings: [],
            projectName,
          },
          projectName,
          trimbleConnectLicenseId: licenseId,
          options: {
            bidBreakdownsFeatureFlag: false,
          },
        });
        estimateId = estimate?.id;
        if (!estimateId) {
          throw new Error(
            '[sharedTakeoffEstimate] POST /estimateorchestrator/estimate succeeded but returned no estimate id. ' +
              `Response payload: ${JSON.stringify(estimate)}`
          );
        }

        // Step 3 — Provision the per-estimate LayersTree the same way the
        // HCUI "Create Estimate" wizard does. The orchestrator only
        // creates the estimate document; it does NOT create
        // `LayersTree_<estimateId>` in the customer's layers forest.
        // The takeoff route resolver fetches that tree
        // (`GET .../v1/forests/<layersForestId>/trees/LayersTree_<id>`)
        // and waits on the response inside a `combineLatest(...) →
        // take(1) → filter(...)` pipeline. A 404 there means the
        // observable never emits a usable value, the resolver
        // completes silently, and Angular cancels navigation — leaving
        // the all-estimates dblclick visibly "stuck" on the
        // mep-spinner-background overlay. Calling `createLayersTree`
        // here matches the wizard's behaviour so test-seeded
        // estimates route into `/estimate-takeoff` identically to
        // user-created ones. Confirmed during the one-shot HON-38253
        // network capture (`POST .../trees` → 201 right after the
        // orchestrator POST in the UI flow; the probe spec itself has
        // since been deleted).
        try {
          const existing = await layersApi.getLayersTree(estimateId);
          if (!existing) {
            await layersApi.createLayersTree(estimateId, userSettings.tenant);
          } else {
            console.log(
              `[sharedTakeoffEstimate] LayersTree_${estimateId} already ` +
                `exists in forest "${layersForestId}" — skipping create.`
            );
          }
        } catch (layersErr) {
          // The takeoff route can't proceed without this tree, so any
          // failure here would just turn into a confusing dblclick
          // timeout later. Surface it now with full context so the
          // root cause is obvious.
          throw new Error(
            `[sharedTakeoffEstimate] Failed to provision LayersTree_${estimateId} ` +
              `in forest "${layersForestId}" at ${layersApiBaseUrl}. ` +
              `Without it the takeoff route resolver's per-estimate layers ` +
              `fetch returns 404 and the dblclick navigation never completes. ` +
              `Underlying error: ${layersErr instanceof Error ? layersErr.message : String(layersErr)}`
          );
        }
      } catch (e) {
        await ctx.dispose();
        throw e;
      }

      // At this point setup completed without throwing, so both ids are
      // guaranteed string at runtime — the setup block above asserts and
      // throws otherwise. TypeScript cannot carry that narrowing through
      // the try/catch boundary, so the variables are still typed
      // `string | undefined` here. Explicitly assert the invariant so the
      // `use()` call below and the teardown DELETEs never get an
      // `undefined` smuggled in as `encodeURIComponent("undefined")` if
      // a future refactor adds a code path between the catch and here.
      if (!projectId || !estimateId) {
        await ctx.dispose();
        throw new Error(
          '[sharedTakeoffEstimate] BUG: setup completed without throwing but ' +
            `projectId="${projectId}" / estimateId="${estimateId}" — invariant violated.`
        );
      }

      try {
        await use({
          projectId,
          projectName,
          estimateId,
          estimateName,
          drawingId,
          scaleId,
          drawing: drawingResult,
          scale: scaleResult,
        });
      } finally {
        // Teardown order: drawing → scale → estimates → project.
        // Each step is wrapped independently so a failure in one does not
        // skip the next.
        const drawingsApi = new Drawings(ctx, token, estimatesApiBaseUrl, userId);
        if (drawingId) {
          try {
            await drawingsApi.deleteDrawing(drawingId);
          } catch (e) {
            console.warn(
              `[sharedTakeoffEstimate] Failed to delete drawing ${drawingId}: ` +
                `${e instanceof Error ? e.message : String(e)}`
            );
          }
        }
        if (scaleId) {
          try {
            await drawingsApi.deleteScale(scaleId);
          } catch (e) {
            console.warn(
              `[sharedTakeoffEstimate] Failed to delete scale ${scaleId}: ` +
                `${e instanceof Error ? e.message : String(e)}`
            );
          }
        }
        try {
          await estimatesApi.deleteAllEstimatesForProject(projectId);
        } catch (e) {
          console.warn(
            `[sharedTakeoffEstimate] Failed to delete estimates for project ${projectId}: ` +
              `${e instanceof Error ? e.message : String(e)}`
          );
        }
        try {
          await projectsApi.deleteProject(projectId);
          unregisterOrphanProject(projectId);
        } catch (e) {
          console.warn(
            `[sharedTakeoffEstimate] Failed to delete project ${projectId}: ` +
              `${e instanceof Error ? e.message : String(e)}`
          );
        }
        await ctx.dispose();
      }
    },
    { scope: 'worker' },
  ],

  /**
   * Worker-scoped read-only handle to the single, persistent shared
   * drawing-bearing estimate (HON-38503).
   *
   * This fixture intentionally mirrors the non-graphical pattern (one
   * estimate every test reuses + per-test line-item cleanup) rather
   * than the earlier copy-per-worker design. The shared estimate
   * lives in the env config (`SharedDrawingTakeoffEstimateId` /
   * `SharedDrawingTakeoffProjectId`) and is provisioned ONCE per
   * environment by `drawing-seed.spec.ts`.
   *
   * Per-test cleanup is the test's responsibility:
   *   await estimatesApi.deleteLineItems(
   *     sharedDrawingTakeoffEstimate.estimateId,
   *     [createdLineItemId, ...children],
   *     [createdAnnotationGroupId, ...]
   *   );
   * — the orchestrator saga atomically deletes both the line items
   * and the linked annotation groups (same payload the audit-trail
   * "Delete" button sends — see
   * `libs/hcui/takeoff/estimate/feature/.../takeoff-audit-trail-grid.component.ts:690`).
   *
   * The fixture EXPLICITLY does not delete the estimate, project,
   * drawing, or scale at worker teardown. These are shared resources
   * across runs and are owned by `drawing-seed.spec.ts`.
   *
   * Auto-provisioning (HON-38489 pattern):
   *   If the env config does NOT carry `SharedDrawingTakeoffEstimateId`
   *   and `SharedDrawingTakeoffProjectId`, this fixture automatically
   *   invokes `drawing-seed.spec.ts` as a one-time-per-worker
   *   subprocess, captures the logged IDs from stdout, and updates
   *   envConfig in memory. Subsequent tests in the same worker reuse
   *   those IDs without re-running the seed.
   */
  sharedDrawingTakeoffEstimate: [
    // `loggedInContext` is destructured purely to establish fixture
    // ordering: Playwright awaits every destructured fixture before
    // invoking this factory, so by listing it here we guarantee the
    // worker-scoped UI login has already run (and written `authFilePath`)
    // before we read the bearer token from disk below.
    async (
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      { loggedInContext, envConfig, authFilePath },
      use
    ) => {
      // Prefer IDs from the runtime temp file (.runtime-ids.json) over the
      // env config. Within a single Playwright run, the first worker to
      // auto-provision a new drawing estimate writes the new IDs to the
      // runtime file. Any worker that respawns after a crash in the same run
      // reads those IDs here and reuses the already-provisioned estimate
      // instead of creating a second fresh one.
      const runtimeIds = readRuntimeIds();
      let estimateId = runtimeIds?.SharedDrawingTakeoffEstimateId ?? envConfig.sharedDrawingTakeoffEstimateId;
      let projectId = runtimeIds?.SharedDrawingTakeoffProjectId ?? envConfig.sharedDrawingTakeoffProjectId;

      const token = extractBearerToken(authFilePath);
      const userId = extractUserId(authFilePath);
      const estimatesApiBaseUrl =
        envConfig.estimatesApiBaseUrl ??
        envConfig.projectsApiBaseUrl ??
        envConfig.baseUrl;
      const apiBaseUrl = estimatesApiBaseUrl;

      assertNonProdHost(apiBaseUrl, 'sharedDrawingTakeoffEstimate (estimates)');

      const ctx = await apiRequest.newContext();
      const estimatesApi = new Estimates(ctx, token, estimatesApiBaseUrl);
      const drawingsApi = new Drawings(ctx, token, estimatesApiBaseUrl, userId);

      try {
        // Auto-provision if IDs are missing OR if the stored estimate is stale (404).
        // This makes the fixture self-healing: no manual seed run required after teardown.
        const needsProvision = !estimateId || !projectId;
        let estimate: Awaited<ReturnType<typeof estimatesApi.getEstimate>> | undefined;

        if (!needsProvision && estimateId) {
          try {
            estimate = await estimatesApi.getEstimate(estimateId!);
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            // Only treat a genuine HTTP 404 as "stale estimate needs
            // re-provisioning". Any other failure (network timeout, 5xx,
            // 401 token expiry) is a transient infrastructure problem that
            // should surface loudly rather than silently trigger a slow
            // auto-provision that eats the test's entire timeout budget.
            if (msg.includes('status 404')) {
              console.warn(
                `[sharedDrawingTakeoffEstimate] Stored estimateId="${estimateId}" returned 404 (stale). ` +
                  `Auto-provisioning a fresh shared drawing estimate...`
              );
            } else {
              throw new Error(
                `[sharedDrawingTakeoffEstimate] GET estimate/${estimateId} failed with a non-404 error ` +
                  `— this is likely a transient network or auth issue, not a stale estimate. ` +
                  `Do NOT auto-provision. Retry the test run. Original error: ${msg}`
              );
            }
          }
        }

        if (!estimate?.id) {
          const projectsApiBaseUrl = envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
          const provisioned = await provisionDrawingEstimateDirectly(token, userId, projectsApiBaseUrl, apiBaseUrl, {
            autoSave: true,
            environment: envConfig.environment,
          });
          estimateId = provisioned.estimateId;
          projectId = provisioned.projectId;
          if (!estimateId) {
            throw new Error('[sharedDrawingTakeoffEstimate] Auto-provision returned no estimateId.');
          }
          estimate = await estimatesApi.getEstimate(estimateId);
        }

        if (!estimate?.id || !estimateId || !projectId) {
          throw new Error(
            `[sharedDrawingTakeoffEstimate] GET /estimate/${estimateId} returned no ` +
              `usable estimate after auto-provision attempt.`
          );
        }

        // Always write the resolved IDs to the runtime temp file so
        // global-teardown.ts can clean up this estimate after every suite run,
        // regardless of whether the estimate was newly provisioned or reused.
        try {
          const envPath = resolveActiveEnvPath();
          await saveDrawingEstimateIds(projectId ?? estimate.projectId ?? '', estimate.id, envPath);
        } catch (saveErr) {
          console.warn(
            `[sharedDrawingTakeoffEstimate] Could not persist IDs to runtime file: ` +
              `${saveErr instanceof Error ? saveErr.message : String(saveErr)}`
          );
        }

        // Step 2: confirm at least one converted, scaled drawing is
        // present. The whole foundation hinges on this — fail loudly
        // at fixture setup rather than a "canvas not visible" timeout
        // 60 seconds into a test.
        const drawings = await drawingsApi.listDrawingsForEstimate(estimateId);
        if (drawings.length === 0) {
          throw new Error(
            `[sharedDrawingTakeoffEstimate] Estimate ${estimateId} has zero drawings. ` +
              `The shared estimate was created without a drawing, or the drawing was ` +
              `deleted out-of-band — re-run drawing-seed.spec.ts.`
          );
        }
        // We currently expect one drawing on the shared estimate (set
        // by drawing-seed.spec.ts). Future scenarios needing multiple
        // drawings should extend ISharedDrawingTakeoffEstimate to
        // carry the list instead of a single id.
        const [drawing] = drawings;
        if (!drawing.scaleId || !drawing.scale) {
          throw new Error(
            `[sharedDrawingTakeoffEstimate] Drawing ${drawing.id} on the shared ` +
              `estimate has no calibrated scale (scaleId="${drawing.scaleId}"). ` +
              `The seed's scale calibration may have been lost — re-run ` +
              `drawing-seed.spec.ts.`
          );
        }

        await use({
          projectId,
          estimateId: estimate.id,
          estimateName: estimate.name,
          drawingId: drawing.id,
          drawingName: drawing.name,
          scale: drawing.scale,
          drawing,
        });
      } finally {
        // ── Post-suite defensive teardown ─────────────────────────────────────
        // Aggressively delete the drawing-bearing estimate, its drawings/scales,
        // and the owning project as soon as the drawing suite finishes. This
        // prevents global-setup / global-teardown from paying the expensive
        // Phase-1 API loop on every CI run. Each delete is wrapped independently
        // so a failure in one step does not block the rest.
        //
        // Order: scales → drawings → estimates → project (same sequence used by
        // global-teardown Phase 1).
        if (estimateId && projectId) {
          console.log(
            `[sharedDrawingTakeoffEstimate] Post-suite teardown:\n` +
              `   estimateId = ${estimateId}\n` +
              `   projectId  = ${projectId}`
          );

          const projectsApiBaseUrl = envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;

          const cleanupProjectsApi = new Projects(ctx, token, projectsApiBaseUrl);

          // Step 1: enumerate and delete drawings + scales
          let drawings: { id: string; scaleId?: string }[] = [];
          try {
            drawings = await drawingsApi.listDrawingsForEstimate(estimateId);
            console.log(
              `[sharedDrawingTakeoffEstimate] Found ${drawings.length} drawing(s) on estimate ${estimateId}.`
            );
          } catch (e) {
            console.warn(
              `[sharedDrawingTakeoffEstimate] listDrawingsForEstimate(${estimateId}) failed: ` +
                `${e instanceof Error ? e.message : String(e)}`
            );
          }
          for (const drawing of drawings) {
            if (drawing.scaleId && drawing.scaleId !== 'Not Set') {
              await drawingsApi
                .deleteScale(drawing.scaleId)
                .catch((e) =>
                  console.warn(
                    `[sharedDrawingTakeoffEstimate] deleteScale(${drawing.scaleId}) failed: ` +
                      `${e instanceof Error ? e.message : String(e)}`
                  )
                );
            }
            await drawingsApi
              .deleteDrawing(drawing.id)
              .catch((e) =>
                console.warn(
                  `[sharedDrawingTakeoffEstimate] deleteDrawing(${drawing.id}) failed: ` +
                    `${e instanceof Error ? e.message : String(e)}`
                )
              );
          }

          // Step 2: delete all estimates linked to the project, then the project itself
          await estimatesApi
            .deleteAllEstimatesForProject(projectId)
            .catch((e) =>
              console.warn(
                `[sharedDrawingTakeoffEstimate] deleteAllEstimatesForProject(${projectId}) failed: ` +
                  `${e instanceof Error ? e.message : String(e)}`
              )
            );
          await cleanupProjectsApi
            .deleteProject(projectId)
            .catch((e) =>
              console.warn(
                `[sharedDrawingTakeoffEstimate] deleteProject(${projectId}) failed: ` +
                  `${e instanceof Error ? e.message : String(e)}`
              )
            );

          // Step 3: signal a clean environment to global-setup / global-teardown
          // by removing the runtime IDs file. Both lifecycle hooks gate their
          // Phase-1 drawing loops on the existence of this file — deleting it
          // here lets them skip those expensive API calls entirely.
          clearRuntimeIdsFile();

          console.log(`[sharedDrawingTakeoffEstimate] Post-suite teardown complete.`);
        }

        // No estimate / project / drawing / scale teardown — the
        // shared estimate persists across runs. Only the per-fixture
        // APIRequestContext is disposed.
        await ctx.dispose();
      }
    },
    { scope: 'worker' },
  ],

  /**
   * Opt-in managed page fixture. Returns the same worker-scoped `Page`
   * as `page` / `loggedInPage`, wrapped with a profile-aware recovery
   * lifecycle:
   *
   *   **Before-phase** (runs after `_interTestUiRecovery`'s basic sanitise):
   *     - Fast path: previous test passed → no-op.
   *     - Slow path: previous test failed → overlay dismissal + canvas-
   *       spinner settlement (20 s) + full bootstrap navigation
   *       (`AllEstimatesPage.goto()` with all three NgRx-bootstrap gates).
   *
   *   **After-phase** (runs before `_interTestUiRecovery`'s final sanitise):
   *     - Records `testInfo.status` → `workerTestOutcome.lastTestFailed`.
   *     - Records `profile` → `workerTestOutcome.lastTestProfile`.
   *     - Page sanitisation (overlay dismiss + fast navigate) is left
   *       to `_interTestUiRecovery`'s after-phase to avoid double-run.
   */
  managedPage: async ({ page, workerTestOutcome }, use, testInfo: TestInfo) => {
    const testLabel = testInfo.titlePath.join(' > ');
    const profile = resolveTestProfile(testInfo);

    // ── BEFORE phase ────────────────────────────────────────────────────
    // At this point, _interTestUiRecovery's before-phase has already run
    // (auto fixtures run first in Playwright's setup order) and left the
    // page on /all-estimates via a fast domcontentloaded navigate. If the
    // previous test failed, we now layer on the full bootstrap navigation
    // to guarantee the grid snapshot and NgRx bootstrap chain are complete.
    await recoverManagedPageBefore(
      page,
      testLabel,
      workerTestOutcome.lastTestFailed,
      profile,
      workerTestOutcome.lastTestProfile
    ).catch((err: unknown) => {
      console.warn(
        `[managedPage] Pre-test recovery error for "${testLabel}": ` +
          `${err instanceof Error ? err.message : String(err)}`
      );
    });

    // Yield the page to the test body.
    await use(page);

    // ── AFTER phase ────────────────────────────────────────────────────
    // Record outcome immediately so the next test's before-phase reads
    // an accurate flag, even if the sanitisation step below throws.
    // Page sanitisation (overlay dismiss + navigate) is handled by
    // _interTestUiRecovery's after-phase which runs after this teardown.
    recordManagedPageOutcome(page, testLabel, testInfo, profile, workerTestOutcome);
  },

  workerTestOutcome: [
    async ({}, use) => {
      const state: IWorkerTestOutcome = {
        lastTestFailed: false,
        lastTestProfile: null,
      };
      await use(state);
    },
    { scope: 'worker' },
  ],
});

export { expect };
