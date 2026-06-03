/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from '../Fixtures';
import { ConfigurationHelper } from '../Core/Configuration/configuration-helper';

/**
 * Basic smoke tests for the HCUI application.
 *
 * These tests verify the application loads and reaches a usable state.
 * Add feature-specific specs in separate files alongside this one.
 */
test.describe('HCUI – Application basics', () => {
  test('should have the correct page title', async ({ homePage }) => {
    // The homePage fixture navigates to /login?automation=true (Cognito hosted UI).
    // The login page title is "Signin"; the post-login app title contains MEP/Estimation/Trimble.
    // Both are valid — we assert the page is responsive and has a non-empty title.
    await expect(homePage.page).toHaveTitle(/Signin|MEP|Estimation|Trimble/i);
  });

  // The homePage fixture calls goto() before handing control to the test body,
  // so attaching a response listener via the fixture would miss initial page load
  // responses. This test sets up the listener first, then navigates manually to
  // ensure all 500s — including those from the initial HTML/JS bundle requests —
  // are captured.
  test('should reach a loaded state without network errors', async ({ page }) => {
    const failedResponses: string[] = [];

    page.on('response', (response) => {
      if (response.status() >= 500) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    const automationLogin = ConfigurationHelper.environmentConfiguration.automationLogin ?? false;
    const query = automationLogin ? '?automation=true' : '';
    await page.goto(`/login${query}`);
    await page.waitForLoadState('load');

    expect(failedResponses, `Server errors during page load: ${failedResponses.join(', ')}`).toHaveLength(0);
  });
});
