/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file estimate.seed.spec.ts
 *
 * Page-level seed for the Playwright Agents loop (planner -> generator ->
 * healer). Bootstraps the browser into the canonical "Estimate detail page,
 * Estimate Item tab" starting state every takeoff-type UI scenario operates
 * against (HON-38253 and follow-ups).
 *
 * What seed tests do
 * ------------------
 * Playwright Agents execute a seed test to bootstrap the browser into the
 * exact state a scenario starts from. The planner runs the seed once to
 * explore from a realistic starting point; the generator includes the seed
 * file as context in the generated `.spec.ts` (`// seed: <path>` comment);
 * the healer uses it to reproduce the failing test's starting state.
 *
 * Why this seed depends on `sharedTakeoffEstimate`
 * ------------------------------------------------
 * The Estimate detail page can only be reached by double-clicking an
 * existing estimate row inside an existing project. The worker-scoped
 * `sharedTakeoffEstimate` fixture provisions both via API once per worker
 * and tears them down at worker close — every takeoff-type test (current
 * and future) reuses the same Project + Estimate, so the seed creates no
 * additional resources of its own.
 *
 * Why this seed lives under est-mep/
 * ---------------------------------
 * Same reason as `create-project.seed.spec.ts`: matched by the
 * `EstMep-ProjectOwner` Playwright project, which uses the worker-scoped
 * `loggedInContext` fixture (see `src/fixtures/index.ts`) for its
 * authenticated session. `global-setup.ts` writes an initial storageState
 * at workspace start, and `loggedInContext` then performs a per-worker UI
 * login to hydrate the in-memory NgRx slices the takeoff route resolver
 * depends on. A seed at project root would run unauthenticated and could
 * not load the estimate.
 */

import { test } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";

test.describe("Estimate detail page seed", () => {
  // Sequential worst-case budget for the second test:
  //   goto()                  ≤  45 s  (15 s waitForResponse + 30 s nav)
  //   waitForEstimateRow()    ≤  90 s  (3 attempts with reload retries)
  //   goToEstimate()          ≤ 180 s  (2 × 90 s per-attempt window)
  //   waitForReady()          ≤  60 s  (Promise.race legs)
  //   openEstimateItemsTab()  ≤  15 s
  //                           ─────────
  //                           ≤ 375 s
  // Real-world the first goToEstimate attempt succeeds in 5-10 s and the
  // whole seed completes in ~30 s. The 360 s ceiling is for the retry
  // path: when goToEstimate's first attempt times out and the second
  // attempt fires, a 180 s parent budget bursts mid-retry and reports a
  // generic timeout instead of `goToEstimate`'s structured error. 360 s
  // gives the slowest nested helper room to surface its own failure.
  //
  // Why we also use 360 s for the first (smoke) test: both share the
  // `sharedTakeoffEstimate` fixture, and the first test in a worker pays
  // the ~60 s estimate-orchestrator saga cost on top. 360 s is generous
  // for the smoke variant but not wasteful — the test exits on the first
  // `waitForEstimateRow` success.
  //
  // Preamble duplication across the two tests is intentional. Seed specs
  // are standalone artifacts that the Playwright Agents framework
  // consumes (planner / generator / healer) — coupling them via a shared
  // `beforeEach` would force the framework to read multiple file scopes
  // to reconstruct a single seed's bootstrap state. The cost is a
  // 3-line repeat; the value is each seed test being readable as a
  // self-contained recipe.
  test.setTimeout(360_000);

  /**
   * Smoke variant of the seed.
   *
   * Lands on `/all-estimates` (the natural post-login home) and waits
   * for the worker-shared Estimate row to appear in
   * `#mepEstimateGrid`. The grid is hydrated by
   * `AllEstimatesResolverService` rather than a SignalR hub, so for an
   * estimate created out-of-band via the orchestrator we may need to
   * re-resolve a couple of times before the projection catches up —
   * `AllEstimatesPage.waitForEstimateRow` handles that polling
   * deterministically.
   *
   * Proves:
   *   1. The `sharedTakeoffEstimate` fixture creates Project + Estimate
   *      via the orchestrator (`isNewProject: true`) and they propagate
   *      to the EstimateInfo projection fast enough to surface on
   *      `/all-estimates` without manual intervention.
   *   2. After an explicit `page.goto('/all-estimates')`, the toolbar
   *      bootstrap-complete gate (`waitForBootstrap`, i.e. the
   *      "Create Estimate" button becoming ENABLED) confirms the NgRx
   *      slices the takeoff route resolver depends on are hydrated.
   *      The natural-landing-after-login property is exercised by
   *      `loggedInContext` (and the workspace-level `global-setup.ts`),
   *      not by this test.
   *
   * Note on assertions: `waitForEstimateRow` returns only after its own
   * `cell.waitFor({ state: "visible" })` succeeds — the act of it
   * returning IS the assertion. A second `expect(...).toBeVisible()`
   * on the returned locator would be a no-op (cannot fail because the
   * helper already enforced the post-condition) and is deliberately
   * omitted.
   */
  test("estimate grid shows the shared takeoff Estimate", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
  });

  /**
   * Full seed: lands on the Estimate detail page, Estimate Item tab.
   *
   * Mirrors the production user gesture: open `/all-estimates`, wait
   * for the API-seeded estimate row to surface, double-click it. The
   * grid's `onRowDblClick` dispatches
   * `estimatesFacade.loadAndSelectEstimate(estimate.id)` and the
   * orchestration effect routes into the takeoff flow
   * (`/estimate-takeoff`, `/graphical-takeoff`, or the
   * `/takeoff-options` interstitial — `EstimatePage.waitForReady`
   * handles all three).
   */
  test("lands on the Estimate Item tab of the shared takeoff Estimate", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();
    await estimatePage.openEstimateItemsTab();
  });
});
