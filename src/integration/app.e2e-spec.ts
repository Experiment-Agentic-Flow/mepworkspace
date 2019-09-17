/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor, By } from 'protractor';
import { SSL_OP_SSLEAY_080_CLIENT_DH_BUG } from 'constants';

describe('Element Selector', async () => {
  let page: AppPage;
  let index = 0;
  const sleepTime = 3000;
  const localhost = 'http://localhost:4200/';
  const valueAttribute = 'ng-reflect-value';
  const disabledAttribute = 'ng-reflect-disabled';
  const dxStateInvisible = 'dx-state-invisible';
  const copper = 'Copper';
  const classAttribute = 'class';
  const selectedTreeItem = 'selected-tree-item';
  const dxListItem = 'dx-list-item';

  beforeEach(async () => {
    page = new AppPage();
    browser.waitForAngular();
    await page.navigateTo();
  });
  beforeAll(async () => {
    page = new AppPage();
    browser.waitForAngular();
    await page.navigateTo();
  });
  it('Page is running', async () => {
    expect(browser.baseUrl).toEqual(localhost);
    await browser.driver.sleep(sleepTime);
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
  // TREE VIEW
  it('Should select an item when you have a perfect match', async () => {
    await page
      .getTreeViewInputField()
      .get(0)
      .click();
    await browser
      .actions()
      .sendKeys(copper)
      .sendKeys(protractor.Key.ENTER)
      .perform();
    await browser.driver.sleep(sleepTime + 1000);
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
    const selection = await page
      .getTreeViewItem()
      .get(2)
      .getText();

    expect(
      await page
        .getTreeViewInputField()
        .first()
        .getAttribute(valueAttribute)
    ).toEqual(selection);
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
        .element(By.className(dxListItem))
        .click();
    }
    expect(await page.getPlaceButton().getAttribute(disabledAttribute)).toBe(
      'false'
    );
  });
  // FILTERS
  it('Should check if the fitting is changed', async () => {
    await page.getFittingsFilter().click();
    const selectedFitting = await page
      .getItems()
      .get(1)
      .getText();
    await page
      .getItems()
      .get(1)
      .click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getFittingsFilter().getAttribute(valueAttribute)).toBe(
      selectedFitting
    );
  });
  // TOOLTIP
  it('Should check if the tooltip is visible on hover', async () => {
    await browser
      .actions()
      .mouseMove(page.getDiameterSign().first())
      .perform();
    await browser.driver.sleep(sleepTime);
    expect(
      await page
        .getTooltip()
        .first()
        .getAttribute(classAttribute)
    ).toContain(dxStateInvisible);
  });
});
