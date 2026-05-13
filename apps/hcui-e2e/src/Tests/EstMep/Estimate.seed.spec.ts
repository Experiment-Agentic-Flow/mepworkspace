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
 * Same reason as `Projects.seed.spec.ts`: matched by the
 * `EstMep-ProjectOwner` Playwright project, depends on `EstMep-setup`
 * (auth.setup.ts) and inherits authenticated storageState. A seed at
 * project root would run unauthenticated and could not load the estimate.
 */

import { test, expect } from "../../Fixtures/index";
import { ProjectsPage } from "../../Pages/projects.page";
import { EstimatePage } from "../../Pages/estimate.page";

test.describe("Estimate detail page seed", () => {
  // The shared fixture provisions the Project + Estimate via API on first
  // use; the Estimate orchestrator runs a saga that can take 30-60 s before
  // the resource shows up in the listing API. Bumping the test timeout to
  // 180 s gives the polling loop room to breathe and still leaves time for
  // the page-navigation portion of this seed.
  test.setTimeout(180_000);

  /**
   * Smoke variant of the seed.
   *
   * Reaches the project's estimates listing via the same UI gesture the
   * full takeoff seed uses (open `/projects`, double-click the project
   * row), then verifies the worker-shared Estimate row is visible inside
   * `#estimateGrid`. This proves:
   *   1. The `sharedTakeoffEstimate` fixture creates Project + Estimate
   *      via API and they propagate to the listing endpoints fast enough
   *      for the UI guards to pass.
   *   2. The single-click navigation path from `/projects` to
   *      `/<projectId>/estimates` works end to end (Connect listing →
   *      project select → estimates resolver → grid hydration).
   *
   * Anything beyond the estimate-grid row (i.e. the dblclick → drawings
   * resolver → takeoff page chain) is intentionally NOT exercised here —
   * see the TODO in the second test below for why.
   */
  test("estimate grid shows the shared takeoff Estimate", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    const projectsPage = new ProjectsPage(page);
    await projectsPage.goToProjectEstimates(
      sharedTakeoffEstimate.projectId,
      sharedTakeoffEstimate.projectName
    );

    const estimateRow = page
      .locator("#estimateGrid")
      .locator('[data-test-field="name"]')
      .filter({ hasText: sharedTakeoffEstimate.estimateName })
      .first();
    await expect(estimateRow).toBeVisible({ timeout: 30_000 });
  });

  /**
   * Full seed: lands on the Estimate detail page, Estimate Item tab.
   *
   * TODO (HON-38253 follow-up): Currently fixme'd because the dblclick
   * gesture on the DevExtreme estimate row does not reliably trigger the
   * `loadAndSelectEstimate` → `OrchestrationEffects` → drawings resolver
   * navigation chain in this Playwright environment. The dblclick lands
   * on the row (verified visually in headed runs) but the URL does not
   * change away from `/<projectId>/estimates` within 60 s, so
   * `page.waitForURL` for any of the takeoff routes
   * (`estimate-takeoff` / `graphical-takeoff` / `takeoff-options` /
   * `estimate-landing-page`) times out. Multiple click strategies were
   * attempted (Playwright's `locator.dblclick()`, manual mouse
   * down/up × 2 with timing, single-click-then-dblclick) without
   * success. The estimate's `loadAndSelectEstimate` API call is not seen
   * in network logs, suggesting DevExtreme's `onRowDblClick` event is
   * being swallowed by a focus / virtualization interaction Playwright
   * cannot reproduce headlessly.
   *
   * Once the gesture is reliable, remove the `test.fixme(...)` and the
   * full takeoff workflow (Estimate.seed → EstimateItemTakeoff) will
   * unblock.
   */
  test("lands on the Estimate Item tab of the shared takeoff Estimate", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    test.fixme(
      true,
      "DevExtreme dblclick on estimate row does not trigger the navigation " +
        "chain in Playwright. See TODO in this file."
    );

    const projectsPage = new ProjectsPage(page);
    await projectsPage.goToProjectEstimates(
      sharedTakeoffEstimate.projectId,
      sharedTakeoffEstimate.projectName
    );
    await projectsPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();
    await estimatePage.openEstimateItemsTab();
  });
});
