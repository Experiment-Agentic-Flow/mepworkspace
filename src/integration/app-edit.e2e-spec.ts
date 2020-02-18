/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';
import { AppPage } from '../support/app.po';

fdescribe('Product Selector Edit - valve category', () => {
  let page: AppPage;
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
    expect(await page.getSelectedProductRow().isDisplayed()).toBe(true);
  });

  it('Should check that the diameters value is preselected', async () => {
    await page.clickInput(3);
    expect(
      await page
        .getSelectedItems()
        .first()
        .isDisplayed()
    ).toBe(true);
  });

  it('Should check that the edit button is disabled untill selection has changed', async () => {
    expect(
      (await page.getOkButton().getAttribute('class')).includes(
        'dx-state-disabled'
      )
    ).toBe(true);
    await page
      .getElementFromGridContainer()
      .get(1)
      .click();
    await browser.sleep(sleepTime);
    expect(
      (await page.getOkButton().getAttribute('class')).includes(
        'dx-state-disabled'
      )
    ).toBe(false);
  });

  it('Should check that no element is selected and a warning is shown when given a wrong trimble id', async () => {
    await page.navigateTo(undefined, 'wrong_id');
    await browser.sleep(sleepTime);
    expect((await page.getSelectedProductRow(true)).length).toBe(0);
    expect((await page.getSelectedItems()).length).toBe(0);
    expect(await page.getAlertPopUp().isDisplayed()).toBe(true);
  });
});
