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
  const disabledAttribute = 'ng-reflect-disabled';
  const classAttribute = 'class';
  const selectedTreeItem = 'selected-tree-item';
  const dxStateFocused = 'dx-state-focused';
  const sleepTime = 1500; // before 500
  const dataPlaceholder = 'data-dx_placeholder';
  const browserWaitHelper = new BrowserWaitHelper();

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

  it('Should check the order of the TAB elements', async () => {
    await page.selectFirstItemOfEveryPickbox();
    await browser.driver.sleep(sleepTime);

    const tabResetClick = page.getTabResetClick();
    await browserWaitHelper.verifyElementPresence(tabResetClick);
    await browserWaitHelper.waitForElementToBeClickable(tabResetClick);

    await tabResetClick.click();
    await browser.driver.sleep(sleepTime);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(
      await page.getFittingsFilter().getAttribute(classAttribute)
    ).toContain(dxStateFocused);

    await page.sendKeyEvent(protractor.Key.TAB);
    await browser.driver.sleep(sleepTime);

    expect(await page.selectSearchBox(0)).toContain(dxStateFocused);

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
    const selectGenericProductLine = page.getGenericProductLine();
    await browserWaitHelper.waitForElementToBeClickable(
      selectGenericProductLine
    );

    await selectGenericProductLine.click();
    await browser.driver.sleep(sleepTime);

    const selectCopperProductLine = page.getCopperProductLine();
    await browserWaitHelper.waitForElementToBeClickable(
      selectCopperProductLine
    );

    await selectCopperProductLine.click();
    await browser.driver.sleep(sleepTime);

    expect(
      await page
        .getTreeViewItem()
        .get(1)
        .getAttribute(classAttribute)
    ).toContain(selectedTreeItem);
  });

  // it('Should check if the value selected appears in the text box', async () => {
  //   const selectSecondManufacturer = page.getManufacturer(1);
  //   await browserWaitHelper.waitForElementToBeClickable(
  //     selectSecondManufacturer
  //   );

  //   await selectSecondManufacturer.click();
  //   await browser.driver.sleep(sleepTime);

  //   const selectThirdManufacturer = page.getManufacturer(2);
  //   await browserWaitHelper.waitForElementToBeClickable(
  //     selectThirdManufacturer
  //   );

  //   await selectThirdManufacturer.click();
  //   await browser.driver.sleep(sleepTime);

  //   const selectionText = await page
  //     .getTreeViewItem()
  //     .get(2)
  //     .getText();

  //   // console.log(await page.getSearchBox().first());

  //   // expect(
  //   //   await page
  //   //     .getSearchBox()
  //   //     .first()
  //   //     .getText()
  //   //   // .element(by.className('dx-texteditor-input'))
  //   //   // .getText()
  //   // ).toEqual(selectionText);

  //   expect(
  //     await page
  //       .getSearchBox()
  //       .first()
  //       .getAttribute(valueAttribute)
  //   ).toEqual(selectionText);
  // });

  // // OK CANCEL BUTTONS
  // it('Should check if the button Place is disabled on start and Cancel is enabled', async () => {
  //   expect(await page.getOkButton().getAttribute(disabledAttribute)).toBe(
  //     'true'
  //   );
  //   expect(await page.getCancelButton().getAttribute(disabledAttribute)).toBe(
  //     'false'
  //   );
  // });

  // it('Should check if place button is not disabled after selection', async () => {
  //   await page.selectFirstItemOfEveryPickbox();
  //   await browser.driver.sleep(sleepTime);

  //   expect(await page.getOkButton().getAttribute(disabledAttribute)).toBe(
  //     'false'
  //   );
  // });

  // FILTERS
  it('Should check if the fitting is changed', async () => {
    const fittingsFilter = page.getFittingsFilter();
    await browserWaitHelper.verifyElementPresence(fittingsFilter);
    await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

    await fittingsFilter.click();
    await browser.driver.sleep(sleepTime);

    const previousSelectedElement = await page
      .getFittingsFilter()
      .element(
        by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container')
      )
      .element(by.tagName('input'))
      .getAttribute('value');

    const selectSecondItem = page.getItem(1);
    await browserWaitHelper.waitForElementToBeClickable(selectSecondItem);

    await selectSecondItem.click();
    await browser.driver.sleep(sleepTime);

    const currentSelectedElement = await page
      .getFittingsFilter()
      .element(
        by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container')
      )
      .element(by.tagName('input'))
      .getAttribute('value');

    expect(currentSelectedElement).not.toEqual(previousSelectedElement);
  });

  // TOOLTIP
  it('Should check if the tooltip is visible on hover', async () => {
    await browser
      .actions()
      .mouseMove(page.getDiameterSign().first())
      .perform();
    await browser.driver.sleep(sleepTime);

    const tooltipVisibility = page.getTooltip().first();
    await browserWaitHelper.verifyElementVisibility(tooltipVisibility);
  });

  // // LOADING SCREEN
  // // ToDo: loading screen isn't tested correct
  // it('Should check if the loading screen appears on the tree view and SP', async () => {
  //   const fittingsFilter = page.getFittingsFilter();
  //   await browserWaitHelper.verifyElementPresence(fittingsFilter);
  //   await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

  //   await fittingsFilter.click();
  //   await browser.driver.sleep(sleepTime);

  //   const selectFourthItem = page.getItem(3);
  //   await browserWaitHelper.waitForElementToBeClickable(selectFourthItem);

  //   await selectFourthItem.click();
  //   await browser.driver.sleep(sleepTime);
  //   //   expect(
  //   //   await browser.isElementPresent( page.getLoadingScreenOnTreeView())
  //   // ).toBe(true);
  //   // const getLoadingScreenOnTreeView = page.getLoadingScreenOnTreeView();
  //   // await browserWaitHelper.verifyElementPresence(getLoadingScreenOnTreeView, 'Loading screen on tree view is not present');

  //   // await browser.refresh();
  //   // await browser.driver.sleep(sleepTime);

  //   // await page.selectFirstItemOfEveryPickbox();
  //   // await browser.driver.sleep(sleepTime);

  //   // const loadingScreenOnSelectableProperties = page.getLoadingScreenOnSelectableProperties();
  //   // await browserWaitHelper.verifyElementPresence(loadingScreenOnSelectableProperties, "Loading screen on selectable properties is not present");
  //   // await browser.driver.sleep(sleepTime);
  // });

  it('Correct translates', async () => {
    const disciplineLabel = page.getDisciplineLabel();
    await browserWaitHelper.verifyElementTextPresence(
      disciplineLabel,
      'Discipline'
    );

    const fittingsLabel = page.getFittingsLabel();
    await browserWaitHelper.verifyElementTextPresence(
      fittingsLabel,
      'Fittings'
    );

    const productlineLabel = page.getProductLineLabel();
    await browserWaitHelper.verifyElementTextPresence(
      productlineLabel,
      'Product line'
    );

    const typeLabel = page.getTypeLabel();
    await browserWaitHelper.verifyElementTextPresence(typeLabel, 'Type');

    const incomingLabel = page.getIncomingLabel();
    await browserWaitHelper.verifyElementTextPresence(
      incomingLabel,
      'Incoming Ø'
    );

    const outgoingLabel = page.getOutgoingLabel();
    await browserWaitHelper.verifyElementTextPresence(
      outgoingLabel,
      'Outgoing Ø'
    );

    const placeholderList = page.getPlaceholders();
    for (let i = 0; i < (await placeholderList.count()); i++) {
      expect(
        await placeholderList.get(i).getAttribute(dataPlaceholder)
      ).toEqual('Search/select');
    }

    const emptyMessages = page.getEmptyMessages();
    for (let i = 0; i < (await emptyMessages.count()); i++) {
      const emptyMessage = emptyMessages.get(i);
      await browserWaitHelper.verifyElementTextPresence(
        emptyMessage,
        'No product line selected'
      );
    }

    const okButtonAriaLabelAttribute = page.getOkButton();
    await browserWaitHelper.verifyElementTextPresence(
      okButtonAriaLabelAttribute,
      'Place'
    );

    const cancelButtonAriaLabelAttribute = page.getCancelButton();
    await browserWaitHelper.verifyElementTextPresence(
      cancelButtonAriaLabelAttribute,
      'Cancel'
    );
  });
});
