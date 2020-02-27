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

describe('Product Selector Edit', () => {
  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });
  using
    .cases(['pump', pumpTrimbleId], [undefined, valveTrimbleId])
    .it(
      'Should check that the selected item is visible',
      async (category, editTrimbleId) => {
        await page.navigateTo(category, editTrimbleId);
        await browser.waitForAngular();
        const selectedRowItem = page.getSelectedProductRow().get(0);
        await browserWaitHelper.verifyElementVisibility(selectedRowItem);
      }
    );
  using
    .cases(['pump', pumpTrimbleId], [undefined, valveTrimbleId])
    .it(
      'Should check that the diameters value is preselected',
      async (category, editTrimbleId) => {
        await page.navigateTo(category, editTrimbleId);
        await browser.waitForAngular();
        const selectedDiameter = page.getSelectedItems().first();
        await browserWaitHelper.waitForElementToBeClickable(
          page.getTexteditorInputs().get(3)
        );
        await page.clickInput(3);

        await browserWaitHelper.verifyElementPresence(selectedDiameter);
      }
    );

  using.cases(['pump', pumpTrimbleId], [undefined, valveTrimbleId]).it(
    'Should check that the edit button is disabled untill selection has changed',

    async (category, editTrimbleId) => {
      await page.navigateTo(category, editTrimbleId);
      await browser.waitForAngular();
      const stateDisabled = 'dx-state-disabled';
      const classAttribute = 'class';
      const productRow = page.getElementFromGridContainer().get(0);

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
    }
  );
});

describe('Product Selector Edit - error handling', () => {
  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  using
    .cases(
      [pumpCategory, wrongTrimbleId],
      [pumpCategory, valveTrimbleId],
      [pumpCategory, fittingTrimbleId],
      [pumpCategory, pipeTrimbleId],
      [valveCategory, wrongTrimbleId],
      [valveCategory, pumpTrimbleId],
      [valveCategory, fittingTrimbleId],
      [valveCategory, pipeTrimbleId]
    )
    .it(
      'Should check that no element is selected and a warning is shown when given a wrong trimble id',
      async (category, trimbleId) => {
        await page.navigateTo(category, trimbleId);
        await browser.waitForAngular();
        await browser.driver.sleep(sleepTime);

        expect((await page.getSelectedProductRow()).length).toBe(0);
        expect((await page.getSelectedItems()).length).toBe(0);

        await browserWaitHelper.verifyElementVisibility(await page.getAlert());
      }
    );
});
