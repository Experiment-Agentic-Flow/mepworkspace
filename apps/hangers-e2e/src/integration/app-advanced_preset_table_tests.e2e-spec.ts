/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
import { browser, logging } from 'protractor';

describe('Advanced Preset Table tests: ', () => {
  const page = new AppPage();
  const browserWaitHelper = new BrowserWaitHelper();
  const sleepTime_500ms = 500;

  beforeEach(async () => {
    await page.navigateTo();
    browser.manage().window().maximize();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime_500ms);
  });

  // 'Please select...' placeholder dropdown menu tests

  it('Check that the "Please select..." placeholder is present on the DOM', async () => {
    const checkPleaseSelectVisible = page.getPleaseSelectVisible();
    await browserWaitHelper.verifyElementPresence(checkPleaseSelectVisible);
    await browserWaitHelper.verifyElementInvisibility(checkPleaseSelectVisible);
  });

  it('Check that the Preset dropdown icon is visible on page and clickable', async () => {
    const iconSelect = page.getPleaseSelectDropDownIcon();
    await browserWaitHelper.verifyElementVisibility(iconSelect);
    await browserWaitHelper.waitForElementToBeClickable(iconSelect);
  });

  it('Check that when Preset dropdown icon is clicked repeatedly, the dropdown menu appears/disappears', async () => {
    const selectSelect = page.getPleaseSelectDropDownIcon();
    const checkPleaseSelectDropDown_Visible = page.getPleaseSelectDropDownMenu_Visible();
    const checkPleaseSelectDropDown_Invisible = page.getPleaseSelectDropDownMenu_Invisible();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementToNotBePresent(checkPleaseSelectDropDown_Visible);
    await browserWaitHelper.verifyElementToNotBePresent(checkPleaseSelectDropDown_Invisible);

    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementVisibility(checkPleaseSelectDropDown_Visible);

    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementPresence(checkPleaseSelectDropDown_Invisible);

    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementVisibility(checkPleaseSelectDropDown_Visible);

    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementPresence(checkPleaseSelectDropDown_Invisible);
  });

  it('Check that the Preset dropdown menu has three options', async () => {
    const selectSelect = page.getPleaseSelectDropDownIcon();
    await selectSelect.click();
    const countPleaseSelectDropDownMenu_Options = page.getPleaseSelectDropDownMenu_Options();
    const index = await countPleaseSelectDropDownMenu_Options.count();
    expect(index).toBe(3);

    const listItems = ['DIN EN 10220', 'DIN EN 1057', 'PVC-U, DIN 8062'];

    for (let i = 0; i < index; i++) {
      await page
        .getPleaseSelectDropDownMenu_Options()
        .get(i)
        .getText()
        .then(function (text) {
          expect(text).toBe(listItems[i]);
        });
    }
  });

  it('Check that the Preset dropdown menu does not have empty items', async () => {
    const selectSelect = page.getPleaseSelectDropDownIcon();
    await selectSelect.click();
    const index = await page.getPleaseSelectDropDownMenu_Options().count();

    for (let i = 0; i < index; i++) {
      expect(await page.getPleaseSelectDropDownMenu_Options().get(i).getText()).not.toEqual(page.stringEmpty);
    }
  });

  it('Check that all Preset dropdown menu options can be selected one by one', async () => {
    const selectSelect = page.getPleaseSelectDropDownIcon();
    const countSelectDropDownMenu_Options = page.getPleaseSelectDropDownMenu_Options();
    const checkPleaseSelectVisible = page.getPleaseSelectVisible();

    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    await countSelectDropDownMenu_Options.first().click();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementPresence(checkPleaseSelectVisible);

    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    await countSelectDropDownMenu_Options.get(1).click();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementPresence(checkPleaseSelectVisible);

    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    countSelectDropDownMenu_Options.get(2).click();
    await browser.driver.sleep(sleepTime_500ms);
    await browserWaitHelper.verifyElementPresence(checkPleaseSelectVisible);
  });

  afterEach(async () => {
    // Assert that there are no errors emitted from the browser
    const logs = await browser.manage().logs().get(logging.Type.BROWSER);
    expect(logs).not.toContain(
      jasmine.objectContaining({
        level: logging.Level.SEVERE,
      } as logging.Entry)
    );
  });
});
