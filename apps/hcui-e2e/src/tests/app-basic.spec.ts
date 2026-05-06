/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from '../fixtures';
import { HomePage } from '../pages/home.page';

/**
 * Basic smoke tests for the HCUI application.
 *
 * These tests verify the application loads and reaches a usable state.
 * Add feature-specific specs in separate files alongside this one.
 */
test.describe('HCUI – Application basics', () => {
  test('should have the correct page title', async ({ homePage }) => {
    await expect(homePage.page).toHaveTitle(/.+/);
  });

  test('should reach a loaded state without network errors', async ({ page, automationLogin }) => {
    // Attach the listener before navigating so no responses are missed.
    // The homePage fixture auto-navigates before the test body runs, so we
    // construct the page object manually here to control navigation order.
    const failedResponses: string[] = [];

    page.on('response', (response) => {
      if (response.status() >= 500) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    const homePage = new HomePage(page, automationLogin);
    await homePage.goto();
    await homePage.waitForLoad();

    expect(failedResponses, `Server errors during page load: ${failedResponses.join(', ')}`).toHaveLength(0);
  });
});
