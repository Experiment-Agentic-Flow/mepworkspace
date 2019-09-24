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
  const focusedState = 'dx-state-focused';
  const disableSearch = 'disable-search';
  const reflectFocusState = 'ng-reflect-focus-state-enabled';
  const color = 'color';

  beforeAll(async () => {
    page = new AppPage();
  });
  beforeEach(async () => {
    await page.navigateTo();
    browser.waitForAngular();
  });

  it(' Test if tab working from cancel buttons', async () => {
    await page
      .getTreeViewItem()
      .get(0)
      .click();

    await page.tabEvent();

    expect(await page.getCancelButton().getAttribute(classAttribute)).toContain(
      focusedState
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
      focusedState
    );
  });

  fit('Test that the user cannot write in a disabled search from the lists', async () => {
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
    await page.softSelectionFlow(dxListItem);

    await page
      .getSelectablePropertiesById(2)
      .all(by.className(dxListItem))
      .first()
      .click();

    await page
      .getSelectablePropertiesById(2)
      .all(by.className(dxListItem))
      .first()
      .click();

    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .first()
        .getCssValue(color)
    ).not.toBe('rgba(0,0,0,1)');
  });

  it('Deselecting a value should lose focus from the item', async () => {
    await page.softSelectionFlow(dxListItem);

    await page
      .getSelectablePropertiesById(2)
      .all(by.className(dxListItem))
      .first()
      .click();

    await page
      .getSelectablePropertiesById(2)
      .all(by.className(dxListItem))
      .first()
      .click();

    expect(
      await page
        .getSelectablePropertiesById(2)
        .all(by.className(dxListItem))
        .first()
        .getAttribute(classAttribute)
    ).not.toContain(focusedState);
  });

  it('the hover is on soft selected element and must have text with black color and hover gray', async () => {
    await page.softSelectionFlow(dxListItem);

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

    await page
      .getItems()
      .get(1)
      .click();

    await page
      .getTreeViewItem()
      .get(0)
      .click();

    await page
      .getTreeViewItem()
      .get(2)
      .click();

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
});
