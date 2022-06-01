/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';

test.describe('Content Browser basic tests', () => {
  let pagePO: AppPage;
  let accessToken: string;

  test.beforeAll(async ({ url, username, password }) => {
    pagePO = new AppPage(url, username, password);
    const requestResponse = await pagePO.getAccessToken();
    accessToken = requestResponse.body.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    const computedUrl = pagePO.computeUrl(accessToken);
    await page.goto(computedUrl);
    page.on('response', async (response) => {
      if (response.status() == 401) {
        await page.goto(computedUrl);
      }
    });
  });

  // basic test in order to see if playwright is configured correctly
  test('page loaded correctly', async ({ page }) => {
    await page.locator('.selection-button').first().click();

    await expect(page.locator('.selection-button').first()).toHaveText('Piping');
  });  
});
