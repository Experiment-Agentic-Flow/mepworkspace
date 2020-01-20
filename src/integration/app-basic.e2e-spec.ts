/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

fdescribe('Element Selector Basic', async () => {
  let page: AppPage;
  let index = 0;
  const localhost = 'http://localhost:4200/';
  const valueAttribute = 'ng-reflect-value';
  const disabledAttribute = 'ng-reflect-disabled';
  const classAttribute = 'class';
  const selectedTreeItem = 'selected-tree-item';
  const dxStateFocused = 'dx-state-focused';
  const sleepTime = 500;
  const dataPlaceholder = 'data-dx_placeholder';
  const ariaLabel = 'aria-label';
  const browserWaitHelper = new BrowserWaitHelper();
  const EC = protractor.ExpectedConditions;

  beforeAll(async () => {
    page = new AppPage();
  });
  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  // GENERAL
  it('Page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('Should check if the components are on page', async () => {
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();
    // expect(
    //   await browser.isElementPresent(await page.getDisciplineFilter())
    // ).toEqual(true);
    const isDisciplineFilterPresent = page.getDisciplineFilter();
    browserWaitHelper.waitForElement(isDisciplineFilterPresent, "Discipline filter is not present");

    // expect(
    //   await browser.isElementPresent(await page.getFittingsFilter())
    // ).toEqual(true);
    const isFittingsFilterPresent = page.getFittingsFilter();
    browserWaitHelper.waitForElement(isFittingsFilterPresent, "Fitting filter is not present");

    // expect(await browser.isElementPresent(await page.getTreeView())).toEqual(
    //   true
    // );
    const isTreeViewPresent = page.getTreeView();
    browserWaitHelper.waitForElement(isTreeViewPresent,"Tree view is not present ");

    for (index = 0; index < numberOfSelectableProperties; index++) {
      // expect(
      //   await browser.isElementPresent(
      //     await page.getSelectablePropertiesById(index)
      //   )
      // ).toEqual(true);
      const selectablePropertiesById = page.getSelectablePropertiesById(index);
      browserWaitHelper.waitForElement(selectablePropertiesById, "Selectable property is not present");

    }
    // expect(
    //   await browser.isElementPresent(await page.getOkCancelButtons())
    // ).toEqual(true);
    const okCancelButtons = page.getOkCancelButtons();
    browserWaitHelper.waitForElement(okCancelButtons, "Ok cancel button is not present");
  });

  it('Should check the order of the TAB elements', async () => {
    await page.selectFirstItemOfEveryPickbox();
    await browser.driver.sleep(sleepTime);

    const tabResetClick = page.getTabResetClick();
    browserWaitHelper.waitForElement(tabResetClick, "Tab reset is not present");
    browserWaitHelper.waitForElementToBeClickable(tabResetClick);

    await tabResetClick.click();
    await browser.driver.sleep(sleepTime);
    // await page.getTabResetClick().click();
    // await browser.driver.sleep(sleepTime);
    
    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(
      await page.getFittingsFilter().getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(0)).toContain(dxStateFocused);
    const selectFirstSearchBox = page.selectSearchBox(0);
    browserWaitHelper.waitForElement(selectFirstSearchBox, "First select box is not present");

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getTreeView().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(1)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(
      await page.getSelectablePropertiesById(0).getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(2)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(
      await page.getSelectablePropertiesById(1).getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(3)).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(
      await page.getSelectablePropertiesById(2).getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getOkButton().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.getCancelButton().getAttribute(classAttribute)).toContain(
      dxStateFocused
    );
  });

  // TREE VIEW
  it('Should select an item when you have a perfect match', async () => {
    await page.selectCopperProductLine();
    await browser.driver.sleep(sleepTime);

    expect(
      await page
        .getTreeViewItem()
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(selectedTreeItem);
  });

  it('Should check if the value selected appears in the text box', async () => {
    await page.selectManufacturer(1);
    await browser.driver.sleep(sleepTime);

    await page.selectManufacturer(2);
    await browser.driver.sleep(sleepTime);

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
    expect(await page.getOkButton().getAttribute(disabledAttribute)).toBe(
      'true'
    );
    expect(await page.getCancelButton().getAttribute(disabledAttribute)).toBe(
      'false'
    );
  });

  it('Should check if place button is not disabled after selection', async () => {
    await page.selectFirstItemOfEveryPickbox();
    await browser.driver.sleep(sleepTime);

    expect(await page.getOkButton().getAttribute(disabledAttribute)).toBe(
      'false'
    );
  });

  // FILTERS
  it('Should check if the fitting is changed', async () => {
    const fittingFilter = page.getFittingsFilter();
    browserWaitHelper.waitForElement(fittingFilter, "Filter fittings is not present");
    browserWaitHelper.waitForElementToBeClickable(fittingFilter);

    await fittingFilter.click();
    await browser.driver.sleep(sleepTime);

    //await page.getFittingsFilter().click();
    // await browser.driver.sleep(sleepTime);

     const previousSelectedElement = await page
       .getFittingsFilter()
       .getAttribute(valueAttribute);

    await page.selectItem(1);
    await browser.driver.sleep(sleepTime);

    const currentSelectedElement = await page
        .getFittingsFilter()
        .getAttribute(valueAttribute);

    expect(currentSelectedElement).not.toEqual(previousSelectedElement);
  });

  // TOOLTIP
  it('Should check if the tooltip is visible on hover', async () => {
    await browser
      .actions()
      .mouseMove(await page.getDiameterSign().first())
      .perform();
    await browser.driver.sleep(sleepTime);

    const tooltipPresence = await page.getTooltip().first();
    browserWaitHelper.waitForElement(tooltipPresence, "Tool tip is not present");
    // expect(
    //   await page
    //     .getTooltip()
    //     .first()
    //     .isPresent()
    // ).toEqual(true);
  });

  // LOADING SCREEN
  it('Should check if the loading screen appears on the tree view and SP', async () => {
    // await page.getFittingsFilter().click();
    // await browser.driver.sleep(sleepTime);
    const fittingFilter = page.getFittingsFilter();
    browserWaitHelper.waitForElement(fittingFilter, "Fittings filter is not present");
    browserWaitHelper.waitForElementToBeClickable(fittingFilter);

    await fittingFilter.click();
    await browser.driver.sleep(sleepTime);

    await page.selectItem(1);
    await browser.driver.sleep(sleepTime);

    // expect(
    //   await browser.isElementPresent(await page.getLoadingScreenOnTreeView())
    // );
    browserWaitHelper.timeout;
    const loadingScreenOnTreeView = page.getLoadingScreenOnTreeView();
    browserWaitHelper.waitForElement(loadingScreenOnTreeView, "Loading screen is not present");

    await browser.refresh();
    await browser.driver.sleep(sleepTime);

    await page.selectFirstItemOfEveryPickbox();
    await browser.driver.sleep(sleepTime);

    // expect(
    //   await browser.isElementPresent(
    //     await page.getLoadingScreenOnSelectableProperties()
    //   )
    // );
    const loadingScreenOnSelectableProperties = page.getLoadingScreenOnSelectableProperties();
    browserWaitHelper.waitForElement(loadingScreenOnSelectableProperties, "Loading screen on selectable properties is not present");
  });

  it('Correct translates', async () => {

    expect(await page.getDisciplineLabel()).toBe('Discipline');
    expect(await page.getFittingsLabel()).toBe('Fittings');

    expect(await page.getProductLineLabel()).toEqual('Product line');
    expect(await page.getTypeLabel()).toEqual('Type');
    expect(await page.getIncomingLabel()).toEqual('Incoming Ø');
    expect(await page.getOutgoingLabel()).toEqual('Outgoing Ø');

    const placeholderList = page.getPlaceholders();
    for (let i = 0; i < await placeholderList.count(); i++) {
      expect(await placeholderList.get(i).getAttribute(dataPlaceholder)).toEqual('Search/select');
    }

    const emptyMessages = page.getEmptyMessages();
    for (let i = 0; i < await emptyMessages.count(); i++) {
      expect(await emptyMessages.get(i).getText()).toEqual('No product line selected');
    }

    expect(await page.getOkButton().getAttribute(ariaLabel)).toEqual('Place');
    expect(await page.getCancelButton().getAttribute(ariaLabel)).toEqual('Cancel');
  });

});
