/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, Locator } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';

test.describe('Advanced Preset Table tests: ', () => {
  let pageObject: AppPage;
  const sleepTime_500ms = 500;
  const isPresent = async () => {
    try {
      const checkLocatorPresent = await pageObject.page.waitForSelector('.dx-datagrid-rowsview.dx-datagrid-nowrap.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated', { state: 'visible' });
      console.log(checkLocatorPresent !== null);
      return checkLocatorPresent !== null;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  test.beforeAll(async () => {
    pageObject = new AppPage();
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl();
    await pageObject.navigateTo(computedUrl);
  });

  // 'Please select...' placeholder dropdown menu tests
  test('Check that the "Please select..." placeholder is present on the DOM', async () => {
    const checkPleaseSelectPresent = await pageObject.getPresetPresent();
    expect(checkPleaseSelectPresent).not.toBeNull;
  });

  test('Check that the Preset dropdown icon is visible on page and clickable', async () => {
    const iconSelect = await pageObject.getPresetDropDownIcon();
    expect(iconSelect).toBeVisible;
  });
  
  test('Check that when Preset dropdown icon is clicked repeatedly, the dropdown menu appears/disappears', async () => {
    const selectSelect = await pageObject.getPresetDropDownIcon();

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    // Check that the dropdown is visible
    const dropdown = await pageObject.page.waitForSelector('.dx-overlay-wrapper');
    const isVisible = await dropdown.isVisible();
    expect(isVisible).toBeTruthy();

    // Click the dropdown icon again
    await selectSelect.click();

    // Check that the dropdown is not visible anymore
    await dropdown.waitForElementState('hidden');
    const isHidden = await dropdown.isHidden();
    expect(isHidden).toBeTruthy();

  });

  test('Check that the Preset dropdown menu has three options', async () => {
    const selectSelect = await pageObject.getPresetDropDownIcon();
    await selectSelect.click();

    const countPleaseSelectDropDownMenu_Options = await pageObject.getPresetDropDownMenu_Options();
    const index = await countPleaseSelectDropDownMenu_Options.length;

    expect(index).toBe(3);
    const listItems = ['DIN EN 10220', 'DIN EN 1057', 'PVC-U, DIN 8062'];

    for (let i = 0; i < index; i++) {
      await countPleaseSelectDropDownMenu_Options[i]
        .textContent()
        .then(function (text) {
          expect(text).toBe(listItems[i]);
        });
    }
  });

  test('Check that the Preset dropdown menu does not have empty items', async () => {
    const selectSelect = await pageObject.getPresetDropDownIcon();
    await selectSelect.click();
    const countPleaseSelectDropDownMenu_Options = await pageObject.getPresetDropDownMenu_Options();
    const index = await countPleaseSelectDropDownMenu_Options.length;

    for (let i = 0; i < index; i++) {
      expect(await countPleaseSelectDropDownMenu_Options[i].textContent()).not.toEqual("");
    }
  });

  test('Check that all Preset dropdown menu options can be selected one by one', async () => {
    const selectSelect = await pageObject.getPresetDropDownIcon();
    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    const countSelectDropDownMenu_Options = await pageObject.getPresetDropDownMenu_Options();
    const checkPleaseSelectPresent = await pageObject.getPresetPresent();

    for (let i = 0; i < countSelectDropDownMenu_Options.length; i++) {
      await countSelectDropDownMenu_Options[i].click();

      const check_Select = 'Please select...';
      expect(checkPleaseSelectPresent).toBe(check_Select);

      await selectSelect.click();
      await pageObject.page.waitForTimeout(sleepTime_500ms);
    }
  
    //Check the values of the Preset table options
    await countSelectDropDownMenu_Options[1].click();

    const checkPresetSecondOption = await pageObject.getPresetSelectedOptions();
    const check_PresetSelectedSecondOption = ['false', 'true', 'false'];
    expect(await checkPresetSecondOption).toEqual(check_PresetSelectedSecondOption);

    const checkPresetSecondOptionID = await pageObject.getHiddenValue();
    const check_PresetSecondOptionID = '5fca0b620737f008b936afb3';
    expect(await checkPresetSecondOptionID).toEqual(check_PresetSecondOptionID);
    /////

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    //Check the values of the Preset table options
    await countSelectDropDownMenu_Options[2].click();

    const checkPresetThirdOption = await pageObject.getPresetSelectedOptions();
    const check_PresetSelectedThirdOption = ['false', 'false', 'true'];
    expect(await checkPresetThirdOption).toEqual(check_PresetSelectedThirdOption);

    const checkPresetThirdOptionID = await pageObject.getHiddenValue();
    const check_PresetThirdOptionID = '5fca0b620737f008b936afb4';
    expect(await checkPresetThirdOptionID).toEqual(check_PresetThirdOptionID);
    /////

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    //Check the values of the Preset table options
    await countSelectDropDownMenu_Options[0].click();

    const checkPresetFirstOption = await pageObject.getPresetSelectedOptions();
    const check_PresetSelectedFirstOption = ['true', 'false', 'false'];
    expect(await checkPresetFirstOption).toEqual(check_PresetSelectedFirstOption);

    const checkPresetFirstOptionID = await pageObject.getHiddenValue();
    const check_PresetFirstOptionID = '5fca0b620737f008b936afb2';
    expect(await checkPresetFirstOptionID).toEqual(check_PresetFirstOptionID);
    /////
  });

  test('Check that the Preset dropdown menu options can be hovered over', async () => {
    const selectSelect = await pageObject.getPresetDropDownIcon();
    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    const countSelectDropDownMenu_Options = await pageObject.getPresetDropDownMenu_Options();
    const listItems = ['DIN EN 10220', 'DIN EN 1057', 'PVC-U, DIN 8062'];


    for (let i = 0; i < countSelectDropDownMenu_Options.length; i++) {
      await countSelectDropDownMenu_Options[i].hover();
      await pageObject.page.waitForTimeout(sleepTime_500ms);
      expect(await countSelectDropDownMenu_Options[i].textContent()).toBe(listItems[i]);
    }
  });

  test('Check that the values in the Preset table are correct ', async () => {
    const selectSelect = await pageObject.getPresetDropDownIcon();
    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    const countSelectDropDownMenu_Options = await pageObject.getPresetDropDownMenu_Options();
    
    await pageObject.page.waitForFunction(isPresent, { timeout: 60000, polling: 'raf' });

    /// DIN EN 10220
    /// Diameter & Maximal distance between hangers values
    await countSelectDropDownMenu_Options[0].click();

    let checkPresetTableDiameterValues = await pageObject.getPresetTableDiameterValues();
    let checkPresetMaximalDistanceValues = await pageObject.getPresetTableMaximalDistanceValues();
    await checkTableValues(checkPresetTableDiameterValues, [0, 6, 9], ['10.20', '17.20', '20.00']);
    await checkTableValues(checkPresetMaximalDistanceValues, [0, 6, 9], ['1.50', '2.25', '2.25']);
    /////

    ///// DIN EN 1057
    ///// Diameter & Maximal distance between hangers values
    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    await countSelectDropDownMenu_Options[1].click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    checkPresetTableDiameterValues = await pageObject.getPresetTableDiameterValues();
    checkPresetMaximalDistanceValues = await pageObject.getPresetTableMaximalDistanceValues();
    await checkTableValues(checkPresetTableDiameterValues, [0, 6, 9], ['6.00', '16.00', '28.00']);
    await checkTableValues(checkPresetMaximalDistanceValues, [0, 6, 9], ['1.00', '1.25', '2.25']);
    /////

    ///// PVC-U, DIN 8062
    ///// Diameter & Maximal distance between hangers values
    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    await countSelectDropDownMenu_Options[2].click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    checkPresetTableDiameterValues = await pageObject.getPresetTableDiameterValues();
    checkPresetMaximalDistanceValues = await pageObject.getPresetTableMaximalDistanceValues();
    await checkTableValues(checkPresetTableDiameterValues, [0, 6, 9], ['50.00', '160.00', '225.00']);
    await checkTableValues(checkPresetMaximalDistanceValues, [0, 6, 9], ['0.50', '1.80', '2.30']);
    /////
  });

  test('Check that the scroll in the Preset table works and that the last values are correct ', async () => {
    const selectSelect = await pageObject.getPresetDropDownIcon();
    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    const countSelectDropDownMenu_Options = await pageObject.getPresetDropDownMenu_Options();

    await pageObject.page.waitForFunction(isPresent, { timeout: 60000, polling: 'raf' });

    await countSelectDropDownMenu_Options[0].click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    const scrollable = await pageObject.page.$('.dx-datagrid-rowsview.dx-datagrid-nowrap.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated .dx-scrollable-content tr:nth-child(18)');
    await scrollable.scrollIntoViewIfNeeded();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    // await pageObject.page.mouse.wheel(0, 1000);

    const checkPresetTableDiameterValues = await pageObject.getPresetTableDiameterValues();
    const checkPresetMaximalDistanceValues = await pageObject.getPresetTableMaximalDistanceValues();
    
    ///// DIN EN 10220
    ///// Diameter & Maximal distance between hangers values
    const check19thDiameterElement = await checkPresetTableDiameterValues.nth(8);
    const check19thMaximalDistanceElement = await checkPresetMaximalDistanceValues.nth(8);
    await scrollAndCheckValue(
      check19thDiameterElement,
      sleepTime_500ms,
      check19thMaximalDistanceElement,
      '33.70',
      '3.50',
      pageObject
    );

    await check19thDiameterElement.hover();
    await pageObject.page.mouse.wheel(0, 10000);

    const check39thDiameterElement = await checkPresetTableDiameterValues.nth(8);
    const check39thMaximalDistanceElement = await checkPresetMaximalDistanceValues.nth(8);
    await scrollAndCheckValue(
      check39thDiameterElement,
      sleepTime_500ms,
      check39thMaximalDistanceElement,
      '127.00',
      '6.00', 
      pageObject
    );

    await check39thDiameterElement.hover();
    await pageObject.page.mouse.wheel(0, 10000);

    const lastLastDiameterElement = await checkPresetTableDiameterValues.nth(11);
    const lastLastMaximalDistanceElement = await checkPresetMaximalDistanceValues.nth(11);
    await scrollAndCheckValue(
      lastLastDiameterElement,
      sleepTime_500ms,
      lastLastMaximalDistanceElement,
      '610.00',
      '6.00',
      pageObject
    );

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    await countSelectDropDownMenu_Options[1].click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    ///// DIN EN 1057
    ///// Diameter & Maximal distance between hangers values;
    const check23rdDiameterElement = await checkPresetTableDiameterValues.nth(8);
    const check23rdMaximalDistanceElement = await checkPresetMaximalDistanceValues.nth(8);
    await scrollAndCheckValue(
      check23rdDiameterElement,
      sleepTime_500ms,
      check23rdMaximalDistanceElement,
      '267.00',
      '5.00',
      pageObject
    );

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    await countSelectDropDownMenu_Options[2].click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);

    ///// PVC-U, DIN 8062
    ///// Diameter & Maximal distance between hangers values
    const check13thDiameterElement = await checkPresetTableDiameterValues.nth(12);
    const check13thMaximalDistanceElement = await checkPresetMaximalDistanceValues.nth(12);
    await scrollAndCheckValue(
      check13thDiameterElement,
      sleepTime_500ms,
      check13thMaximalDistanceElement,
      '315.00',
      '2.60',
      pageObject
    );
  });


});

async function checkTableValues(table: Locator, indexes: number[], expectedValues: string[]) {
  for (let i = 0; i < indexes.length; i++) {
    expect(await table.nth(indexes[i]).textContent()).toBe(expectedValues[i]);
  }
}

async function scrollAndCheckValue(
  diameterValue: Locator,
  sleepTime_500ms: number,
  maximalDistanceElement: Locator,
  expectedDiameter: string,
  expectedDistance: string,
  pageObject: AppPage
) {
  diameterValue.scrollIntoViewIfNeeded({ timeout: 10000 });
  await pageObject.page.waitForTimeout(sleepTime_500ms);
  expect(await diameterValue.textContent()).toBe(expectedDiameter);
  expect(await maximalDistanceElement.textContent()).toBe(expectedDistance);
}