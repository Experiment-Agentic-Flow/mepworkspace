/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { test } from '../../playwright.base';
import { AppPage } from '../support/app.po';
import { ClassNames } from '../support/class-constants';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Element Selector basic tests', () => {
  let pageObject: AppPage;
  let accessToken: string;
  const fittingsOpenMode = 'forfittings';
  const localhost = 'http://localhost:4200/';

  test.beforeAll(async ({ environment, url }) => {
    await AzureConfigProvider.SetPlaywrightCredeantials(environment);
    pageObject = new AppPage(environment, url);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode, null,null,null,"Round");
    await pageObject.navigateToUrl(computedUrl);
  });

  //Will be uncomment 
  test('Test should check if the page is running', async ({ page }) => {
    expect(page.url()).toContain(localhost);
  });

  test('Test if the number of filters is different for flowpath open mode', async ({ page }) => {
    const computedUrl = pageObject.computeUrl(accessToken, null, null, null,null,null,"Round");
    await page.goto(computedUrl);

    const filters = await pageObject.getFilters();
    expect(await filters.count()).toBe(2);
  });

  test('Test if a correct discipline and a correct shape is preselected', async ({ page }) => {
    const selectedDiscipline = 'Sheet Metal';
    const selectedShape = 'Rectangular';
    const disciplineFilter = await pageObject.getFilter(pageObject.disciplineId);
    const shapeFilter = await pageObject.getFilter(pageObject.shapeId);
    const disciplineInput = await pageObject.getFilterInput(pageObject.disciplineId);
    const shapeInput = await pageObject.getFilterInput(pageObject.shapeId);
    const computedUrl = pageObject.computeUrl(accessToken, null, null, null, null, selectedDiscipline, selectedShape);
    await page.goto(computedUrl);

    await expect(shapeFilter).toHaveClass(ClassNames.disabledClass);
    await expect(disciplineFilter).toHaveClass(ClassNames.disabledClass);
    expect(await shapeInput.inputValue()).toBe(selectedShape);
    expect(await disciplineInput.inputValue()).toBe(selectedDiscipline);
  });

  test('Test if is wrong discipline in url, will be selected the default one', async ({ page }) => {
    const shapeFilter = await pageObject.getFilter(pageObject.shapeId);
    const disciplineInput = await pageObject.getFilterInput(pageObject.disciplineId);
    const shapeInput = await pageObject.getFilterInput(pageObject.shapeId);
    const computedUrl = pageObject.computeUrl(accessToken, null, null, null, null, 'test', 'Round');
    await page.goto(computedUrl);

    await expect(shapeFilter).toHaveClass(ClassNames.disabledClass);
    expect(await disciplineInput.inputValue()).toBe('Piping');
    expect(await shapeInput.inputValue()).toBe('Round');
  });

  test('Test should check if the filters are correctly displayed', async () => {
    const disciplineInput = await pageObject.getFilterInput(pageObject.disciplineId);
    const shapeFilter = await pageObject.getFilter(pageObject.shapeId);
    const fittingsInput = await pageObject.getFilterInput(pageObject.fittingId);

    expect(await disciplineInput.inputValue()).toBe('Piping');
    expect(await fittingsInput.inputValue()).toBe('Bend');
    await expect(shapeFilter).toHaveClass(ClassNames.disabledClass);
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
    const fittingFilter = await pageObject.getFilter(pageObject.fittingId);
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

  test.afterEach(async () => {
    await pageObject.close();
  });
});
