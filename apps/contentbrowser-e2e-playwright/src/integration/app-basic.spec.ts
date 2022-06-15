/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { test } from '../../playwright.base';
import { AppPage } from '../support/app.po';
import { ClassNames } from '../support/class-constants';

test.describe('Content Browser basic tests', () => {
  let pageObject: AppPage;
  let accessToken: string;
  const sleepTimeLoad = 2000;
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
    await pageObject.delay(sleepTimeLoad);
  });

  test('Test should check if the page is running', async ({ page }) => {
    expect(page.url()).toContain(localhost);
  });

  test('Test should check if all the category filters are visible on the page', async () => {
    const categoryElements = await pageObject.getAllCategories();
    const firstCategory = categoryElements.nth(0);
    const secondCategory = categoryElements.nth(1);

    expect(await categoryElements.count()).toBe(2);
    expect(await firstCategory.textContent()).toBe('Discipline');
    expect(await secondCategory.textContent()).toBe('Manufacturer');
  });

  test('Test should check if all the selection buttons are visible on the page', async () => {
    const selectionButtonElements = await pageObject.getGridSelectionButtons();
    const firstSelectionButton = selectionButtonElements.nth(0);
    const secondSelectionButton = selectionButtonElements.nth(1);

    expect(await selectionButtonElements.count()).toBe(2);
    expect(await firstSelectionButton.textContent()).toBe(' Discipline ');
    expect(await secondSelectionButton.textContent()).toBe(' Manufacturer ');
  });

  test('Test should check if all the buttons are visible on the page', async () => {
    const buttons = await pageObject.getAllButtons();

    expect(await buttons.count()).toBe(2);
  });

  test('Test should check if the place button is disabled', async () => {
    const placeButton = await pageObject.getPlaceButton();

    await expect(placeButton).toHaveClass(ClassNames.disabledClass);
  });

  test('Test should check if the close button is active', async () => {
    const closeButton = await pageObject.getCloseButton();

    await expect(closeButton).not.toHaveClass(ClassNames.disabledClass);
  });

  test('Test should check if the buttons have the correct text', async () => {
    const placeButton = await pageObject.getPlaceButton();
    const cancelButton = await pageObject.getCloseButton();

    expect(await placeButton.textContent()).toBe('Place');
    expect(await cancelButton.textContent()).toBe('Close');
  });

  test('Test should check if the breadcrumb is active when navigate', async () => {
    await pageObject.navigateByButtonsText(['Discipline', 'Piping', 'Valves']);

    const breadcrumb = await pageObject.getBreadcrumbs();

    expect(await breadcrumb.count()).toBe(3);
  });

  test('Test should check if there are children for category', async () => {
    await pageObject.navigateByButtonsText(['Discipline', 'Piping']);
    
    const childrenCategory = await pageObject.getCategoryChildren();

    expect(await childrenCategory.count()).toBeGreaterThan(0);
  });

  test('Test should check if tree view list is equal to the image view list', async () => {
    await pageObject.navigateByButtonsText(['Discipline', 'Piping']);

    const childrenCategory = await pageObject.getCategoryChildren();
    const numberOfChildrenCategory = await childrenCategory.count();
    const childrenGridSelection = await pageObject.getGridSelectionButtons();

    expect(await childrenGridSelection.count()).toBe(numberOfChildrenCategory);
  });

  test('Test should check if the entity list is populated', async () => {
    await pageObject.navigateByButtonsText(['Discipline', 'Piping', 'Mechanical Equipment', 'Centrifugal Pump']);

    const entityListElements = await pageObject.getEntityList();

    expect(await entityListElements.count()).toBeGreaterThan(0);
  });

  test('Test should check if the details list is populated', async () => {
    await pageObject.navigateByButtonsText(['Discipline', 'Piping', 'Accessories', 'Flow Meter']);
  
    await pageObject.clickEnityListEntry(1);
    const detailsEntityList = await pageObject.getDetailsList();

    expect(await detailsEntityList.count()).toBeGreaterThan(0);
  });

  test('Test should check if the filters are visible', async () => {
    await pageObject.navigateByButtonsText(['Discipline', 'Piping', 'Accessories', 'Flow Meter']);

    const filters = await pageObject.getAllFilters();

    expect(await filters.count()).toBeGreaterThan(0);
  });

  test('Test should check if an error is given when navigate directly to details page', async ({ page }) => {
    const computedUrl = pageObject.computeUrl(accessToken, 'details');
    await page.goto(computedUrl);

    const errorMessage = await pageObject.getErrorMessage();
    const errorBorder = await pageObject.getErrorBorder();

    expect(page.url()).toContain('details');
    expect(errorBorder).toEqual('1px solid rgb(213, 42, 51)');
    expect(await errorMessage.textContent()).toBe('An unknown error has occurred.');

  });
});
