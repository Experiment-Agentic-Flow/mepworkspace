/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { ClassNames } from '../support/class-constants';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Element Selector edit tests', () => {
  let pageObject: AppPage;
  let accessToken: string;

  const initialColor = 'rgba(0, 0, 0, 0)';
  const fittingsOpenMode = 'forfittings';
  const unavailableId = 'bdda433a-dda9-4f6c-b15b-b9e1263d462c';
  const availableFittingId = 'f6824b8b-585a-4e6d-8623-9245bce6d42f'; // tee fitting
  const availablePipeId = '54ebaeea-ac84-4301-9918-880625ac816e';
  const availableDuctFittingId = 'f9970cb7-c4cd-44ed-b6d2-dd4b328322fb'; // tee fitting
  const availableDuctId = '81112131-a3ce-4d2f-bbdd-336802ce818b';
  const availableSaddleRectRoundId = '217bc563-89af-4334-8d31-7cd6d78173e6';

  const wrongId = 'wrongId';
  const localhost = 'http://localhost:4200/';

  test.beforeAll(async ({ environment, url}) => {
    await AzureConfigProvider.SetPlaywrightCredeantials(environment);
    pageObject = new AppPage(environment, url);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode, availableFittingId, 'true', null, "Round");
    await pageObject.navigateToUrl(computedUrl);
  });

  test('Test should check if the page is running', async ({ page }) => {
    expect(page.url()).toContain(localhost);
  });

  [
    { openMode: fittingsOpenMode, elementId: availableFittingId, discipline:"Piping",shape:"Round" },
    { openMode: '', elementId: availablePipeId, discipline:"Piping",shape:"Round"  },
    { openMode: fittingsOpenMode, elementId: availableDuctFittingId, discipline:"Sheet Metal",shape:"Rectangular" },
    { openMode: fittingsOpenMode, elementId: availableSaddleRectRoundId, discipline:"Sheet Metal",shape:"Rectangular - Round" },
    { openMode: '', elementId: availableDuctId, discipline:"Sheet Metal",shape:"Rectangular"  },
  ].forEach((testCase) =>
    test(`Test if all the columns are selected and all the property inputs are populated ${testCase.elementId}`, async ({
      page,
    }) => {
      const computedUrl = pageObject.computeUrl(accessToken, null, testCase.openMode, testCase.elementId, 'true', testCase.discipline, testCase.shape);
      await page.goto(computedUrl);

      const noOfProperties = await pageObject.getNoOfProperties();

      for (let i = 0; i < noOfProperties; i++) {
        const selectedProperty = await pageObject.getSelectedProperty(i);
        const selectedPropertyBackground = await pageObject.getCssProperty(selectedProperty, 'background-color');
        const propertyInput = await pageObject.getPropertyTextboxInput(i);

        expect(selectedProperty).toBeDefined();
        expect(selectedPropertyBackground).not.toEqual(initialColor);
        expect(await propertyInput.inputValue()).toEqual(await selectedProperty.textContent());
      }
    })
  );

  test(`Test if loading screen apear for properties and tree view `, async () => {
    const loadingScreenTreeView = await pageObject.getProductLinesLoadingScreen();
    const isVisibleLoadingTreeView = await loadingScreenTreeView.isVisible();

    const loadingScreenSelectablePropsType = await pageObject.getSelectablePropsLoadingScreen(0);
    const isVisibleLoadingSelectablePropsType = await loadingScreenSelectablePropsType.isVisible();

    const loadingScreenSelectablePropsDiam = await pageObject.getSelectablePropsLoadingScreen(1);
    const isVisibleLoadingSelectablePropsDiam = await loadingScreenSelectablePropsDiam.isVisible();

    expect(isVisibleLoadingTreeView).toEqual(true);
    expect(isVisibleLoadingSelectablePropsType).toEqual(true);
    expect(isVisibleLoadingSelectablePropsDiam).toEqual(true);
  });

  test('Test if selecting another product line resets the properties columns', async () => {
    const secondProductLine = await pageObject.getProductLine(1);
    await secondProductLine.click();

    const secondProductLineSubcategory = await pageObject.getProductLineSubcategory(1);
    await secondProductLineSubcategory.click();

    const noOfProperties = await pageObject.getNoOfProperties();

    for (let i = 0; i < noOfProperties; i++) {
      const propertyTextBoxInput = await pageObject.getPropertyTextboxInput(i);
      expect(await propertyTextBoxInput.textContent()).toEqual('');
    }
  });

  test('Test if fittings filter is set correctly', async () => {
    const fittingFilterInput = await pageObject.getFilterInput(pageObject.fittingId);

    expect(await fittingFilterInput.inputValue()).toBe('Tee');
  });

  test('Test if place button has the correct text and is initially disabled', async () => {
    const placeButton = await pageObject.getPlaceButton();

    await expect(placeButton).toHaveClass(ClassNames.disabledClass);
    expect(await placeButton.textContent()).toEqual('Edit');
  });

  test('Test if the button is enabled after other selection is made', async () => {
    const noOfProperties = await pageObject.getNoOfProperties();
    const placeButton = await pageObject.getPlaceButton();

    await pageObject.selectFirstPropertyOfColumn(noOfProperties - 1);

    await expect(placeButton).not.toHaveClass(ClassNames.disabledClass);
  });

  test(`Test edit button active status`, async ({ page }) => {
    const computedUrl = pageObject.computeUrl(accessToken, null, '', availablePipeId, 'true', null, 'Round');
    await page.goto(computedUrl);

    const editButton = await pageObject.getPlaceButton();
    
    await expect(editButton).toBeDisabled();

    const firstSelectedProperty = await pageObject.getFirstEnabledPropertyOfColumn(0);
    await firstSelectedProperty.click();

    await expect(editButton).toBeDisabled();

    const enabledPropertiesFromFirstColumn = await pageObject.getEnabledPropertiesListElements(0);
    const secondElement = enabledPropertiesFromFirstColumn.nth(1);
    await secondElement.click();

    await expect(editButton).not.toBeDisabled();

    firstSelectedProperty.click();

    await expect(editButton).toBeDisabled();
  });

  test('Test if a warning is shown for an unavailable id', async ({ page }) => {
    const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode, unavailableId, 'true',null, "Round");
    await page.goto(computedUrl);

    const warning = await pageObject.getWarning();

    expect(warning).toBeDefined();
  });

  test('Test if an error is shown for a wrong id', async ({ page }) => {
    const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode, wrongId, 'true', null, "Round");
    await page.goto(computedUrl);

    const error = await pageObject.getError();

    expect(error).toBeDefined();
  });

  test.afterEach(async () => {
    await pageObject.close();
  });
});
