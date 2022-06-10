/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';

test.describe('Content Browser basic tests', () => {
  let pageObject: AppPage;
  let accessToken: string;
  const localhost = 'http://localhost:4200/';

  test.beforeAll(async ({ url, username, password }) => {
    pageObject = new AppPage(url, username, password);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken);
    await page.goto(computedUrl);
    page.on('response', async (response) => {
      if (response.status() === 401) {
        await page.goto(computedUrl);
      }
    });
    await pageObject.delay(4000);
  });

  test('Test should check if the page is running', async ({ page }) => {
    expect(page.url()).toContain(localhost);
  });

  test('Test should check if all the category filters are visible on the page', async ({ page }) => {
    await page.waitForSelector('.category-filter');
    const categoryFilterElements = await pageObject.getAllElements('.category-filter');

    expect(categoryFilterElements.length).toBe(2);
  });

  test('Test should check if all the selection buttons are visible on the page', async ({ page }) => {
    await page.waitForSelector('.selection-button');
    const selectionButtonElements = await pageObject.getAllElements('.selection-button');

    expect(selectionButtonElements.length).toBe(2);
  });

  test('Test should check if all the buttons are visible on the page', async ({ page }) => {
    await page.waitForSelector('.container-selector-buttons');
    const buttons = await pageObject.getChildrenByParentClass('.container-selector-buttons', '.dx-widget');

    expect(await buttons.count()).toBe(2);
  });

  // test('Test should check if the place button is disabled', async ({page}) => {

  // });

  test('Test should check if the buttons have the correct text', async ({ page }) => {
    await page.waitForSelector('.container-selector-buttons');
    const buttons = await pageObject.getChildrenByParentClass('.container-selector-buttons', '.dx-widget');

    expect(await buttons.nth(0).textContent()).toBe('Place');
    expect(await buttons.nth(1).textContent()).toBe('Close');
  });

  // test('Test should check if the breadcrumb is active when navigate', async ({page}) => {

  // });
  // test('Test should check if there are children for category', async ({page}) => {

  // });

  // test('Test should check if number of elements in the two lists - left/right', async ({page}) => {

  // });

  // test('Test should check if the entity list is populated', async ({page}) => {

  // });

  // test('Test should check if the details list is populated', async ({page}) => {

  // });

  // test('Test should check if an error it is given when navigate directly to details page', async ({page}) => {

  // });
});
