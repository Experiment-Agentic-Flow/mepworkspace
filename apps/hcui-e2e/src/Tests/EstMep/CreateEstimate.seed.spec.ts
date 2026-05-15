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
 * Why this seed lives under EstMep/
 * ---------------------------------
 * The file is matched by the `EstMep-ProjectOwner` Playwright project in
 * `playwright.config.ts`, which:
 *   1. Depends on `EstMep-setup` (auth.setup.ts) to produce
 *      `.auth/ProjectOwner.json`.
 *   2. Injects that storageState into every browser context so the user is
 *      already authenticated when the test starts.
 *
 * What it does
 * ------------
 * Lands on the All Estimates page and waits for the grid to render. This is
 * the canonical starting state for any UI test that creates / edits Estimates.
 *
 * TODO: If the All Estimates page URL ("/estimates") is incorrect, update
 * AllEstimatesPage.goto() in src/Pages/all-estimates.page.ts with the right path.
 */

import { test } from '../../Fixtures/index';
import { AllEstimatesPage } from '../../Pages/all-estimates.page';

test.describe('Create Estimate seed', () => {
  test('lands on the authenticated All Estimates page', async ({ page }) => {
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForGrid();
  });
});
