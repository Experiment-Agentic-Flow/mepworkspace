/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor, by } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

describe('Element Selector Basic', async () => {
  let page: AppPage;
  let index = 0;
  const localhost = 'http://localhost:4200/';
  const valueAttribute = 'ng-reflect-value';
  const classAttribute = 'class';
  const selectedTreeItem = 'selected-tree-item';
  const dxStateFocused = 'dx-state-focused';
  const dxStateDisabled = 'dx-state-disabled';
  const sleepTime = 1000;
  const dataPlaceholder = 'data-dx_placeholder';
  const browserWaitHelper = new BrowserWaitHelper();
  let accessToken: string;
  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();

    accessToken = requestResponse.body.accessToken;
  });
  beforeEach(async () => {
    await page.navigateTo(accessToken);
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  // GENERAL
  it('Test if page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('Test if the components are on page', async () => {
    const numberOfSelectableProperties = await page.getSelectableProperties().count();

    const disciplineFilter = page.getDisciplineFilter();
    await browserWaitHelper.verifyElementPresence(disciplineFilter);

    const fittingsFilter = page.getFittingsFilter();
    await browserWaitHelper.verifyElementPresence(fittingsFilter);

    const treeView = page.getTreeView();
    await browserWaitHelper.verifyElementPresence(treeView);

    for (index = 0; index < numberOfSelectableProperties; index++) {
      const selectableProperties = page.getSelectablePropertiesById(index);
      await browserWaitHelper.verifyElementPresence(selectableProperties);
    }

    const okCancelButtons = page.getOkCancelButtons();
    await browserWaitHelper.verifyElementPresence(okCancelButtons);
  });

  it('Test if the TAB elements order is correct', async () => {
    await page.selectFirstItemOfEveryPickbox();
    await browser.driver.sleep(sleepTime);

    const tabResetClick = page.getTabResetClick();
    await browserWaitHelper.verifyElementPresence(tabResetClick);
    await browserWaitHelper.waitForElementToBeClickable(tabResetClick);

    await tabResetClick.click();
    await browser.driver.sleep(sleepTime);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getFittingsFilter().getAttribute(classAttribute)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(0)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getTreeView().getAttribute(classAttribute)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(1)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getSelectablePropertiesById(0).getAttribute(classAttribute)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(2)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getSelectablePropertiesById(1).getAttribute(classAttribute)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(3)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getSelectablePropertiesById(2).getAttribute(classAttribute)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getOkButton().getAttribute(classAttribute)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getCancelButton().getAttribute(classAttribute)).toContain(dxStateFocused);
  });

  // TREE VIEW - TBD
  fit('Test if selects an item when you have a perfect match', async () => {
    const selectGenericProductLine = page.getGenericProductLine();
    await browserWaitHelper.waitForElementToBeClickable(selectGenericProductLine);

    await selectGenericProductLine.click();
    await browser.driver.sleep(sleepTime);

    const selectCopperProductLine = page.getCopperProductLine();
    await browserWaitHelper.waitForElementToBeClickable(selectCopperProductLine);

    await selectCopperProductLine.click();
    await browser.driver.sleep(sleepTime);

    expect(await page.getTreeViewItem().get(1).getAttribute(classAttribute)).toContain(selectedTreeItem);
  });

  // TOOLTIP
  it('Test if the tooltip is visible on hover', async () => {
    await browser.actions().mouseMove(page.getDiameterSign().first()).perform();
    await browser.driver.sleep(sleepTime);

    const tooltipVisibility = page.getTooltip().first();
    await browserWaitHelper.verifyElementVisibility(tooltipVisibility);
  });

  // TO_DO_FIX_TEST
  // LOADING SCREEN
  // ToDo: loading screen isn't tested correct
  // it('Test if the loading screen appears on the tree view and SP', async () => {
  //   const fittingsFilter = page.getFittingsFilter();
  //   await browserWaitHelper.verifyElementPresence(fittingsFilter);
  //   await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

  //   await fittingsFilter.click();
  //   await browser.driver.sleep(sleepTime);

  //   const selectFourthItem = page.getItem(3);
  //   await browserWaitHelper.waitForElementToBeClickable(selectFourthItem);

  //   await selectFourthItem.click();
  //   await browser.driver.sleep(sleepTime);

  //   expect(
  //     await browser.isElementPresent(page.getLoadingScreenOnTreeView())
  //   ).toBe(true);
  //   const getLoadingScreenOnTreeView = page.getLoadingScreenOnTreeView();
  //   await browserWaitHelper.verifyElementPresence(getLoadingScreenOnTreeView);

  //   await browser.refresh();
  //   await browser.driver.sleep(sleepTime);

  //   await page.selectFirstItemOfEveryPickbox();
  //   await browser.driver.sleep(sleepTime);

  //   const loadingScreenOnSelectableProperties = page.getLoadingScreenOnSelectableProperties();
  //   await browserWaitHelper.verifyElementPresence(
  //     loadingScreenOnSelectableProperties
  //   );
  //   await browser.driver.sleep(sleepTime);
  // });
});
