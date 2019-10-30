/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor, by } from 'protractor';

describe('Element Selector Basic', async () => {
  let page: AppPage;
  let index = 0;
  const localhost = 'http://localhost:4200/';
  const valueAttribute = 'ng-reflect-value';
  const disabledAttribute = 'ng-reflect-disabled';
  const classAttribute = 'class';
  const selectedTreeItem = 'selected-tree-item';
  const dxStateFocused = 'dx-state-focused';
  const itemContent = 'dx-item-content';
  const softselection = 'soft-selection';
  const sleepTime = 1000;
  const dxListItem = 'dx-list-item';
  const stateDisabled = 'dx-state-disabled';

  beforeAll(async () => {
    page = new AppPage();
  });
  beforeEach(async () => {
    await page.navigateTo();
    browser.waitForAngular();
    await browser.sleep(sleepTime);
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

  it('Test if when we select an item from last list there is a soft-selected item in the previous list and there are filtered items in the other lists', async () => {
    await page.selectManufacturer(0);

    await page.selectManufacturer(1);

    await page.selectItemFromPropiesTableList(dxListItem, 2, 7);

    expect(
      await page
        .getSelectablePropertiesById(0)
        .all(by.className(dxListItem))
        .get(3)
        .getAttribute(classAttribute)
    ).toContain(stateDisabled);

    expect(
      await page
        .getSelectablePropertiesById(1)
        .all(by.className(itemContent))
        .get(7)
        .getAttribute(classAttribute)
    ).toContain(softselection);
  });

  it('Test if you search for a disabled item', async () => {
    await page.selectManufacturer(0);

    await page.selectManufacturer(1);

    await page.selectItemFromPropiesTableList(dxListItem, 0, 1);
    await page.selectItemFromPropiesTableList(dxListItem, 1, 2);
    await page.getSearchSelectBoxByID(2);
    await page.sendKeyEvent('28');
    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(stateDisabled);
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
    await browser.driver.sleep(sleepTime);
    await page.getFittingsFilter().click();

    const previousSelectedElement = await page
      .getFittingsFilter()
      .getAttribute(valueAttribute);

    await page.selectItem(1);

    const currentSelectedElement = await page
      .getFittingsFilter()
      .getAttribute(valueAttribute);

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
