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
  const fittingsOpenMode = 'forfittings';
  const localhost = 'http://localhost:4200/';

  test.beforeAll(async ({ url, username, password }) => {
    pageObject = new AppPage(url, username, password);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode);
    await page.goto(computedUrl);
    page.on('response', async (response) => {
      if (response.status() === 401) {
        await page.goto(computedUrl);
      }
    });
  });

  test('Test should check if the page is running', async ({ page }) => {
    expect(page.url()).toContain(localhost);
  });

  test('Test if the number of filters is different for flowpath open mode', async ({ page }) => {
    const computedUrl = pageObject.computeUrl(accessToken);
    await page.goto(computedUrl);

    const filters = await pageObject.getFilters();
    expect(await filters.count()).toBe(2);
  });

  test('Test should check if the filters are correctly displayed', async () => {
    const discipline = await pageObject.getDisciplineFilterInput();
    const shape = await pageObject.getShapeFilter();
    const fittings = await pageObject.getFittingFilterInput();

    expect(await discipline.inputValue()).toBe('Piping');
    expect(await fittings.inputValue()).toBe('Bend');
    await expect(shape).toHaveClass(ClassNames.disabledClass);
  });

  test('Test should check if the buttons are correctly displayed', async () => {
    const placeButton = await pageObject.getPlaceButton();
    const cancelButton = await pageObject.getCloseButton();
    const noOfProperties = await pageObject.getNoOfProperties();

    await expect(cancelButton).not.toHaveClass(ClassNames.disabledClass);
    await expect(placeButton).toHaveClass(ClassNames.disabledClass);

    await pageObject.selectProperties(noOfProperties);

    await expect(placeButton).not.toHaveClass(ClassNames.disabledClass);
  });

  test('Test if the TAB elements order is correct', async () => {
    const producLineSearchBox = await pageObject.getSearchBox(0);
    const fittingFilter = await pageObject.getFittingFilter();
    const noOfProperties = await pageObject.getNoOfProperties();

    await pageObject.selectProperties(noOfProperties);

    await pageObject.clickAway();
    await pageObject.pressKey('Tab');

    await expect(fittingFilter).toHaveClass(ClassNames.focusedClass);

    await pageObject.pressKey('Tab');

    await expect(producLineSearchBox).toHaveClass(ClassNames.focusedClass);
  });

  test('Test if the tooltip is visible', async () => {
    const symbol = await pageObject.getDiameterSign();

    await symbol.hover();

    const tooltip = await pageObject.getTooltip();

    await expect(tooltip).not.toHaveClass(ClassNames.invisibleClass);
  });

  test('Test if the properties text box is disabled before selecting a product line', async () => {
    const propertyTextbox = await pageObject.getPropertyTextbox(0);

    await expect(propertyTextbox).toHaveClass(ClassNames.disabledClass);
  });
});
