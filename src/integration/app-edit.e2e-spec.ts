/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
import { using } from 'jasmine-test-cases';

let page: AppPage;
const browserWaitHelper = new BrowserWaitHelper();
const pumpCategory = 'pump';
const valveCategory = 'valve';
const valveTrimbleId = '67cf5854-fbb8-408d-9409-9f7ed9f4a917';
const pipeTrimbleId = 'fd89f27f-04e4-4190-a155-7d842c40d9ae';
const fittingTrimbleId = 'c97a193c-ac0e-4905-bbff-9bd9fc118511';
const pumpTrimbleId = '0b3c3ecf-6d08-4dc2-8101-c9fa707be429';
const wrongTrimbleId = 'wrong_id';
const sleepTime = 500;

describe('Product Selector Edit - valve category', () => {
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

  using
    .cases(
      [wrongTrimbleId],
      [fittingTrimbleId],
      [pipeTrimbleId],
      [pumpTrimbleId]
    )
    .it(
      'Should check that no element is selected and a warning is shown when given a wrong trimble id',
      async trimbleId => {
        await page.navigateTo(valveCategory, trimbleId);
        await browser.sleep(sleepTime);

        expect((await page.getSelectedProductRow()).length).toBe(0);
        expect((await page.getSelectedItems()).length).toBe(0);

        await browserWaitHelper.verifyElementPresence(await page.getAlert());
        expect(await page.getAlert().isDisplayed()).toBe(true);
      }
    );
});

describe('Product Selector Edit - pump category', () => {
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

  using
    .cases(
      [wrongTrimbleId],
      [fittingTrimbleId],
      [pipeTrimbleId],
      [valveTrimbleId]
    )
    .it(
      'Should check that no element is selected and a warning is shown when given a wrong trimble id',
      async trimbleId => {
        await page.navigateTo(pumpCategory, trimbleId);
        await browser.sleep(sleepTime);

        expect((await page.getSelectedProductRow()).length).toBe(0);
        expect((await page.getSelectedItems()).length).toBe(0);

        await browserWaitHelper.verifyElementPresence(await page.getAlert());
        expect(await page.getAlert().isDisplayed()).toBe(true);
      }
    );
});
