/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { ClassNames } from '../support/class-constants';

test.describe('Element Selector advanced tests', () => {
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
    const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode,null,null,null,'Round');
    await pageObject.navigateToUrl(computedUrl);
  });

  test('Test should check if the page is running', async ({ page }) => {
    expect(page.url()).toContain(localhost);
  });

  test('Test if selection of another filter is working', async () => {
    const noOfPropertiesBeforeFiltering = await pageObject.getNoOfProperties();

    const fittingsFilter = await pageObject.getFilter(pageObject.fittingId);
    await fittingsFilter.click();

    await pageObject.selectFilterItemByName(pageObject.createExactMatch('Tee'));

    const noOfPropertiesAfterFiltering = await pageObject.getNoOfProperties();

    expect(noOfPropertiesAfterFiltering).toBeGreaterThan(noOfPropertiesBeforeFiltering);
  });

  test('Test if searching for an existing fitting is working', async () => {
    const noOfPropertiesBeforeFiltering = await pageObject.getNoOfProperties();

    const fittingsFilter = await pageObject.getFilter(pageObject.fittingId);
    await fittingsFilter.click();

    const filterInput = await pageObject.getFilterInput(pageObject.fittingId);
    await filterInput.fill('tee');

    const filterItems = await pageObject.getAllFilterItems();

    for (let i = 0; i < (await filterItems.count()); i++) {
      const currentFilterItem = filterItems.nth(i);
      expect((await currentFilterItem.textContent()).toLowerCase()).toContain('tee');
    }

    await pageObject.pressKey('Enter');
    const noOfPropertiesAfterFiltering = await pageObject.getNoOfProperties();

    expect((await filterInput.inputValue()).toLowerCase()).toContain('tee');
    expect(noOfPropertiesAfterFiltering).toBeGreaterThan(noOfPropertiesBeforeFiltering);
  });

  test('Test if searching for a wrong fitting gives no result and x button delets input', async () => {
    const fittingsFilter = await pageObject.getFilter(pageObject.fittingId);
    await fittingsFilter.click();

    const filterInput = await pageObject.getFilterInput(pageObject.fittingId);
    await filterInput.fill('wrong');

    const selectBox = await pageObject.getFittingsSelectBox();

    await expect(selectBox).toHaveClass(ClassNames.redMarginsClass);

    await pageObject.clickFittingsClearButton();
    const filterItems = await pageObject.getAllFilterItems();

    await expect(selectBox).not.toHaveClass(ClassNames.redMarginsClass);
    expect(await filterInput.textContent()).toEqual('');
    expect(await filterItems.count()).toBeGreaterThan(0);
  });

  test('Test if searching for a wrong property set the red borders and the correct placeholder text', async () => {
    pageObject.selectFirstProductLineFromManufacturer('Trimble Generic');

    const firstProductLine = await pageObject.getProductLine(0);
    await firstProductLine.click();

    const firstPropertyInput = await pageObject.getPropertyTextboxInput(0);
    await firstPropertyInput.fill('Q');

    await pageObject.pressKey('Enter');

    const selectPropertyTextBox = await pageObject.getPropertyTextbox(0);
    await expect(selectPropertyTextBox).toHaveClass(ClassNames.redBorderClass);

    const placeholderMessage = await pageObject.getPlaceholderText(0);
    expect(await placeholderMessage.textContent()).toEqual('No results');
  });

  test('Test if changing the fittings filter will reset the properties and will set the correct placeholder text', async ({page}) => {
    const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode, null, null, 'Sheet Metal');
    page.goto(computedUrl);

    const firstProductLine = await pageObject.getProductLine(0);
    await firstProductLine.click();

    const firstProductLineSubcategory = await pageObject.getProductLineSubcategory(0);
    await firstProductLineSubcategory.click();

    const noOfProps = await pageObject.getNoOfProperties();
    for (let i = 0; i < noOfProps; i++) {
      const properties = await pageObject.getAllPropertiesListElements(i);
      const firstProperty = properties.nth(0);
      await firstProperty.click();
    }

    const fittingsFilter = await pageObject.getFilter(pageObject.fittingId);
    await fittingsFilter.click();
    await pageObject.selectFilterItemByName(pageObject.createExactMatch('Tee'));

    const noOfProperties = await pageObject.getNoOfProperties();
    for (let i = 0; i < noOfProperties; i++) {
      const selectPropertyTextBox = await pageObject.getPropertyTextbox(i);
      await expect(selectPropertyTextBox).not.toHaveClass(ClassNames.redBorderClass);

      const placeholderMessage = await pageObject.getPlaceholderText(i);
      expect(await placeholderMessage.textContent()).toEqual('No product line selected');
    }
  });

  test('Test if searching for a product line is working', async () => {
    const productLineInput = pageObject.getProductLineInput();
    await productLineInput.fill('copper');
    await pageObject.pressKey('Enter');

    const productLineItems = await pageObject.getProductLineItems();

    for (let i = 0; i < (await productLineItems.count()); i++) {
      const productLine = productLineItems.nth(i);
      expect((await productLine.textContent()).toLowerCase()).toContain('copper');
    }
  });

  test('Test if searching for a property is working', async () => {
    const firstProductLine = await pageObject.getProductLine(0);
    await firstProductLine.click();

    const firstProductLineSubcategory = await pageObject.getProductLineSubcategory(0);
    await firstProductLineSubcategory.click();

    const propertyInput = await pageObject.getPropertyTextboxInput(0);
    await propertyInput.fill('bend');
    await pageObject.pressKey('Enter');

    const properties = await pageObject.getAllPropertiesListElements(0);

    for (let i = 0; i < (await properties.count()); i++) {
      const property = properties.nth(i);
      expect((await property.textContent()).toLowerCase()).toContain('bend');
    }
  });

  test('Test if selecting a product line sets the product line input', async () => {
    const firstProductLine = await pageObject.getProductLine(0);
    await firstProductLine.click();

    const firstProductLineSubcategory = await pageObject.getProductLineSubcategory(0);
    await firstProductLineSubcategory.click();

    const productLineInput = pageObject.getProductLineInput();
    expect(await productLineInput.inputValue()).toEqual(await firstProductLineSubcategory.textContent());
  });

  test('Test if deselecting a product line subcategory resets other lists and empties input', async () => {
    const firstProductLine = await pageObject.getProductLine(0);
    await firstProductLine.click();

    const firstProductLineSubcategory = await pageObject.getProductLineSubcategory(0);
    await pageObject.selectAndDeselect(firstProductLineSubcategory);

    const firstPropertyList = await pageObject.getPropertiesList(0);
    const placeButton =  await pageObject.getPlaceButton();

    await expect(firstPropertyList).toHaveClass(ClassNames.emptyListClass);
    expect((await pageObject.getProductLineInputValue()).toLowerCase()).toEqual('');
    await expect(placeButton).toBeDisabled();
  });

  test('Test if selecting and deselecting a product line keeps the properties columns populated', async () => {
    const firstProductLine = await pageObject.getProductLine(0);
    await firstProductLine.click();

    const firstProductLineSubcategory = await pageObject.getProductLineSubcategory(0);
    await firstProductLineSubcategory.click();

    await firstProductLine.click();

    const properties = await pageObject.getAllPropertiesListElements(0);

    expect(await properties.count()).toBeGreaterThan(0);
  });

  test('Test if enabled/disabled properties filtering is working for the columns', async () => {
    const firstProductLine = await pageObject.getProductLine(0);
    await firstProductLine.click();

    const firstProductLineSubcategory = await pageObject.getProductLineSubcategory(0);
    await firstProductLineSubcategory.click();

    await pageObject.selectFirstPropertyOfColumn(1);

    const disabledProperties = await pageObject.getDisabledPropertiesListElements(0);
    const enabledProperties = await pageObject.getEnabledPropertiesListElements(0);

    expect(await enabledProperties.count()).toBeGreaterThan(0);
    expect(await disabledProperties.count()).toBeGreaterThan(0);

    await pageObject.selectFirstPropertyOfColumn(1);

    expect(await enabledProperties.count()).toBeGreaterThan(0);
    expect(await disabledProperties.count()).toBe(0);
  });

  test('Test if the soft selection is working', async () => {
    const fittingsFilter = await pageObject.getFilter(pageObject.fittingId);
    await fittingsFilter.click();
    await pageObject.selectFilterItemByName(pageObject.createExactMatch('Connection piece'));

    const noOfProperties = await pageObject.getNoOfProperties();
    await pageObject.selectProperties(noOfProperties - 1);

    const finalProperty = await pageObject.getFirstEnabledPropertyOfColumn(noOfProperties - 1);

    await expect(finalProperty).toHaveClass(ClassNames.softSelectionClass);
  });

  test('Test if TAB is working for buttons', async () => {
    const noOfProperties = await pageObject.getNoOfProperties();
    await pageObject.selectProperties(noOfProperties);

    const placeButton = await pageObject.getPlaceButton();
    const closeButton = await pageObject.getCloseButton();

    await pageObject.pressKey('Tab');
    await expect(placeButton).toHaveClass(ClassNames.focusedClass);

    await pageObject.pressKey('Tab');
    await expect(closeButton).toHaveClass(ClassNames.focusedClass);
  });

  test(`Test place button active status when common properties is empty`, async ({ page }) => {
    const computedUrl = pageObject.computeUrl(
      accessToken,
      null,
      fittingsOpenMode,
      null,
      null,
      'Sheet Metal',
      'Rectangular',
      null
    );
    page.goto(computedUrl);

    const placeButton = await pageObject.getPlaceButton();

    await expect(placeButton).toBeDisabled();

    pageObject.selectFirstProductLineFromManufacturer('Trimble Generic');

    const noOfProps = await pageObject.getNoOfProperties();
    for (let i = 0; i < noOfProps; i++) {
      const properties = await pageObject.getAllPropertiesListElements(i);
      const firstProperty = properties.nth(0);
      await firstProperty.click();
    }

    await expect(placeButton).not.toBeDisabled();
  });

  [
    { shape: 'Rectangular', fitting: 'Saddle', noOfProps: 3 },
    { shape: 'Rectangular', fitting: 'Tee', noOfProps: 5 },
    { shape: 'Rectangular - Round', fitting: 'Reducer', noOfProps: 4 },
  ].forEach((args) =>
    test(`Test ${args.fitting} from ${args.shape} from Sheet Metal discipline `, async ({ page }) => {
      const computedUrl = pageObject.computeUrl(accessToken, null, fittingsOpenMode, null, null, 'Sheet Metal');
      page.goto(computedUrl);

      const shapeFilter = await pageObject.getFilter(pageObject.shapeId);
      await shapeFilter.click();
      await pageObject.selectFilterItemByName(pageObject.createExactMatch(args.shape));

      const fittingsFilter = await pageObject.getFilter(pageObject.fittingId);
      await fittingsFilter.click();
      await pageObject.selectFilterItemByName(pageObject.createExactMatch(args.fitting));

      await pageObject.selectFirstProductLineFromManufacturer('Air Spiralo');

      const noOfProps = await pageObject.getNoOfProperties();
      expect(noOfProps).toBe(args.noOfProps);

      for (let i = 0; i < noOfProps; i++) {
        const properties = await pageObject.getAllPropertiesListElements(i);
        expect(await properties.count()).toBeGreaterThan(0);
      }
    })
  );

  test.afterEach(async () => {
    await pageObject.close();
  });
});
