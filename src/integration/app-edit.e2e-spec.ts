/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

describe('Product Selector Edit - valve category', () => {
  let page: AppPage;
  const browserWaitHelper = new BrowserWaitHelper();
  const valveTrimbleId = '67cf5854-fbb8-408d-9409-9f7ed9f4a917';
  const sleepTime = 500;

  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo(undefined, valveTrimbleId);
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Should check that the selected item is visible', async () => {
    const selectedRowItem = page.getSelectedProductRow().get(0);
    await browserWaitHelper.verifyElementVisibility(selectedRowItem);
    expect(await selectedRowItem.isDisplayed()).toBe(true);
  });

  it('Should check that the diameters value is preselected', async () => {
    const selectedDiameter = page.getSelectedItems().first();
    await browserWaitHelper.waitForElementToBeClickable(
      page.getTexteditorInputs().get(3)
    );
    await page.clickInput(3);

    await browserWaitHelper.verifyElementPresence(selectedDiameter);
    expect(await selectedDiameter.isDisplayed()).toBe(true);
  });

  it('Should check that the edit button is disabled untill selection has changed', async () => {
    const stateDisabled = 'dx-state-disabled';
    const classAttribute = 'class';
    const productRow = page.getElementFromGridContainer().get(1);

    await browserWaitHelper.verifyElementPresence(page.getOkButton());

    expect(
      (await page.getOkButton().getAttribute(classAttribute)).includes(
        stateDisabled
      )
    ).toBe(true);

    await browserWaitHelper.waitForElementToBeClickable(productRow);
    await productRow.click();
    await browserWaitHelper.waitForElementToBeClickable(page.getOkButton());

    expect(
      (await page.getOkButton().getAttribute(classAttribute)).includes(
        stateDisabled
      )
    ).toBe(false);
  });

  it('Should check that no element is selected and a warning is shown when given a wrong trimble id', async () => {
    await page.navigateTo(undefined, 'wrong_id');
    await browser.sleep(sleepTime);

    expect((await page.getSelectedProductRow()).length).toBe(0);
    expect((await page.getSelectedItems()).length).toBe(0);

    await browserWaitHelper.verifyElementPresence(await page.getAlertPopUp());
    expect(await page.getAlertPopUp().isDisplayed()).toBe(true);
  });
});
