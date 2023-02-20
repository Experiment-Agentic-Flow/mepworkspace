/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';

test.describe('Advanced Selection Table tests: ', () => {
  let pageObject: AppPage;
  const sleepTime_500ms = 500;

  test.beforeAll(async () => {
    pageObject = new AppPage();
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl();
    await pageObject.navigateTo(computedUrl);
  });

  test('Check that the Select dropdown icon is visible on page and clickable', async () => {
    const iconSelect = await pageObject.getSelectDropDownIcon();
    expect(iconSelect).toBeVisible;
    expect(iconSelect).toBeEnabled;
  });

  test('Check that when Select icon is clicked repeatedly, the dropdown menu appears/disappears', async () => {
    const selectSelect = await pageObject.getSelectDropDownIcon();
    const checkSelectDropDown_Invisible = await pageObject.getSelectDropDownMenu_Invisible();
    expect(checkSelectDropDown_Invisible).toBeVisible;

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    const checkSelectDropDown_Visible = await pageObject.getSelectDropDownMenu_Visible();
    expect(checkSelectDropDown_Visible).toBeVisible;
    expect(checkSelectDropDown_Invisible).not.toBeVisible;

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    expect(checkSelectDropDown_Visible).not.toBeVisible;
    expect(checkSelectDropDown_Invisible).toBeVisible;

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    expect(checkSelectDropDown_Visible).toBeVisible;
    expect(checkSelectDropDown_Invisible).not.toBeVisible;

    await selectSelect.click();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    expect(checkSelectDropDown_Visible).not.toBeVisible;
    expect(checkSelectDropDown_Invisible).toBeVisible;
  });

  test('Check that the Select dropdown menu has four options', async () => {
    const elements = await SelectDropDown_CountOptions(pageObject);
    expect(elements.length).toBe(4);
    
    const listItems = ['System(s) of selected elements', 'Selected elements', 'Current view', 'Entire model'];

    for (let i = 0; i < elements.length; i++) {
      await elements[i]
        .textContent()
        .then(function (text) {
          expect(text).toBe(listItems[i]);
        });
    }
  });

  test('Check that the Select dropdown menu does not have empty items', async () => {
    const elements = await SelectDropDown_CountOptions(pageObject);

    for (let i = 0; i < elements.length; i++) {
      await elements[i]
        .textContent()
        .then(function (text) {
          expect(text).not.toBe(pageObject.stringEmpty);
        });
    }
  });

  test('Check that all Select dropdown menu options can be selected one by one', async () => {
    const selectSelect = await pageObject.getSelectDropDownIcon();
    const selectDropDownOptions = await pageObject.getSelectDropDownMenu_Options();

    for (let i = 0; i < selectDropDownOptions.length; i++) {
      await selectSelect.click();
      await pageObject.page.waitForTimeout(sleepTime_500ms);
      await selectDropDownOptions[i].click();

      const checkSelect = await pageObject.getSelectText();
      const check_Select = 'Select';
      expect(await checkSelect.innerText()).toBe(check_Select);
    }
  });

  test('Check that the Select dropdown menu options can be hovered over', async () => {
    const selectSelect = await pageObject.getSelectDropDownIcon();
    await selectSelect.click();
    const index = await pageObject.getSelectDropDownMenu_Options();
    const listItems = ['System(s) of selected elements', 'Selected elements', 'Current view', 'Entire model'];

    for (let i = 0; i < index.length; i++) {
      await index[i].hover;
      await index[i]
        .textContent()
        .then(function (text) {
          expect(text).toBe(listItems[i]);
        });
    }
  });

  test.afterEach(async () => {
    await pageObject.page.close();
  });
});

async function SelectDropDown_CountOptions(page: AppPage) {
  const selectSelect = await page.getSelectDropDownIcon();
  await selectSelect.click();
  
  const count = await page.getSelectDropDownMenu_Options();
  return count;
}