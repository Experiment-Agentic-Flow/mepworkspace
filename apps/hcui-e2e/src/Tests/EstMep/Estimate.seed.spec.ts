/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file Estimate.seed.spec.ts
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
 * Why this seed lives under EstMep/
 * ---------------------------------
 * Same reason as `CreateProject.seed.spec.ts`: matched by the
 * `EstMep-ProjectOwner` Playwright project, depends on `EstMep-setup`
 * (auth.setup.ts) and inherits authenticated storageState. A seed at
 * project root would run unauthenticated and could not load the estimate.
 */

import { test, expect } from "../../Fixtures/index";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";
import { EstimatePage } from "../../Pages/estimate.page";

test.describe("Estimate detail page seed", () => {
  // The shared fixture provisions the Estimate (and its auto-generated
  // Project, via `isNewProject: true`) through the orchestrator on first
  // use; the saga can take 30-60 s before the resource shows up in the
  // listing API. Bumping the test timeout to 180 s gives the polling loop
  // room to breathe and still leaves time for the page-navigation portion
  // of this seed.
  test.setTimeout(180_000);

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
   *   2. The post-login bootstrap chain settles on `/all-estimates` so
   *      downstream takeoff navigation has the WBS state it needs.
   */
  test("estimate grid shows the shared takeoff Estimate", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    const estimateRow = await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await expect(estimateRow).toBeVisible();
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
