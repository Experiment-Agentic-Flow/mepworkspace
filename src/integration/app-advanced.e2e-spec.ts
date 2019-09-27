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
  const copper = 'Copper';
  const classAttribute = 'class';
  const selectedTreeItem = 'selected-tree-item';
  const dxListItem = 'dx-list-item';
  const disableSearch = 'disable-search';
  const reflectFocusState = 'ng-reflect-focus-state-enabled';
  const color = 'color';
  const itemContent = 'dx-item-content';
  const softselection = 'soft-selection';
  const stateFocused = 'dx-state-focused';
  const stateDisabled = 'dx-state-disabled';
  const redMarginDropdown = 'red-margins';

  beforeAll(async () => {
    page = new AppPage();
  });
  beforeEach(async () => {
    await page.navigateTo();
    browser.waitForAngular();
  });

  it(' Test if tab working from cancel buttons', async () => {
    await page.selectManufacturer(0);

    await page.tabEvent();

    expect(await page.getCancelButton().getAttribute(classAttribute)).toContain(
      stateFocused
    );
  });

  it(' Test if tab working from place buttons', async () => {
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();
    await page.selectCopperProductLine();

    for (index = 0; index < numberOfSelectableProperties; index++) {
      await page
        .getSelectablePropertiesById(index)
        .all(by.className(dxListItem))
        .first()
        .click();
    }

    await page.tabEvent();

    expect(await page.getPlaceButton().getAttribute(classAttribute)).toContain(
      stateFocused
    );
  });

  it('Test that the user cannot write in a disabled search from the lists', async () => {
    const numberOfSearchBox = (await page.getSearchSelectBox().count()) - 1;

    for (index = 0; index < numberOfSearchBox; index++) {
      expect(
        await page.getSearchSelectBoxByID(index).getAttribute(classAttribute)
      ).toContain(disableSearch);

      expect(await page.getSearchSelectBoxByID(index).isEnabled()).toBe(true);

      expect(
        await page.getSearchSelectBoxByID(index).getAttribute(reflectFocusState)
      ).toMatch('false');
    }
  });

  it('Deselecting a soft selected value shouldn’t make the value white', async () => {
    await page.softSelectionFlow(dxListItem, 0);

    await page.selectItemFromPropiesTableList(dxListItem, 2, 0);

    await page.selectItemFromPropiesTableList(dxListItem, 2, 0);

    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .first()
        .getCssValue(color)
    ).not.toBe('rgba(0,0,0,1)');
  });

  it('Deselecting a value should lose focus from the item', async () => {
    await page.softSelectionFlow(dxListItem, 0);

    await page.selectItemFromPropiesTableList(dxListItem, 2, 0);

    await page.selectItemFromPropiesTableList(dxListItem, 2, 0);

    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .first()
        .getAttribute(classAttribute)
    ).not.toContain(stateFocused);
  });

  it('the hover is on soft selected element and must have text with black color ', async () => {
    await page.softSelectionFlow(dxListItem, 0);

    await page.tabEvent();

    await page.tabEvent();

    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .first()
        .getCssValue(color)
    ).toBe('rgba(255, 255, 255, 1)');
  });

  it('display noData warning with correct icon', async () => {
    await page.getFittingsFilter().click();

    await page.selectItem(1);

    await page.selectManufacturer(0);

    await page.selectManufacturer(2);

    expect(await browser.isElementPresent(page.getAllert()));
    expect(
      await element
        .all(by.tagName('i'))
        .get(1)
        .getAttribute('class')
    ).toContain('fa-exclamation-triangle');
  });

  it('no border-red class on treeView when open the app', async () => {
    expect(await page.getTreeView().getAttribute(classAttribute)).not.toContain(
      'border-red'
    );
  });

  // DROPDOWNS
  it('test initial state of dropdowns', async () => {
    expect(
      await page.getDisciplineFilter().getAttribute(classAttribute)
    ).toContain(stateDisabled);
    expect(
      await page.getFittingsFilter().getAttribute(classAttribute)
    ).not.toContain(stateDisabled);
  });

  it('test the open of the dropdown', async () => {
    await page
      .getDropDownArrow()
      .get(1)
      .click();
    expect(
      await page.getFittingsFilter().getAttribute(classAttribute)
    ).toContain('dx-dropdowneditor-active');
  });

  it('element remains selected after the dropdown is closed', async () => {
    await page.getFittingsFilter().click();
    await page.selectItem(2);

    expect(
      await page.getFittingsFilter().getAttribute(classAttribute)
    ).not.toContain('dx-dropdowneditor-active');
    expect(
      await page
        .getItems()
        .get(2)
        .getAttribute(classAttribute)
    ).toContain('dx-list-item-selected');
  });

  it('test if there is no available item to select to appear a red border ', async () => {
    await page.getFittingsFilter().click();

    await browser
      .actions()
      .sendKeys('sadsadad')
      .perform();

    expect(
      await page.getFittingsFilter().getAttribute(classAttribute)
    ).toContain(redMarginDropdown);
  });

  it('test if after a wrong search there is still exist a selected item', async () => {
    await page.getFittingsFilter().click();
    await page.selectItem(2);
    await page.getFittingsFilter().click();
    await browser
      .actions()
      .sendKeys('sadsadad')
      .perform();
    await browser
      .actions()
      .mouseMove(page.getFittingsFilter(), { x: 500, y: 500 })
      .click()
      .perform();
    await page.getFittingsFilter().click();
    expect(
      await page
        .getItems()
        .get(2)
        .getAttribute(classAttribute)
    ).toContain('dx-list-item-selected');
  });

  // LISTS
  it('test if softselection is working good', async () => {
    await page.softSelectionFlow(dxListItem, 1);
    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .get(1)
        .element(by.className(itemContent))
        .getAttribute(classAttribute)
    ).toContain(softselection);
  });

  it('test if items that are not soft selected are disabled', async () => {
    await page.softSelectionFlow(dxListItem, 1);
    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .get(0)
        .getAttribute(classAttribute)
    ).toContain(stateDisabled);
  });

  it('test if an item is soft selected and we change the productline, the item is not soft selected anymore', async () => {
    await page.softSelectionFlow(dxListItem, 1);
    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .get(1)
        .element(by.className(itemContent))
        .getAttribute(classAttribute)
    ).toContain(softselection);

    await page.selectManufacturer(2);
    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .get(1)
        .getAttribute(classAttribute)
    ).not.toContain(softselection);
  });

  it('test if an item is soft selected and we change the a previous selection, the item is not soft selected anymore', async () => {
    await page.softSelectionFlow(dxListItem, 1);
    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .get(1)
        .element(by.className(itemContent))
        .getAttribute(classAttribute)
    ).toContain(softselection);

    await page.selectItemFromPropiesTableList(dxListItem, 1, 5);
    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .get(1)
        .getAttribute(classAttribute)
    ).not.toContain(softselection);
  });

  it('test if soft selection is made both from left to right on list and right to left', async () => {
    await page.selectManufacturer(0);

    await page.selectManufacturer(1);

    await page.selectItemFromPropiesTableList(dxListItem, 0, 1);

    await page.selectItemFromPropiesTableList(dxListItem, 2, 1);

    expect(
      await page
        .getSelectablePropertiesById(1)
        .all(by.className(dxListItem))
        .get(1)
        .element(by.className(itemContent))
        .getAttribute(classAttribute)
    ).toContain(softselection);
  });
});
