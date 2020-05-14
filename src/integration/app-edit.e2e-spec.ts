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
const valveTrimbleId = '1b89c720-c989-414b-943e-512e911b14f7';
const middleValveTrimbleId = 'a342c3d1-f212-421d-bd15-16626f793376';
const pipeTrimbleId = 'fd89f27f-04e4-4190-a155-7d842c40d9ae';
const fittingTrimbleId = 'c97a193c-ac0e-4905-bbff-9bd9fc118511';
const pumpTrimbleId = '25ac4cf7-f8e6-4dc8-b29f-69d651a83f0c';
const wrongTrimbleId = 'wrong_id';
const classAttribute = 'class';
const sleepTime = 500;
let accessToken: string;

describe('Product Selector Edit', () => {
  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    accessToken = requestResponse.body.access_token;
    await browser.driver
      .manage()
      .window()
      .maximize();
  });
  beforeEach(async () => {
    await browser.waitForAngularEnabled(true);
  });
  using
    .cases(['pump', pumpTrimbleId], [undefined, valveTrimbleId])
    .it(
      'Should check that the selected item is visible',
      async (category, editTrimbleId) => {
        await page.navigateTo(accessToken, category, editTrimbleId);
        await browser.waitForAngular();
        await browser.waitForAngularEnabled(false);
        await browser.driver.sleep(sleepTime);

        const selectedRowItem = page.getSelectedProductRow().get(0);
        await browserWaitHelper.verifyElementVisibility(selectedRowItem);
      }
    );
  using
    .cases(['pump', pumpTrimbleId], [undefined, valveTrimbleId])
    .it(
      'Should check that the diameters value is preselected',
      async (category, editTrimbleId) => {
        await page.navigateTo(accessToken, category, editTrimbleId);
        await browser.waitForAngular();
        await browser.waitForAngularEnabled(false);
        await browser.driver.sleep(sleepTime);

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
      await page.navigateTo(accessToken, category, editTrimbleId);
      await browser.waitForAngular();
      await browser.waitForAngularEnabled(false);
      await browser.driver.sleep(sleepTime);

      const stateDisabled = 'dx-state-disabled';
      const productRow = page.getElementFromGridContainer().get(3);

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

  it('Test if element is shown in the midlle of list if is not in last 3 or in first 3 ', async () => {
    await browser.driver
      .manage()
      .window()
      .setSize(982, 780);
    await page.navigateTo(accessToken, undefined, middleValveTrimbleId);
    await browser.waitForAngular();
    await browser.waitForAngularEnabled(false);

    const middleOfAvailablelist = 3;
    const selectedItemCss = 'selected-item';
    const visibleElementsInDataGrid = await page.getVisiblesElementFromDataGrid();

    await browserWaitHelper.verifyElementVisibility(
      visibleElementsInDataGrid[middleOfAvailablelist]
    );
    expect(
      await visibleElementsInDataGrid[middleOfAvailablelist].getAttribute(
        classAttribute
      )
    ).toContain(selectedItemCss);

    // this verify that the selected element is in the middle
    for (let index = 0; index < middleOfAvailablelist; index++) {
      await browserWaitHelper.verifyElementVisibility(
        visibleElementsInDataGrid[middleOfAvailablelist - index - 1]
      );
      await browserWaitHelper.verifyElementVisibility(
        visibleElementsInDataGrid[middleOfAvailablelist + index + 1]
      );
    }
  });
});

describe('Product Selector Edit - error handling', () => {
  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });
  beforeEach(async () => {
    await browser.waitForAngularEnabled(true);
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
        await page.navigateTo(accessToken, category, trimbleId);
        await browser.waitForAngular();
        await browser.waitForAngularEnabled(false);
        await browser.driver.sleep(sleepTime);

        expect((await page.getSelectedProductRow()).length).toBe(0);
        expect((await page.getSelectedItems()).length).toBe(0);

        await browserWaitHelper.verifyElementVisibility(await page.getAlert());
      }
    );
});
