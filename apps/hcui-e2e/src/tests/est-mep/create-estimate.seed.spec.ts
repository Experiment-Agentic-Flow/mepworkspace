/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file CreateEstimate.seed.spec.ts
 *
 * Seed test for the Playwright Agents loop (planner -> generator -> healer)
 * for the "Create Estimate (UI)" scenario.
 *
 * What seed tests do
 * ------------------
 * Playwright Agents execute a seed test to bootstrap the browser into the
 * exact state the scenario starts from. The planner runs the seed once to
 * explore from a realistic starting point; the generator includes the seed
 * file as context in the generated `.spec.ts` (`// seed: <path>` comment).
 *
 * Why this seed lives under est-mep/
 * ---------------------------------
 * The file is matched by the `EstMep-ProjectOwner` Playwright project in
 * `playwright.config.ts`, which runs every test through the worker-scoped
 * `loggedInContext` fixture (see `src/fixtures/index.ts`). That fixture
 * reuses the cached `.auth/ProjectOwner.json` session when the token is
 * still valid, and falls back to a full Cognito UI login only when it has
 * expired — so the user is always authenticated when the test starts.
 *
 * What it does
 * ------------
 * Lands on the All Estimates page and waits for the grid to render. This is
 * the canonical starting state for any UI test that creates / edits Estimates.
 *
 * TODO: If the All Estimates page URL ("/estimates") is incorrect, update
 * AllEstimatesPage.goto() in src/pages/all-estimates.page.ts with the right path.
 */

import { test } from '../../fixtures/index';
import { AllEstimatesPage } from '../../pages/all-estimates.page';

test.describe('Create Estimate seed', () => {
  test('lands on the authenticated All Estimates page', async ({ page }) => {
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForGrid();
  });
});
