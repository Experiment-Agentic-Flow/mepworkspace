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
  const selectedItemClass = 'dx-list-item-selected';
  const dxItem = 'dx-item dx-list-item';

  beforeAll(async () => {
    page = new AppPage();
  });
  beforeEach(async () => {
    await page.navigateTo();
    browser.waitForAngular();
  });

  it(' Test if tab working from cancel buttons', async () => {
    await page.selectManufacturer(0);

    await page.sendKeyEvent(protractor.Key.TAB);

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

    await page.sendKeyEvent(protractor.Key.TAB);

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

    await page.sendKeyEvent(protractor.Key.TAB);

    await page.sendKeyEvent(protractor.Key.TAB);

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
    ).toContain(selectedItemClass);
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
    ).toContain(selectedItemClass);
  });

  it('test if we are focusing on an item it has a light blue background', async () => {
    await page.getFittingsFilter().click();
    await page.sendKeyEvent(protractor.Key.ARROW_DOWN);
    expect(
      await page
        .getItems()
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(stateFocused);
  });

  it('test if there are no results after search', async () => {
    await page.getFittingsFilter().click();
    await page.sendKeyEvent('q');

    expect(await element(by.className(dxItem)).isPresent()).toBe(false);
  });

  it('test if searched value matches any item, the first item found to be focused', async () => {
    await page.getFittingsFilter().click();

    for (index = 0; index < 4; index++) {
      await page.sendKeyEvent(protractor.Key.BACK_SPACE);
    }
    await page.sendKeyEvent('c');

    expect(
      await page
        .getItems()
        .get(0)
        .getAttribute(classAttribute)
    ).toContain(stateFocused);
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

  it('test if searched value does not exist in list-a red border will appear', async () => {
    await page.selectManufacturer(0);

    await page.selectManufacturer(1);

    for (index = 0; index < 3; index++) {
      await page.getSearchSelectBoxByID(index).click();

      await page.sendKeyEvent('q');

      expect(
        await page.getSearchSelectBoxByID(index).getAttribute(classAttribute)
      ).toContain('border-red');
    }
  });

  it('test if there are no results after search', async () => {
    await page.selectManufacturer(0);

    await page.selectManufacturer(1);

    await page.sendKeyEvent('q');

    await page.getSearchSelectBoxByID(0).click();

    await page.sendKeyEvent('q');

    expect(
      await element
        .all(by.className('dx-scrollview-content'))
        .get(0)
        .element(by.className(dxItem))
        .isPresent()
    ).toBe(false);
  });

  it('test if there is a single option in list after search and press enter to select that option and to appear in searchBox with font-weight bold', async () => {
    await page.selectManufacturer(0);
    await page.selectManufacturer(1);
    await page.getSearchSelectBoxByID(0).click();
    await page.sendKeyEvent('F');
    await page.sendKeyEvent(protractor.Key.ENTER);
    expect(
      await page
        .getSelectablePropertiesById(0)
        .all(by.className(dxListItem))
        .get(3)
        .getAttribute(classAttribute)
    ).toContain(selectedItemClass);

    const inputElement = await element
      .all(by.className('property-container'))
      .get(0)
      .all(by.className('dx-list-select'))
      .get(0)
      .all(by.className('dx-texteditor-input'));
    expect(await inputElement[0].getCssValue('font-weight')).toBe('700');
  });

  it('test if clear button from list reset the content of the list and delete the value from list searchBox', async () => {
    await page.selectManufacturer(0);
    await page.selectManufacturer(1);
    await page.selectItemFromPropiesTableList(dxListItem, 0, 1);
    const elementName = await browser.findElements(
      by.className('dx-list-select')
    );
    await elementName[1].click();

    expect(
      await page
        .getSelectablePropertiesById(0)
        .all(by.className(dxListItem))
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(selectedItemClass);
    const clearButton = await browser.findElements(by.className('dx-icon'));

    await clearButton[3].click();

    expect(
      await page
        .getSelectablePropertiesById(0)
        .all(by.className(dxListItem))
        .get(1)
        .getAttribute(classAttribute)
    ).not.toContain(selectedItemClass);
  });

  it('test if filetering after search is working properly', async () => {
    await page.selectManufacturer(0);

    await page.selectManufacturer(1);

    await page.getSearchSelectBoxByID(0).click();
    const numberOfItemsBeforeSearch = await page
      .getSelectablePropertiesById(0)
      .all(by.className(dxListItem))
      .count();
    expect(numberOfItemsBeforeSearch).toBe(4);
    await page.sendKeyEvent('F');
    const numberOfItemsAfterSearch = await page
      .getSelectablePropertiesById(0)
      .all(by.className(dxListItem))
      .count();
    expect(numberOfItemsAfterSearch).toBe(1);
  });
});
