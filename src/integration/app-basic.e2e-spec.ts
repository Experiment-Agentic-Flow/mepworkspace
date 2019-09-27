/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor, by, element } from 'protractor';

describe('Element Selector', async () => {
  let page: AppPage;
  let index = 0;
  const localhost = 'http://localhost:4200/';
  const valueAttribute = 'ng-reflect-value';
  const disabledAttribute = 'ng-reflect-disabled';
  const dxStateInvisible = 'dx-state-invisible';
  const classAttribute = 'class';
  const selectedTreeItem = 'selected-tree-item';
  const dxListItem = 'dx-list-item';
  const dxStateFocused = 'dx-state-focused';
  const sleepTime = 1000;

  beforeAll(async () => {
    page = new AppPage();
  });
  beforeEach(async () => {
    await page.navigateTo();
    browser.waitForAngular();
  });
  // GENERAL
  it('Page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('Should check if the components are on page', async () => {
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();
    expect(await browser.isElementPresent(page.getDisciplineFilter())).toEqual(
      true
    );
    expect(await browser.isElementPresent(page.getFittingsFilter())).toEqual(
      true
    );
    expect(await browser.isElementPresent(page.getTreeView())).toEqual(true);
    for (index = 0; index < numberOfSelectableProperties; index++) {
      expect(
        await browser.isElementPresent(page.getSelectablePropertiesById(index))
      ).toEqual(true);
    }
    expect(await browser.isElementPresent(page.getOkCancelButtons())).toEqual(
      true
    );
  });

  it('Should check the order of the TAB elements', async () => {
    await page.selectFirstItemOfEveryPickbox();
    await page.getTabResetClick().click();

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.getFittingsFilter().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.selectSearchBox(0)).toContain(dxStateFocused);

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.getTreeView().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.selectSearchBox(1)).toContain(dxStateFocused);

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(
      page.getSelectablePropertiesById(0).getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.selectSearchBox(2)).toContain(dxStateFocused);

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(
      page.getSelectablePropertiesById(1).getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.selectSearchBox(3)).toContain(dxStateFocused);

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(
      page.getSelectablePropertiesById(2).getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.getPlaceButton().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );

    await browser.driver.sleep(sleepTime);
    await page.sendKeyEvent(protractor.Key.TAB);

    expect(page.getCancelButton().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );
    await browser.driver.sleep(sleepTime);
  });

  // TREE VIEW
  it('Should select an item when you have a perfect match', async () => {
    await page.selectCopperProductLine();

    expect(
      await page
        .getTreeViewItem()
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(selectedTreeItem);
  });

  it('Should check if the value selected appears in the text box', async () => {
    await page.selectManufacturer(1);
    await page.selectManufacturer(2);
    const selectionText = await page
      .getTreeViewItem()
      .get(2)
      .getText();

    expect(
      await page
        .getSearchBox()
        .first()
        .getAttribute(valueAttribute)
    ).toEqual(selectionText);
  });

  // SELECTABLE PROPERTIES
  // OK CANCEL BUTTONS
  it('Should check if the button Place is disabled on start and Cancel is enabled', async () => {
    expect(await page.getPlaceButton().getAttribute(disabledAttribute)).toBe(
      'true'
    );
    expect(await page.getCancelButton().getAttribute(disabledAttribute)).toBe(
      'false'
    );
  });

  it('Should check if place button is not disabled after selection', async () => {
    await page.selectFirstItemOfEveryPickbox();
    expect(await page.getPlaceButton().getAttribute(disabledAttribute)).toBe(
      'false'
    );
  });

  // FILTERS
  it('Should check if the fitting is changed', async () => {
    await page.getFittingsFilter().click();
    const previousSelectedElement = await page
      .getFittingsFilter()
      .getAttribute(valueAttribute);
    const secondFittingInList = await page
      .getItems()
      .get(1)
      .getText();

    await page.selectItem(1);

    const currentSelectedElement = await page
      .getFittingsFilter()
      .getAttribute(valueAttribute);
    expect(currentSelectedElement).toEqual(secondFittingInList);
    expect(currentSelectedElement).not.toEqual(previousSelectedElement);
  });

  // TOOLTIP
  it('Should check if the tooltip is visible on hover', async () => {
    await browser
      .actions()
      .mouseMove(page.getDiameterSign().first())
      .perform();

    expect(
      await page
        .getTooltip()
        .first()
        .isPresent()
    ).toEqual(true);
  });

  // LOADING SCREEN
  it('Should check if the loading screen appears on the tree view and SP', async () => {
    await page.getFittingsFilter().click();
    await page.selectItem(1);
    expect(await browser.isElementPresent(page.getLoadingScreenOnTreeView()));
    await browser.refresh();
    await page.selectFirstItemOfEveryPickbox();
    expect(
      await browser.isElementPresent(
        page.getLoadingScreenOnSelectableProperties()
      )
    );
  });
});
