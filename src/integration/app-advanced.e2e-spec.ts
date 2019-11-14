/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor, by, element } from 'protractor';

describe('Product Selector Advanced', async () => {
  let page: AppPage;
  let index = 0;
  const defaultTime = 1000;
  const dxTexteditorInput = 'dx-texteditor-input';

  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);
  });

  it('Test if tab working', async () => {
    const texteditorInputList = element.all(by.className(dxTexteditorInput));
    index = await texteditorInputList.count();
    await browser.driver.sleep(defaultTime);
    await texteditorInputList.get(0).click();
    await browser.driver.sleep(defaultTime);
    for (let i = 1; i < index; i++) {
      await page.sendKeyEvent(protractor.Key.TAB);
      await browser.driver.sleep(defaultTime);
      expect(await texteditorInputList.get(i).getAttribute('aria-expanded')).toEqual('true');
    }
  });

  it('Test if search display No result if try to search non-existent item', async () => {
    const texteditorInputList = element.all(by.className(dxTexteditorInput));
    const emptyMessageList = element.all(by.className('dx-empty-message'));
    index = await texteditorInputList.count();
    await texteditorInputList.get(0).sendKeys('asdfghj');
    expect(await texteditorInputList.get(0).getAttribute('value')).toEqual('asdfghj');
    expect(await element(by.className('dx-datagrid-nodata')).getText()).toEqual('No valves found');
    for (let i = 1; i < index; i++) {
      await texteditorInputList.get(i).sendKeys('asdfghj');
      expect(await texteditorInputList.get(i).getAttribute('value')).toEqual('asdfghj');
      expect(await emptyMessageList.get(i - 1).getText()).toEqual('No results');
    }
  });
});
