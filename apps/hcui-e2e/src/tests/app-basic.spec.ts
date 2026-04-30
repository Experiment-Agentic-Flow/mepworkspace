/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from '../fixtures';
import type { Response } from '@playwright/test';

/**
 * Basic smoke tests for the HCUI application.
 *
 * These tests verify the application loads and reaches a usable state.
 * Add feature-specific specs in separate files alongside this one.
 */
test.describe('HCUI – Application basics', () => {
  test('should have the correct page title', async ({ homePage }) => {
    await expect(homePage.page).toHaveTitle("Signin");
  });

  test('should reach a loaded state without network errors', async ({ homePage }) => {
    // Verify no 5xx responses occurred during page load.
    // Attach a one-time response listener before navigating to capture failures.
    const failedResponses: string[] = [];

    homePage.page.on('response', (response: Response) => {
      if (response.status() >= 500) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    await homePage.goto();
    await homePage.waitForLoad();

    expect(failedResponses, `Server errors during page load: ${failedResponses.join(', ')}`).toHaveLength(0);
  });
});
