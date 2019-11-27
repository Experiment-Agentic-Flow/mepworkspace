/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser } from 'protractor';

describe('Product Selector Advanced', async () => {
  let page: AppPage;
  let index = 0;
  const sleepTime = 500;
  const ariaChecked = 'aria-checked';

  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  // FILTERS
  it('Test01 should check if Categories switch is working', async () => {
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    const firstItemText = await page.getSelectBoxSelectedValueCategories();
    await browser.driver.sleep(sleepTime);
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(1).click();
    const secondItemText = await page.getSelectBoxSelectedValueCategories();
    expect(firstItemText).not.toEqual(secondItemText);
  });

  it('Test02 should check if Categories contains empty items', async () => {
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(sleepTime);
    index = await page.getItems().count();
    for (let i = 0; i < index; i++) {
      expect(await page.getItems().get(i).getText()).not.toEqual(page.stringEmpty);
    }
  });

  it('Test03 should check if Manufacturers checkbox has aria checked after click on it', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute(ariaChecked)).toEqual('true');
  });

  it('Test04 should check if Manufacturers checkbox has not aria checked after click on it', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute(ariaChecked)).toEqual('false');
  });

  it('Test05 should check that manufacturer is added in the input', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(1);
  });

  it('Test06 should check that manufacturer is removed from the input', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
  });

  it('Test07 should check Manufacturers remove button per item appears', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDxTagRemoveButoon().get(0).isDisplayed()).toBe(true);
  });

  it('Test08 should check Manufacturers remove button for item works', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    page.getDxTagRemoveButoon().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
  });

  it('Test09 should check Manufacturers multiple selection', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await page.getItems().get(1).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getSelectedItems().count()).toEqual(2);
  });

  it('Test10 should check Manufacturer focus on item', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await page.getItems().get(1).click();
    await browser.driver.sleep(sleepTime);

    expect(await page.getItems().get(0).getAttribute('class')).not.toContain('dx-state-focused');
    await browser.driver.sleep(sleepTime);
    expect(await page.getItems().get(1).getAttribute('class')).toContain('dx-state-focused');

  });

  it('Test11 should check if Diameters filter has 3 headers', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDiameterHeaders().count()).toBe(3);
  });

  it('Test12 should check if Diameters filter first header is Milimeter', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDiameterHeaders().get(0).getText()).toEqual('Milimeter');
  });

  it('Test13 should check if Diameters filter second header is Inch', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDiameterHeaders().get(1).getText()).toEqual('Inch');
  });

  it('Test14 should check if Diameters filter third header is DN', async () => {
    await page.getSelectBoxs().get(1).click();
    await page.getItems().get(2).click();
    await page.getSelectBoxs().get(1).click();
    await page.getSelectBoxs().get(2).click();

    expect(await page.getDiameterHeaders().get(2).getText()).toEqual('DN');
  });

  it('Test15 should check Diameters switch', async () => {
    await page.getTexteditorInputs().get(3).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    const firstItemText = await page.getSelectBoxSelectedValueDiameters();
    await page.getTexteditorInputs().get(3).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(1).click();
    const secondItemText = await page.getSelectBoxSelectedValueDiameters();
    expect(firstItemText).not.toEqual(secondItemText);
  });
});
