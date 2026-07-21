/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file create-new-cost-library.seed.spec.ts
 *
 * Seed test for the Playwright Agents loop (planner -> generator -> healer)
 * for the "Create New Cost Library" scenario.
 *
 * Authenticates once via the worker-scoped `loggedInContext` fixture and lands
 * on the Cost Libraries listing page (/libraries).
 */

import { test } from '../../fixtures/index';
import { CostLibrariesPage } from '../../pages/cost-libraries.page';

test.setTimeout(90_000);

test.describe('Cost Library seed', () => {
  test('lands on the authenticated Cost Libraries page', async ({ loggedInPage }) => {
    const librariesPage = new CostLibrariesPage(loggedInPage);
    await librariesPage.goto();
    await librariesPage.expectListingPage();
  });
});
