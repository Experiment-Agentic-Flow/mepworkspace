/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// Extend the Core credential fixtures so homePage can depend on envConfig,
// making the fixture dependency graph explicit and removing the direct coupling
// to ConfigurationHelper at the Fixtures layer.
import * as fs from "fs";
import * as path from "path";
import {
  request as apiRequest,
  expect as baseExpect,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { randomUUID } from "crypto";

import { test as base, expect } from "../core/configuration/fixtures";
import { HomePage } from "../pages/home.page";
import { Projects } from "../apis/projects/projects";
import { Estimates } from "../apis/estimates/estimates";
import { Layers } from "../apis/layers/layers";
import { CustomLibraries } from "../apis/custom-libraries/custom-libraries";
import { Drawings } from "../apis/drawings/drawings";
import { Favorites } from "../apis/favorites/favorites";
import type { IDrawing, IScale } from "../core/configuration/types";
import { SCALE_TYPE_IMPERIAL } from "../core/configuration/types";
import { AllEstimatesPage } from "../pages/all-estimates.page";
import {
  extractBearerToken,
  extractUserId,
  readConnectLicenseId,
  readUserApplicationSettings,
} from "../auth/token-helper";
import { AUTH_FILE } from "../auth/constants";
import { loginToSite } from "../auth/login-helper";
import { provisionDrawingEstimateDirectly } from "../utils/provision-drawing-directly";

/**
 * Default Trimble Connect Organisation API host used by the layers
 * fixture when the active environment JSON does not specify one. The
 * dev tenant we currently run against lives in the US East region, so
 * the matching org-api endpoint is `org-api.us-east-1.stage.connect.trimble.com`.
 * Environments whose data region differs should set
 * `layersApiBaseUrl` in their environment JSON to override.
 */
const DEFAULT_LAYERS_API_BASE_URL =
  "https://org-api.us-east-1.stage.connect.trimble.com";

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
const DEFAULT_TOPAZ_ASSEMBLIES_API_BASE_URL =
  "https://stg-topaz.mepdevelopment.net/assembly";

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
 * Type declaration for all custom page-object fixtures available in tests.
 * Add new page objects here as the test suite grows.
 */
export type AppFixtures = {
  homePage: HomePage;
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
   * Pre-configured Drawings API client (conversion + drawings microservices)
   * authenticated with the current session's Bearer token.
   *
   * Hosted on the SAME MEP Platform Services origin as `estimatesApi`.
   * Exposes the three-step drawing upload flow (acquire slot → PUT to
   * pre-signed URL → begin conversion) plus scale lookup and assignment.
   *
   * Used by the EstMep takeoff suite to replace the UI-based drawing
   * upload so that the test does not depend on the file-chooser dialog
   * or the conversion modal.
   */
  drawingsApi: Drawings;
};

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
   *
   * Steps mirror the legacy Selenium `EstimationMEPSupporter.Login()`:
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
   *   5. Persist storageState to AUTH_FILE so
   *      `extractBearerToken` / `readConnectLicenseId` /
   *      `readUserApplicationSettings` keep working without change.
   *      (global-setup.ts also writes this file with an initial login
   *      snapshot; this overwrite is the authoritative version used by
   *      every API helper for the worker's lifetime.)
   */
  loggedInContext: [
    async ({ browser, getLogin, envConfig }, use, workerInfo) => {
      // AUTH_FILE is a single static path (.auth/ProjectOwner.json) and
      // this fixture writes the resulting storageState to it (see
      // `context.storageState({ path: AUTH_FILE })` below). With more
      // than one worker each worker would overwrite the file at roughly
      // the same time, and a peer worker that calls
      // `extractBearerToken(AUTH_FILE)` from `projectsApi` /
      // `estimatesApi` / `sharedTakeoffEstimate` could read a partial
      // JSON document and fail with a cryptic parse error instead of a
      // structured auth failure.
      //
      // `playwright.config.ts` pins `workers: 1` today, so this
      // guard's negative path is unreachable in production. It exists
      // to make the next person who edits the worker count fail fast
      // with a clear pointer to the refactor work, rather than ship
      // an intermittently broken suite. To scale workers:
      //   1. Make AUTH_FILE per-worker (e.g. include
      //      workerInfo.parallelIndex in the filename).
      //   2. Thread the resolved path through projectsApi /
      //      estimatesApi / sharedTakeoffEstimate via a worker-scoped
      //      `authFilePath` fixture instead of importing the global
      //      constant directly.
      //   3. Audit shared resource names (project/estimate prefixes,
      //      forest ids) for inter-worker collision the same way.
      if (workerInfo.config.workers > 1) {
        throw new Error(
          `[loggedInContext] Detected workers=${workerInfo.config.workers} in ` +
            `playwright.config.ts but AUTH_FILE is a single shared path ` +
            `(.auth/ProjectOwner.json). Multiple workers writing concurrently ` +
            `will race storageState writes and any peer worker reading the ` +
            `bearer token from disk mid-write will see malformed JSON. Either ` +
            `revert to workers=1 or refactor AUTH_FILE to be per-worker (see ` +
            `the comment above this throw for the migration steps).`
        );
      }

      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
      });
      const page = await context.newPage();
      const login = getLogin("ProjectOwner");

      await loginToSite(
        page,
        login,
        envConfig.baseUrl,
        envConfig.automationLogin ?? true
      );

      // Selenium-equivalent bootstrap-complete gate (step 1): the
      // toolbar "Create Estimate" button is ENABLED only after the
      // post-login NgRx chain has wired up auth/identity/permissions/
      // license and the customer-forest binding. This alone is NOT
      // sufficient — see step 2 below.
      const createEstimateButton = page.getByRole("button", {
        name: "Create Estimate",
        exact: true,
      });
      await baseExpect(createEstimateButton).toBeEnabled({
        timeout: 60_000,
      });

      // Bootstrap-complete gate (step 2 — the *real* one): wait for the
      // WBS bootstrap chain to write `customerForest` into the
      // `workBreakdownStructures` localStorage slice. This is what
      // unblocks `WbsNodesResolver` (see
      // libs/hcui/wbs/feature/src/lib/services/wbs-nodes-resolver.service.ts),
      // which filters on `customerForestId != null` and silently
      // stalls navigation if that field is undefined.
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
            const v = localStorage.getItem("workBreakdownStructures");
            if (!v) return false;
            try {
              // Honest cast: JSON.parse returns `unknown` at runtime. The
              // shape annotation we used previously was TypeScript-only
              // and did not guarantee the runtime structure; treat the
              // value as `unknown` and narrow explicitly so the cast
              // doesn't overstate what we know.
              const parsed: unknown = JSON.parse(v);
              if (!parsed || typeof parsed !== "object") return false;
              const cf = (parsed as Record<string, unknown>).customerForest;
              return typeof cf === "string" && cf.length > 0;
            } catch {
              return false;
            }
          },
          null,
          { timeout: 60_000 }
        )
        .catch((err: unknown) => {
          throw new Error(
            "[loggedInContext] Timed out waiting for the WBS bootstrap chain " +
              "to populate `workBreakdownStructures.customerForest` in " +
              "localStorage within 60s after a fresh UI login. This means " +
              "the takeoff route resolver will silently stall (see " +
              "WbsNodesResolver in libs/hcui/wbs/feature). Most likely the " +
              "/wbsreferencedata/referencedata or " +
              "/v1/forests/MepWbsCustomerForest_<tenant>_<env>/trees call " +
              "failed for this user. Underlying error: " +
              (err instanceof Error ? err.message : String(err))
          );
        });

      // Sanity-check that `applicationSettings` is also in localStorage.
      // Previously we forced a hard `/projects` navigation to populate
      // it, but that reload wipes the in-memory NgRx state that just
      // hydrated `customerForest`; on HCUI nothing re-fires the WBS
      // chain after a reload. Region/tenant are already persisted by
      // the time `customerForest` is set, so we can skip the extra hop
      // entirely. The 10s budget is short on purpose — by the time the
      // WBS wait above resolves, region/tenant have almost always
      // already been written by an earlier link in the bootstrap
      // chain. Mirror the WBS wait's `.catch` wrapper so the rare
      // timeout case surfaces actionable diagnostics rather than a
      // generic Playwright timeout.
      await page
        .waitForFunction(
          () => {
            const v = localStorage.getItem("applicationSettings");
            if (!v) return false;
            try {
              // Honest cast: same rationale as the customerForest wait
              // above — `JSON.parse` returns `unknown`, narrow each
              // nested property explicitly instead of relying on a
              // TypeScript-only shape annotation that the runtime
              // cannot enforce.
              const parsed: unknown = JSON.parse(v);
              if (!parsed || typeof parsed !== "object") return false;
              const settings = (parsed as Record<string, unknown>)
                .applicationSettings;
              if (!settings || typeof settings !== "object") return false;
              const { region, tenant } = settings as Record<string, unknown>;
              return (
                typeof region === "string" &&
                region.length > 0 &&
                typeof tenant === "string" &&
                tenant.length > 0
              );
            } catch {
              return false;
            }
          },
          null,
          { timeout: 10_000 }
        )
        .catch((err: unknown) => {
          throw new Error(
            "[loggedInContext] Timed out waiting for the user's " +
              "`applicationSettings` (region + tenant) to land in " +
              "localStorage within 10s after the WBS bootstrap chain " +
              "completed. These values are required by the API fixtures " +
              "to build orchestrator payloads (see " +
              "readUserApplicationSettings in auth/token-helper). Most " +
              "likely the platform-services applicationSettings call " +
              "failed for this user, or the WBS chain raced ahead of " +
              "the settings write. Underlying error: " +
              (err instanceof Error ? err.message : String(err))
          );
        });

      await context.storageState({ path: AUTH_FILE });
      console.log(
        `[loggedInContext] Live login complete; WBS bootstrap committed; ` +
          `storageState saved to "${AUTH_FILE}".`
      );

      await use(context);
      await context.close();
    },
    { scope: "worker" },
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
          "[loggedInPage] loggedInContext has no pages — the login fixture must " +
            "leave its page open. Did `loginToSite` throw before yielding?"
        );
      }
      await use(existing[0]);
    },
    { scope: "worker" },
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

  // envConfig (worker-scoped) is inherited from the Core fixtures base and
  // injected here so automationLogin flows through the resolved config rather
  // than being read directly from ConfigurationHelper at module scope.
  homePage: async ({ page, envConfig }, use) => {
    const automationLogin = envConfig.automationLogin ?? false;
    const homePage = new HomePage(page, automationLogin);
    await homePage.goto();
    await use(homePage);
  },

  projectsApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    const apiBaseUrl = envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "projectsApi");
    const api = new Projects(request, token, apiBaseUrl);
    await use(api);
  },

  estimatesApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "estimatesApi");
    const api = new Estimates(request, token, apiBaseUrl);
    await use(api);
  },

  customLibrariesApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    // Reuses the Platform Services origin (same host as Estimates). The
    // `CustomLibraries` client appends `/contentlistmanager` internally so
    // the fallback chain stays identical to `estimatesApi` — any env where
    // estimates can run, Custom Library calls can run too.
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "customLibrariesApi");
    const api = new CustomLibraries(request, token, apiBaseUrl);
    await use(api);
  },

  drawingsApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    const userId = extractUserId(AUTH_FILE);
    // Drawings + Conversion + Scales all live on the same Platform
    // Services host as Estimates. Same fallback chain so any env where
    // estimates run, drawings run too.
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "drawingsApi");
    const api = new Drawings(request, token, apiBaseUrl, userId);
    await use(api);
  },

  favoritesApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    // Reuses the Platform Services origin (same host as Estimates) for
    // the list-management surface; the `Favorites` client appends
    // `/contentlistmanager` internally. Same fallback chain as
    // `customLibrariesApi` — both clients share that backend.
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "favoritesApi (list-management)");

    // Topaz Trimble Assemblies catalog host. This is a SEPARATE origin
    // from Platform Services — the Topaz service hosts the assembly
    // search the favourites resolver depends on to discover an
    // assembly's `assemblyId` from its catalog name. The default value
    // matches the dev/stg arm of the product code's `TOPAZ_ASSEMBLIES_URI`
    // injection token; envs that point at a different Topaz instance
    // must override via `topazAssembliesApiBaseUrl` in their env JSON.
    const topazAssembliesBaseUrl =
      envConfig.topazAssembliesApiBaseUrl ??
      DEFAULT_TOPAZ_ASSEMBLIES_API_BASE_URL;
    assertNonProdHost(topazAssembliesBaseUrl, "favoritesApi (topaz)");

    // Region is read from the same `applicationSettings` slice
    // `sharedTakeoffEstimate` reads for the orchestrator payload — the
    // favourites list MUST be tagged with the user's region category
    // or it will not surface in the Estimate's Favourites tab (the
    // search adapter filters by `[Estimating:Favorites, region]`).
    // See `libs/shared/estimating/content-provider/favorite-lists/`
    // `feature/src/lib/search-config/`
    // `favorite-lists-search-config.factory.ts:23`.
    const userSettings = readUserApplicationSettings(AUTH_FILE);
    const api = new Favorites(
      request,
      token,
      apiBaseUrl,
      topazAssembliesBaseUrl,
      userSettings.region
    );
    await use(api);
  },

  drawingsApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    const userId = extractUserId(AUTH_FILE);
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "drawingsApi");
    const api = new Drawings(request, token, apiBaseUrl, userId);
    await use(api);
  },

  sharedTakeoffEstimate: [
    // `loggedInContext` is destructured above purely to establish fixture
    // ordering: Playwright awaits every destructured fixture before
    // invoking this factory, so by listing it here we guarantee the
    // worker-scoped UI login has already run to completion (and written
    // AUTH_FILE) before we read the bearer token from disk below. The
    // identifier is intentionally not referenced inside the body — the
    // dependency is fully expressed by its presence in the parameter list.
    async ({ envConfig, loggedInContext: _loggedInContext, loggedInPage }, use) => {
      const token = extractBearerToken(AUTH_FILE);
      const userId = extractUserId(AUTH_FILE);
      const licenseId = readConnectLicenseId(AUTH_FILE);

      const projectsApiBaseUrl =
        envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
      const estimatesApiBaseUrl =
        envConfig.estimatesApiBaseUrl ?? envConfig.baseUrl;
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
      assertNonProdHost(projectsApiBaseUrl, "sharedTakeoffEstimate (projects)");
      assertNonProdHost(
        estimatesApiBaseUrl,
        "sharedTakeoffEstimate (estimates)"
      );
      assertNonProdHost(
        layersApiBaseUrl,
        "sharedTakeoffEstimate (layers)"
      );

      // Worker-scoped APIRequestContext — the per-test `request` fixture is
      // not available at worker scope, so we build a fresh context that
      // outlives any single test. Disposed in teardown below.
      const ctx = await apiRequest.newContext();
      const projectsApi = new Projects(ctx, token, projectsApiBaseUrl);
      const estimatesApi = new Estimates(ctx, token, estimatesApiBaseUrl);

      // Per-invocation suffix so multiple workers and back-to-back runs
      // never collide on resource names.
      const runId = `${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const estimateName = `E2E-TakeoffSuite-${runId}`;
      const projectName = estimateName;

      const today = new Date();

      // Read the test user's region/industry/tenant from the storageState so
      // the orchestrator payload matches the customer's actual settings.
      // The saga silently rejects mismatched values (HTTP 202 + no event),
      // so we pull these from `applicationSettings` rather than hard-coding.
      const userSettings = readUserApplicationSettings(AUTH_FILE);
      const customerForestId = `MepWbsCustomerForest_${userSettings.tenant}_${envConfig.environment}`;
      // The layers forest is keyed by the same (tenant, env) pair as the
      // WBS forest. The HCUI Create-Estimate wizard provisions one
      // LayersTree per estimate inside this forest after the orchestrator
      // returns — we mirror that step below so test-seeded estimates
      // satisfy the takeoff route resolver's `LayersTree_<estimateId>`
      // fetch (which would otherwise 404 and stall the dblclick).
      const layersForestId = `MepLayersCustomerForest_${userSettings.tenant}_${envConfig.environment}`;
      const layersApi = new Layers(
        ctx,
        token,
        layersApiBaseUrl,
        layersForestId
      );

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
          description: "Created by automated e2e test — safe to delete",
          startDate: today.toISOString(),
          endDate: dueDate.toISOString(),
          licenseId,
        });
        if (!createdProject.id) {
          throw new Error(
            "[sharedTakeoffEstimate] POST /tc/api/2.0/projects succeeded but returned no id."
          );
        }
        projectId = createdProject.id;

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
            estimateid: "",
            estimatorName: "Playwright",
            industry: userSettings.industry,
            region: userSettings.region,
            laborUnits: "Trimble Labor",
            availableLaborUnits: ["Trimble Labor"],
            mcaaLaborChosen: false,
            currency: "USD",
            // The HCUI "Create Estimate" wizard defaults new estimates to
            // "Draft", and we mirror that here so the takeoff route
            // resolver treats the seeded estimate the same way it
            // treats a user-created one.
            status: "Draft",
            measurementSystem: "US customary units (feet, inches)",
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
            contentLanguage: "en",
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
            "[sharedTakeoffEstimate] POST /estimateorchestrator/estimate succeeded but returned no estimate id. " +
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
        // Step 4 — Upload a drawing via the UI and calibrate it.
        // The pure-API upload path does NOT work on dev (conversion
        // worker never advances past status=None). The UI path via
        // dx-file-uploader is the only reliable route (same constraint
        // as drawing-seed.spec.ts and the legacy Selenium framework).
        //
        // If no drawing asset file exists on disk, this step is
        // SKIPPED (not an error) — the fixture still provisions a
        // usable non-graphical estimate. Tests that require a drawing
        // should ensure the asset is present.
        const drawingAssetsDir = path.resolve(
          process.env["PLAYWRIGHT_CONFIG_DIR"] ?? path.resolve(process.cwd(), "config"),
          "..",
          "src",
          "Assets",
          "drawings"
        );
        const drawingCandidates = ["foundation-grid.pdf", "foundation-grid.png"];
        let drawingAssetPath: string | undefined;
        let drawingMimeType: string | undefined;
        let drawingFilename: string | undefined;
        for (const candidate of drawingCandidates) {
          const abs = path.resolve(drawingAssetsDir, candidate);
          if (fs.existsSync(abs)) {
            drawingAssetPath = abs;
            drawingFilename = candidate;
            drawingMimeType = candidate.endsWith(".pdf")
              ? "application/pdf"
              : "image/png";
            break;
          }
        }

        if (drawingAssetPath) {
          console.log(
            `[sharedTakeoffEstimate] Drawing asset found: "${drawingFilename}". ` +
              `Uploading via UI...`
          );

          const drawingsApi = new Drawings(ctx, token, estimatesApiBaseUrl, userId);

          // 4a. Capture baseline drawings (should be empty for a fresh estimate).
          const baselineDrawings = await drawingsApi.listDrawingsForEstimate(
            estimateId
          );

          // 4b. Navigate into the estimate via all-estimates dblclick.
          const allEstimates = new AllEstimatesPage(loggedInPage);
          await allEstimates.goto();
          await allEstimates.goToEstimate(estimateName);

          // 4c. Route into /drawings.
          const drawingsUrl = `${envConfig.baseUrl.replace(/\/$/, "")}/drawings`;
          await loggedInPage.goto(drawingsUrl, { waitUntil: "domcontentloaded" });
          await loggedInPage
            .locator("#drawings-container")
            .waitFor({ state: "visible", timeout: 30_000 });

          // 4d. Click "Add Drawings" and upload via the hidden file input.
          const addDrawingsBtn = loggedInPage.locator("#add-drawings-button").first();
          await addDrawingsBtn.waitFor({ state: "visible", timeout: 15_000 });
          await addDrawingsBtn.click();

          const fileInput = loggedInPage
            .locator("input.dx-fileuploader-input")
            .last();
          await fileInput.waitFor({ state: "attached", timeout: 15_000 });
          await fileInput.setInputFiles(drawingAssetPath);

          // 4e. Poll for conversion to complete (up to 5 min).
          const readyDrawing = await drawingsApi.pollUntilNewDrawingComplete(
            estimateId,
            baselineDrawings.map((d) => d.id),
            300_000,
            3_000
          );
          drawingId = readyDrawing.id;
          console.log(
            `[sharedTakeoffEstimate] Drawing converted: drawingId="${drawingId}"`
          );

          // 4f. Create a calibrated scale and apply it to the drawing.
          const createdScale = await drawingsApi.createScale({
            name: `E2E-TakeoffScale-${runId}`,
            scaleType: SCALE_TYPE_IMPERIAL,
            screenLength: 1,
            screenUnitType: "Inches",
            screenUoM: {
              id: "uom-inches",
              name: "Inches",
              abbreviation: "In",
              isMetric: false,
            },
            drawingLength: 10,
            drawingUnitType: "Feet",
            drawingUoM: {
              id: "uom-feet",
              name: "Feet",
              abbreviation: "ft",
              isMetric: false,
            },
            category: "Imperial",
          });
          scaleId = createdScale.id;
          await drawingsApi.patchDrawingScale(drawingId, createdScale);
          scaleResult = createdScale;
          console.log(
            `[sharedTakeoffEstimate] Scale created and applied: scaleId="${scaleId}"`
          );

          // 4g. Re-fetch the drawing to capture the fully patched state.
          const finalDrawings = await drawingsApi.listDrawingsForEstimate(estimateId);
          drawingResult = finalDrawings.find((d) => d.id === drawingId);
        } else {
          console.log(
            `[sharedTakeoffEstimate] No drawing asset found in "${drawingAssetsDir}". ` +
              `Skipping drawing upload — estimate will be non-graphical. ` +
              `To enable drawing upload, drop a PDF/PNG at: ` +
              drawingCandidates.map((f) => path.resolve(drawingAssetsDir, f)).join(" or ")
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
          "[sharedTakeoffEstimate] BUG: setup completed without throwing but " +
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
        } catch (e) {
          console.warn(
            `[sharedTakeoffEstimate] Failed to delete project ${projectId}: ` +
              `${e instanceof Error ? e.message : String(e)}`
          );
        }
        await ctx.dispose();
      }
    },
    { scope: "worker" },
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
    // worker-scoped UI login has already run (and written AUTH_FILE)
    // before we read the bearer token from disk below.
    async (
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      { loggedInContext, envConfig },
      use
    ) => {
      let estimateId = envConfig.sharedDrawingTakeoffEstimateId;
      let projectId = envConfig.sharedDrawingTakeoffProjectId;

      const token = extractBearerToken(AUTH_FILE);
      const userId = extractUserId(AUTH_FILE);
      const estimatesApiBaseUrl =
        envConfig.estimatesApiBaseUrl ??
        envConfig.projectsApiBaseUrl ??
        envConfig.baseUrl;
      const apiBaseUrl = estimatesApiBaseUrl;

      assertNonProdHost(
        apiBaseUrl,
        "sharedDrawingTakeoffEstimate (estimates)"
      );

      const ctx = await apiRequest.newContext();
      const estimatesApi = new Estimates(ctx, token, estimatesApiBaseUrl);
      const drawingsApi = new Drawings(ctx, token, estimatesApiBaseUrl, userId);

      try {
        // Auto-provision if IDs are missing. Uses direct API calls (no subprocess).
        if (!estimateId || !projectId) {
          const projectsApiBaseUrl =
            envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
          const provisioned = await provisionDrawingEstimateDirectly(
            token,
            userId,
            projectsApiBaseUrl,
            apiBaseUrl,
            { autoSave: true }
          );
          estimateId = provisioned.estimateId;
          projectId = provisioned.projectId;
        }

        // Step 1: confirm the shared estimate is reachable.
        const estimate = await estimatesApi.getEstimate(estimateId);
        if (!estimate?.id) {
          throw new Error(
            `[sharedDrawingTakeoffEstimate] GET /estimate/${estimateId} returned no ` +
              `usable estimate. The SharedDrawingTakeoffEstimateId in env config may ` +
              `point at a deleted estimate — re-run drawing-seed.spec.ts.`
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
        // No estimate / project / drawing / scale teardown — the
        // shared estimate persists across runs. Only the per-fixture
        // APIRequestContext is disposed.
        await ctx.dispose();
      }
    },
    { scope: "worker" },
  ],
});

export { expect };
