/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor, by } from 'protractor';
import { async } from 'q';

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
  const dxStateFocused = 'dx-state-focused';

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
    expect(await browser.isElementPresent(page.getDisciplineFilter()));
    expect(await browser.isElementPresent(page.getFittingsFilter()));
    expect(await browser.isElementPresent(page.getTreeView()));
    for (index = 0; index < numberOfSelectableProperties; index++) {
      expect(
        await browser.isElementPresent(page.getSelectablePropertiesById(index))
      );
    }
    expect(await browser.isElementPresent(page.getOkCancelButtons()));
  });

  it('Should check the order of the TAB elements', async () => {
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();
    await page
      .getTreeViewItem()
      .get(0)
      .click();
    await page
      .getTreeViewItem()
      .get(1)
      .click();

    for (index = 0; index < numberOfSelectableProperties; index++) {
      await page
        .getSelectablePropertiesById(index)
        .all(by.className(dxListItem))
        .first()
        .click();
    }
    await page.getTabResetClick().click();

    await browser.driver.sleep(1000);
    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();
    expect(page.getFittingsFilter().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );
    await browser.driver.sleep(1000);
    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(
      page
        .getSearchBox()
        .get(0)
        .getAttribute(classAttribute)
    ).toContain(dxStateFocused);
    await browser.driver.sleep(1000);
    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(page.getTreeView().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );
    await browser.driver.sleep(1000);
    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(
      page
        .getSearchBox()
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(dxStateFocused);
    await browser.driver.sleep(1000);

    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(
      page.getSelectablePropertiesById(0).getAttribute(classAttribute)
    ).toContain(dxStateFocused);
    await browser.driver.sleep(1000);

    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(
      page
        .getSearchBox()
        .get(2)
        .getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await browser.driver.sleep(1000);

    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(
      page.getSelectablePropertiesById(1).getAttribute(classAttribute)
    ).toContain(dxStateFocused);
    await browser.driver.sleep(1000);

    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(
      page
        .getSearchBox()
        .get(3)
        .getAttribute(classAttribute)
    ).toContain(dxStateFocused);
    await browser.driver.sleep(1000);

    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(
      page.getSelectablePropertiesById(2).getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await browser.driver.sleep(1000);

    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(page.getPlaceButton().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );

    await browser.driver.sleep(1000);
    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();

    expect(page.getCancelButton().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );
    await browser.driver.sleep(1000);
  });

  // TREE VIEW
  it('Should select an item when you have a perfect match', async () => {
    await page
      .getSearchBox()
      .get(0)
      .click();
    await browser
      .actions()
      .sendKeys(copper)
      .sendKeys(protractor.Key.ENTER)
      .perform();

    expect(
      await page
        .getTreeViewItem()
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(selectedTreeItem);
  });

  it('Should check if the value selected appears in the text box', async () => {
    await page
      .getTreeViewItem()
      .get(1)
      .click();
    await page
      .getTreeViewItem()
      .get(2)
      .click();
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
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();
    await page
      .getTreeViewItem()
      .get(0)
      .click();
    await page
      .getTreeViewItem()
      .get(1)
      .click();

    for (index = 0; index < numberOfSelectableProperties; index++) {
      await page
        .getSelectablePropertiesById(index)
        .all(by.className(dxListItem))
        .first()
        .click();
    }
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

    await page
      .getItems()
      .get(1)
      .click();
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
});
