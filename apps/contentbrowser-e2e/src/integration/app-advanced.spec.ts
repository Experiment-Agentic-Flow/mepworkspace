/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { ClassNames } from '../support/class-constants';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Content Browser advanced tests', () => {
  let pageObject: AppPage;
  let accessToken: string;

  const initialColor = 'rgba(0, 0, 0, 0)';
  const selectColor = 'rgb(0, 95, 158)';

  test.beforeAll(async ({ environment, url }) => {
    await AzureConfigProvider.SetPlaywrightCredeantials(environment);
    pageObject = new AppPage(environment, url);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken);
    await pageObject.navigateToUrl(computedUrl);
    await pageObject.navigateByButtonsText(['Discipline', 'Piping', 'Valves', 'Balancing Valve']);
  });

  test('Test if place button is enabled when selecting an entity', async () => {
    await pageObject.clickEntityListEntry(0);
    const placeButton = await pageObject.getPlaceButton();

    await expect(placeButton).not.toHaveClass(ClassNames.disabledClass);
  });

  test('Test if 3D and Image buttons are enabled when selecting an entity', async () => {
    await pageObject.clickEntityListEntry(0);
    const geometry3DButton = await pageObject.get3DButton();
    const imageButton = await pageObject.getImageButton();

    await expect(geometry3DButton).not.toHaveClass(ClassNames.disabledClass);
    await expect(imageButton).not.toHaveClass(ClassNames.disabledClass);
  });

  test('Test if clear button for filters is working', async () => {
    const selectedFilter = await pageObject.makeFilterSelection('Diameter', 1);

    await expect(selectedFilter).not.toHaveClass(ClassNames.emptyFilter);

    await (await pageObject.getFilterClearButton()).click();

    await expect(selectedFilter).toHaveClass(ClassNames.emptyFilter);
  });

  test('Test if reset button is disabled when no filter is selected', async () => {
    const resetButton = await pageObject.getResetButton();

    await expect(resetButton).toBeDisabled();
  });

  test('Test if reset button is working when a filter is selected', async () => {
    const selectedFilter = await pageObject.makeFilterSelection('Manufacturers', 1);
    const resetButton = await pageObject.getResetButton();

    await expect(resetButton).toBeEnabled();
    await expect(selectedFilter).not.toHaveClass(ClassNames.emptyFilter);

    await resetButton.click();

    await expect(selectedFilter).toHaveClass(ClassNames.emptyFilter);
    await expect(resetButton).toBeDisabled();
  });

  test('Test if tab is working for filters', async () => {
    const firstSelectionFilter = await pageObject.getFilterByIndex(0);
    await firstSelectionFilter.click();

    await expect(firstSelectionFilter).toHaveClass(ClassNames.dropDownActiveClass);

    await pageObject.pressKey('Tab');
    const secondSelectionFilter = await pageObject.getFilterByIndex(1);

    await expect(secondSelectionFilter).toHaveClass(ClassNames.dropDownActiveClass);
    await expect(firstSelectionFilter).not.toHaveClass(ClassNames.dropDownActiveClass);
  });

  test('Test if selecting an entity makes the background blue ', async () => {
    const firstEntityListEntry = await pageObject.getEntityListEntry(0);
    await firstEntityListEntry.click();

    const backgroundColor = await pageObject.getCssProperty(firstEntityListEntry, 'background-color');

    expect(backgroundColor).toBe(selectColor);
  });

  test('Test if deselecting an entity makes the background default color ', async () => {
    const firstEntityListEntry = await pageObject.getEntityListEntry(0);
    await pageObject.selectAndDeselectItem(firstEntityListEntry);

    const backgroundColor = await pageObject.getCssProperty(firstEntityListEntry, 'background-color');

    expect(backgroundColor).not.toBe(selectColor);
  });

  test('Test if hovering over an entity makes the background blue ', async () => {
    const firstEntityListEntry = await pageObject.getEntityListEntry(0);
    await firstEntityListEntry.hover();

    const backgroundColor = await pageObject.getCssProperty(firstEntityListEntry, 'background-color');

    expect(backgroundColor).not.toBe(initialColor);
  });

  test('Test if searching for a filter is working', async () => {
    const selectedFilter = await pageObject.getFilterByName('Manufacturers');
    await selectedFilter.click();
    const selectedFilterInput = pageObject.getSelectionFilterInput(selectedFilter);

    await selectedFilterInput.fill('trimble');

    await pageObject.waitForFiltersInputToLoad();

    const filterElements = await pageObject.getFilterActiveElements();
    const filterElementsCount = await filterElements.count();

    for (let i = 0; i < filterElementsCount; i++) {
      const filterElement = filterElements.nth(i);
      const currentActiveFilterValue = await pageObject.getFilterActiveElementValue(filterElement);
      expect(currentActiveFilterValue.toLocaleLowerCase()).toContain('trimble');
    }
  });

  test('Test if searching a non existing filter gives no result', async () => {
    const selectedFilter = await pageObject.getFilterByName('Diameter');
    await selectedFilter.click();
    const selectedFilterInput = pageObject.getSelectionFilterInput(selectedFilter);

    await selectedFilterInput.fill('random');

    await expect(selectedFilter).toHaveClass(ClassNames.redMargins);
    expect(selectedFilterInput).not.toHaveProperty('aria-activedescendant');
  });

  test('Test if multiple manufacturers can be selected', async () => {
    const filter = await pageObject.makeFilterSelection('Manufacturers', 2);
    const noOfSelectedElements = await pageObject.getAllSelectedFiltersElements(filter).count();

    expect(noOfSelectedElements).toBe(2);
  });

  [{ useSmallDesign: true }, { useSmallDesign: false }].forEach((testCase) =>
    test(`Test if filter functionality is working when using small design is ${testCase.useSmallDesign}`, async ({
      page,
    }) => {
      if (testCase.useSmallDesign) {
        page.setViewportSize({ width: 990, height: 650 });
        const filterButton = await pageObject.getFilterButton();
        await filterButton.click();
      }
      const firstSelectedFilter = await pageObject.makeFilterSelection('Product Series', 1);
      const secondSelectedFilter = await pageObject.makeFilterSelection('Diameter', 1);

      const entityListEntries = await pageObject.getEntityListEntries();
      const noOfEntries = await entityListEntries.count();

      for (let i = 0; i < noOfEntries; i++) {
        const currentEntity = entityListEntries.nth(i);

        const firstFilterEntryValue = await pageObject.getEntityListPropertyByName(currentEntity, 'Product Series');
        const secondFilterEntryValue = await pageObject.getEntityListPropertyByName(currentEntity, 'Diameter');

        const firstInputValue = await pageObject.getSelectionFilterInputValue(firstSelectedFilter);
        const secondInputValue = await pageObject.getSelectionFilterInputValue(secondSelectedFilter);

        expect(firstFilterEntryValue).toBe(` ${firstInputValue} `);
        expect(secondFilterEntryValue).toBe(` ${secondInputValue} `);
      }
    })
  );

  test('Test if filters are still set after window resize', async ({ page }) => {
    const firstSelectedFilter = await pageObject.makeFilterSelection('Product Series', 1);
    const secondSelectedFilter = await pageObject.makeFilterSelection('Diameter', 1);

    const standardDesignFirstInputValue = await pageObject.getSelectionFilterInputValue(firstSelectedFilter);
    const standardDesignsecondInputValue = await pageObject.getSelectionFilterInputValue(secondSelectedFilter);

    page.setViewportSize({ width: 990, height: 650 });
    const filterButton = await pageObject.getFilterButton();
    await filterButton.click();

    const smallDesignFirstInputValue = await pageObject.getSelectionFilterInputValue(firstSelectedFilter);
    const smallDesignsecondInputValue = await pageObject.getSelectionFilterInputValue(secondSelectedFilter);

    expect(standardDesignFirstInputValue).toBe(smallDesignFirstInputValue);
    expect(standardDesignsecondInputValue).toBe(smallDesignsecondInputValue);
  });

  test('Test if 3DViewer and Image content exists when selecting an entity', async () => {
    await pageObject.clickEntityListEntry(0);
    const web3DViewer = await pageObject.getWeb3DViewer();

    expect(web3DViewer).toBeDefined();

    const imageButton = await pageObject.getImageButton();
    await imageButton.click();
    const image = await pageObject.getImage();
    const src = await image.getAttribute('src');

    expect(src.length).toBeGreaterThan(0);
  });

  test.afterEach(async () => {
    await pageObject.close();
  });
});
