/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor } from 'protractor';

describe('Product Selector Advanced', async () => {
  let page: AppPage;
  let index = 0;
  const defaultTime = 1000;
  const ariaExpanded = 'aria-expanded';
  const noValvesFound = 'No valves found';
  const noResults = 'No results';
  const noResultStr = 'test';
  const value = 'value';


  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);
  });

  it('Test if tab working', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(defaultTime);
    await page.getTexteditorInputs().get(0).click();
    await browser.driver.sleep(defaultTime);
    for (let i = 1; i < index; i++) {
      await page.sendKeyEvent(protractor.Key.TAB);
      await browser.driver.sleep(defaultTime);
      expect(await page.getTexteditorInputs().get(i).getAttribute(ariaExpanded)).toEqual('true');
    }
  });

  it('Test if search display No result if try to search non-existent item', async () => {
    index = await page.getTexteditorInputs().count();
    await page.getTexteditorInputs().get(0).sendKeys(noResultStr);
    expect(await page.getTexteditorInputs().get(0).getAttribute(value)).toEqual(noResultStr);
    expect(await page.getDatagridNodata().getText()).toEqual(noValvesFound);
    for (let i = 1; i < index; i++) {
      await page.getTexteditorInputs().get(i).sendKeys(noResultStr);
      expect(await page.getTexteditorInputs().get(i).getAttribute(value)).toEqual(noResultStr);
      expect(await page.getEmptyMessages().get(i - 1).getText()).toEqual(noResults);
    }
  });
});
