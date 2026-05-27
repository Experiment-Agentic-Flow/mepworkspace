/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from '../Fixtures';
import { ConfigurationHelper } from '../Core/Configuration/configuration-helper';

/**
 * Basic smoke tests for the Admin Assist Portal application.
 *
 * These tests verify the application loads and reaches a usable state.
 * Add feature-specific specs in separate files alongside this one.
 */
test.describe('Admin Assist Portal – Application basics', () => {
  test('should have the correct page title', async ({ homePage }) => {
    await expect(homePage.page).toHaveTitle(/Signin|Admin|Trimble/i);
  });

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
