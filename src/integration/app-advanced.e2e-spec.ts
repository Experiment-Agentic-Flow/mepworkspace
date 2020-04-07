// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { AppPage } from '../support/app.po';
// import { browser, protractor, by, element } from 'protractor';
// import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

// describe('Element Selector Advanced', async () => {
//   let page: AppPage;
//   let index = 0;
//   const defaultTime = 500;
//   const numberOfRepeats = 5;
//   const noDataDropdownHeight = 36;
//   const disabledAttribute = 'ng-reflect-disabled';
//   const classAttribute = 'class';
//   const selectedTreeItem = 'selected-tree-item';
//   const dxListItem = 'dx-list-item';
//   const reflectFocusState = 'ng-reflect-focus-state-enabled';
//   const color = 'color';
//   const itemContent = 'dx-item-content';
//   const softselection = 'soft-selection';
//   const stateFocused = 'dx-state-focused';
//   const stateDisabled = 'dx-state-disabled';
//   const redMarginDropdown = 'red-margins';
//   const selectedItemClass = 'dx-list-item-selected';
//   const dxItem = 'dx-item dx-list-item';
//   const wrongString = 'qyzkw';
//   const fontWeightClass = 'font-weight';
//   const dxIcon = 'dx-icon';
//   const borderRedClass = 'border-red';
//   const treeviewLeaf = 'dx-treeview-node-is-leaf';
//   const treeviewNodeContainer = 'dx-treeview-node-container';
//   const dxDropdownEditorActive = 'dx-dropdowneditor-active';
//   const dxListSelect = 'dx-list-select';
//   const dxTexteditorInput = 'dx-texteditor-input';
//   const browserWaitHelper = new BrowserWaitHelper();

//   beforeAll(async () => {
//     page = new AppPage();
//   });

//   beforeEach(async () => {
//     await page.navigateTo();
//     await browser.waitForAngular();
//     await browser.driver.sleep(defaultTime);
//   });

//   // BUTTONS
//   it(' Test if tab working from cancel buttons', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(protractor.Key.TAB);
//     await browser.driver.sleep(defaultTime);

//     expect(await page.getCancelButton().getAttribute(classAttribute)).toContain(
//       stateFocused
//     );
//   });

//   it('Test if Place button is enabled when one item is soft-selected and the others are selected', async () => {
//     const selectFirstManufatcurer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufatcurer
//     );

//     await selectFirstManufatcurer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromFirstPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       0,
//       0
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromFirstPropertiesTableList
//     );

//     await itemFromFirstPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromSecondPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       1,
//       0
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromSecondPropertiesTableList
//     );

//     await itemFromSecondPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     expect(await page.getOkButton().getAttribute(disabledAttribute)).toBe(
//       'false'
//     );
//   });

//   it('Test if tab working from place buttons', async () => {
//     const numberOfSelectableProperties = await page
//       .getSelectableProperties()
//       .count();
//     const selectGenericProductLine = page.getGenericProductLine();
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectGenericProductLine
//     );

//     await selectGenericProductLine.click();
//     await browser.driver.sleep(defaultTime);

//     const selectCopperProductLine = page.getCopperProductLine();
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectCopperProductLine
//     );

//     await selectCopperProductLine.click();
//     await browser.driver.sleep(defaultTime);

//     for (index = 0; index < numberOfSelectableProperties; index++) {
//       const selectablePropertiesById = page
//         .getSelectablePropertiesById(index)
//         .all(by.className(dxListItem))
//         .first();

//       await browserWaitHelper.waitForElementToBeClickable(
//         selectablePropertiesById
//       );

//       await selectablePropertiesById.click();
//       await browser.driver.sleep(defaultTime);
//     }

//     await page.sendKeyEvent(protractor.Key.TAB);
//     await browser.driver.sleep(defaultTime);

//     expect(await page.getOkButton().getAttribute(classAttribute)).toContain(
//       stateFocused
//     );
//   });

//   // ALERTS
//   it('Display noData warning with correct icon', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondItem = page.getItem(1);
//     await browserWaitHelper.waitForElementToBeClickable(selectSecondItem);

//     await selectSecondItem.click();
//     await browser.driver.sleep(defaultTime);

//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectThirdManufacturer = page.getManufacturer(2);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectThirdManufacturer
//     );

//     await selectThirdManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const alert = page.getAllert();
//     await browserWaitHelper.verifyElementPresence(alert);

//     expect(
//       await element
//         .all(by.tagName('i'))
//         .get(0)
//         .getAttribute(classAttribute)
//     ).toContain('fa-exclamation-triangle');
//   });

//   it('Check error messages', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondItem = page.getItem(1);
//     await browserWaitHelper.waitForElementToBeClickable(selectSecondItem);

//     await selectSecondItem.click();
//     await browser.driver.sleep(defaultTime);

//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectThirdManufacturer = page.getManufacturer(2);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectThirdManufacturer
//     );

//     await selectThirdManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     expect(page.getErrorMessage().getText()).toEqual(
//       'The selected content isn’t available. Please try a different selection.'
//     );
//     const emptyMessages = page.getEmptyMessages();
//     for (let i = 0; i < (await emptyMessages.count()); i++) {
//       expect(await emptyMessages.get(i).getText()).toEqual(
//         'No data to display'
//       );
//     }
//   });

//   // DROPDOWNS
//   it('Test initial state of dropdowns', async () => {
//     expect(
//       await page.getDisciplineFilter().getAttribute(classAttribute)
//     ).toContain(stateDisabled);
//     expect(
//       await page.getFittingsFilter().getAttribute(classAttribute)
//     ).not.toContain(stateDisabled);
//   });

//   it('Test the open of the dropdown', async () => {
//     const openDropdown = page.getDropDownArrow().get(1);
//     await browserWaitHelper.waitForElementToBeClickable(openDropdown);

//     await openDropdown.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page.getFittingsFilter().getAttribute(classAttribute)
//     ).toContain(dxDropdownEditorActive);
//   });

//   it('Test if element remains selected after the dropdown is closed', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     const selectThirdItem = page.getItem(2);
//     await browserWaitHelper.waitForElementToBeClickable(selectThirdItem);

//     await selectThirdItem.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page.getFittingsFilter().getAttribute(classAttribute)
//     ).not.toContain(dxDropdownEditorActive);
//     expect(
//       await page
//         .getItems()
//         .get(2)
//         .getAttribute(classAttribute)
//     ).toContain(selectedItemClass);
//   });

//   it('Test if there is a red border when no item can be selected from dropdown after search', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     await browser
//       .actions()
//       .sendKeys(wrongString)
//       .perform();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page.getFittingsFilter().getAttribute(classAttribute)
//     ).toContain(redMarginDropdown);
//   });

//   it('Test if dropdown height and border resets every time', async () => {
//     for (let i = 0; i < numberOfRepeats; ++i) {
//       const fittingsFilter = page.getFittingsFilter();
//       await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//       await fittingsFilter.click();
//       await browser.driver.sleep(defaultTime);

//       await browser
//         .actions()
//         .sendKeys(wrongString)
//         .perform();
//       await browser.driver.sleep(defaultTime);

//       expect(await page.getDropDown().getAttribute(classAttribute)).toContain(
//         redMarginDropdown
//       );
//       expect((await page.getDropDownContent().getSize()).height).toEqual(
//         noDataDropdownHeight
//       );

//       await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//       await fittingsFilter.click();
//       await browser.driver.sleep(defaultTime);

//       expect(await page.getDropDown().isDisplayed()).toEqual(false);

//       expect(
//         await page.getFittingsFilter().getAttribute(classAttribute)
//       ).not.toContain(redMarginDropdown);
//     }
//   });

//   it('Test if dropdown resets and is removed upon every selection', async () => {
//     for (let i = 0; i < numberOfRepeats; ++i) {
//       const fittingsFilter = page.getFittingsFilter();
//       await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//       await fittingsFilter.click();
//       await browser.driver.sleep(defaultTime);

//       const selectSecondItem = page.getItem(1);
//       await browserWaitHelper.waitForElementToBeClickable(selectSecondItem);

//       await selectSecondItem.click();
//       await browser.driver.sleep(defaultTime);

//       expect(await page.getDropDown().isDisplayed()).toEqual(false);

//       await page.getFittingsFilter().click();
//       await browser.driver.sleep(defaultTime);

//       const selectFirstItem = page.getItem(0);
//       await browserWaitHelper.waitForElementToBeClickable(selectFirstItem);

//       await selectFirstItem.click();
//       await browser.driver.sleep(defaultTime);

//       expect(await page.getDropDown().isDisplayed()).toEqual(false);
//     }
//   });

//   it('Test if after a wrong search there is a selected item in dropdown', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     const selectThirdItem = page.getItem(2);
//     await browserWaitHelper.waitForElementToBeClickable(selectThirdItem);

//     await selectThirdItem.click();
//     await browser.driver.sleep(defaultTime);

//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     await browser
//       .actions()
//       .sendKeys(wrongString)
//       .perform();
//     await browser.driver.sleep(defaultTime);

//     await browser
//       .actions()
//       .mouseMove(await page.getFittingsFilter(), { x: 500, y: 500 })
//       .click()
//       .perform();
//     await browser.driver.sleep(defaultTime);

//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getItems()
//         .get(2)
//         .getAttribute(classAttribute)
//     ).toContain(selectedItemClass);
//   });

//   it('Test if we are focusing on an item it has a light blue background', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(protractor.Key.ARROW_DOWN);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getItems()
//         .get(1)
//         .getAttribute(classAttribute)
//     ).toContain(stateFocused);
//   });

//   it('Test if there are no results after search in fitting filter', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(wrongString);
//     await browser.driver.sleep(defaultTime);

//     // can not be tested with EC because the element should not be present
//     expect(await element(by.className(dxItem)).isPresent()).toBe(false);
//   });

//   it('Test if searched value matches any item, the first item found must be focused', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     for (index = 0; index < 4; index++) {
//       await page.sendKeyEvent(protractor.Key.BACK_SPACE);
//       await browser.driver.sleep(defaultTime);
//     }
//     await page.sendKeyEvent('c');
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getItems()
//         .get(0)
//         .getAttribute(classAttribute)
//     ).toContain(stateFocused);
//   });

//   it('Test if red border does not appear if you search part of an existing fitting', async () => {
//     const resetButtonFitting = page.getResetButtonFittingFilter();
//     await browserWaitHelper.verifyElementPresence(resetButtonFitting);
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent('nd');
//     expect(
//       await page.getFittingsFilter().getAttribute(classAttribute)
//     ).not.toContain(redMarginDropdown);
//   });

//   // LISTS
//   it('Test that the user cannot write in a disabled search from the lists', async () => {
//     const numberOfSearchBox = (await page.getSearchSelectBox().count()) - 1;

//     for (index = 0; index < numberOfSearchBox; index++) {
//       expect(
//         await page.getSearchSelectBoxByID(index).getAttribute(classAttribute)
//       ).toContain(stateDisabled);

//       expect(await page.getSearchSelectBoxByID(index).isEnabled()).toBe(true);

//       expect(
//         await page.getSearchSelectBoxByID(index).getAttribute(reflectFocusState)
//       ).toMatch('false');
//     }
//   });

//   it('Deselecting a soft selected value shouldn’t make the text value white', async () => {
//     await page.softSelectionFlow(dxListItem, 0);
//     await browser.driver.sleep(defaultTime);

//     const itemFromThirdPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       2,
//       0
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromThirdPropertiesTableList
//     );

//     await itemFromThirdPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromThirdPropertiesTableList
//     );

//     await itemFromThirdPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .first()
//         .getCssValue(color)
//     ).not.toBe('rgba(0,0,0,1)');
//   });

//   it('Deselecting a value should lose focus from the item', async () => {
//     await page.softSelectionFlow(dxListItem, 0);
//     await browser.driver.sleep(defaultTime);

//     const itemFromThirdPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       2,
//       0
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromThirdPropertiesTableList
//     );

//     await itemFromThirdPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromThirdPropertiesTableList
//     );

//     await itemFromThirdPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .first()
//         .getAttribute(classAttribute)
//     ).not.toContain(stateFocused);
//   });

//   it('In case of soft-selection the hover should be on the available item at its text value shoud be black ', async () => {
//     await page.softSelectionFlow(dxListItem, 0);
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(protractor.Key.TAB);
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(protractor.Key.TAB);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .first()
//         .getCssValue(color)
//     ).toBe('rgba(255, 255, 255, 1)');
//   });

//   it('Test if softselection is working good', async () => {
//     await page.softSelectionFlow(dxListItem, 1);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .get(1)
//         .element(by.className(itemContent))
//         .getAttribute(classAttribute)
//     ).toContain(softselection);
//   });

//   it('Test if items that are not soft selected are disabled', async () => {
//     await page.softSelectionFlow(dxListItem, 1);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .get(0)
//         .getAttribute(classAttribute)
//     ).toContain(stateDisabled);
//   });

//   it('Test if an item is soft selected and we change the productline, the item is not soft selected anymore', async () => {
//     await page.softSelectionFlow(dxListItem, 1);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .get(1)
//         .element(by.className(itemContent))
//         .getAttribute(classAttribute)
//     ).toContain(softselection);

//     const selectThirdManufacturer = page.getManufacturer(2);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectThirdManufacturer
//     );

//     await selectThirdManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .get(1)
//         .getAttribute(classAttribute)
//     ).not.toContain(softselection);
//   });

//   it('Test if an item is soft selected and we change the previous selection, the item is not soft selected anymore', async () => {
//     await page.softSelectionFlow(dxListItem, 1);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .get(1)
//         .element(by.className(itemContent))
//         .getAttribute(classAttribute)
//     ).toContain(softselection);

//     const itemFromSecondPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       1,
//       5
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromSecondPropertiesTableList
//     );

//     await itemFromSecondPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .get(1)
//         .getAttribute(classAttribute)
//     ).not.toContain(softselection);
//   });

//   it('Test if soft selection is made both from left to right and right to left on lists', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromFirstPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       0,
//       1
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromFirstPropertiesTableList
//     );

//     await itemFromFirstPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromThirdPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       2,
//       1
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromThirdPropertiesTableList
//     );

//     await itemFromThirdPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(1)
//         .all(by.className(dxListItem))
//         .get(1)
//         .element(by.className(itemContent))
//         .getAttribute(classAttribute)
//     ).toContain(softselection);
//   });

//   it('Test if searched value does not exist in list a red border will appear', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     for (index = 0; index < 3; index++) {
//       const getSearchSelectBoxByID = page.getSearchSelectBoxByID(index);
//       await browserWaitHelper.waitForElementToBeClickable(
//         getSearchSelectBoxByID
//       );

//       await getSearchSelectBoxByID.click();
//       await browser.driver.sleep(defaultTime);

//       await page.sendKeyEvent(wrongString);
//       await browser.driver.sleep(defaultTime);
//       expect(
//         await page.getSearchSelectBoxByID(index).getAttribute(classAttribute)
//       ).toContain(borderRedClass);
//     }
//   });

//   it('Test if there are no results after search in selectable properties', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(wrongString);
//     await browser.driver.sleep(defaultTime);

//     const getSearchSelectBoxByID = page.getSearchSelectBoxByID(0);
//     await browserWaitHelper.waitForElementToBeClickable(getSearchSelectBoxByID);

//     await getSearchSelectBoxByID.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(wrongString);
//     await browser.driver.sleep(defaultTime);

//     // can not be tested with EC because the element should not be present
//     expect(
//       await element
//         .all(by.className('dx-scrollview-content'))
//         .get(0)
//         .element(by.className(dxItem))
//         .isPresent()
//     ).toBe(false);
//   });

//   it('Test if there is a single option in list after search and press enter to select that option it must be displayed in searchBox with font-weight bold', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const getSearchSelectBoxByID = page.getSearchSelectBoxByID(0);
//     await browserWaitHelper.waitForElementToBeClickable(getSearchSelectBoxByID);

//     await getSearchSelectBoxByID.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent('F');
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(protractor.Key.ENTER);
//     await browser.driver.sleep(defaultTime);
//     expect(
//       await page
//         .getSelectablePropertiesById(0)
//         .all(by.className(dxListItem))
//         .get(3)
//         .getAttribute(classAttribute)
//     ).toContain(selectedItemClass);
//     const inputElement = await element
//       .all(by.className('property-container'))
//       .get(0)
//       .all(by.className(dxListSelect))
//       .get(0)
//       .all(by.className(dxTexteditorInput));
//     expect(await inputElement[0].getCssValue(fontWeightClass)).toBe('700');
//   });

//   it('Test if clear button from list resets the content of the list and deletes the value from list searchBox', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromFirstPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       0,
//       1
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromFirstPropertiesTableList
//     );

//     await itemFromFirstPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     const elementName = element.all(by.className(dxListSelect));
//     await browserWaitHelper.waitForElementToBeClickable(elementName.get(1));

//     await elementName.get(1).click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(0)
//         .all(by.className(dxListItem))
//         .get(1)
//         .getAttribute(classAttribute)
//     ).toContain(selectedItemClass);
//     const clearButtons = element.all(by.className(dxIcon));
//     await browserWaitHelper.waitForElementToBeClickable(clearButtons.get(3));

//     await clearButtons.get(3).click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(0)
//         .all(by.className(dxListItem))
//         .get(1)
//         .getAttribute(classAttribute)
//     ).not.toContain(selectedItemClass);
//   });

//   it('Test if filtering after search is working properly', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const getSearchSelectBoxByID = page.getSearchSelectBoxByID(0);
//     await browserWaitHelper.waitForElementToBeClickable(getSearchSelectBoxByID);

//     await getSearchSelectBoxByID.click();
//     await browser.driver.sleep(defaultTime);

//     const numberOfItemsBeforeSearch = await page
//       .getSelectablePropertiesById(0)
//       .all(by.className(dxListItem))
//       .count();
//     expect(numberOfItemsBeforeSearch).toBe(4);
//     await page.sendKeyEvent('F');
//     await browser.driver.sleep(defaultTime);

//     const numberOfItemsAfterSearch = await page
//       .getSelectablePropertiesById(0)
//       .all(by.className(dxListItem))
//       .count();
//     expect(numberOfItemsAfterSearch).toBe(1);
//   });

//   // TREEVIEW
//   it('No border-red should exists on tree-view when opening the app', async () => {
//     expect(await page.getTreeView().getAttribute(classAttribute)).not.toContain(
//       borderRedClass
//     );
//   });

//   it('Check if when opening the app there are two manufacturer displayed', async () => {
//     const numberOfProductLine = await element(
//       by.className(treeviewNodeContainer)
//     )
//       .all(by.className('dx-treeview-item'))
//       .count();
//     expect(numberOfProductLine).toBe(2);
//   });

//   it('There is no child available until the tree is not expand', async () => {
//     // can not be tested with EC because the element should not be present
//     expect(await element(by.className(treeviewLeaf)).isPresent()).toBe(false);
//   });

//   it('Check if when a node from manufacturer tree is selected there are leaves', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const treeViewLeafPresence = element
//       .all(by.className(treeviewLeaf))
//       .first();
//     await browserWaitHelper.verifyElementPresence(treeViewLeafPresence);
//   });

//   // it('Check if filtering is working properly on tree', async () => {
//   //   await page.getFittingsFilter().click();
//   //   await browser.driver.sleep(defaultTime);

//   //   await page.selectItem(0);
//   //   await browser.driver.sleep(4 * defaultTime);

//   //   await page
//   //     .getSearchBox()
//   //     .get(0)
//   //     .click();
//   //   await browser.driver.sleep(defaultTime);

//   //   await page.sendKeyEvent('co');
//   //   await browser.driver.sleep(defaultTime);

//   //   const numberOfProductLine = await element
//   //     .all(by.className(treeviewNodeContainer))
//   //     .first()
//   //     .all(by.className(treeviewLeaf))
//   //     .count();
//   //   expect(numberOfProductLine).toBe(1);
//   // });

//   it('Check if there is a single possible match after search and press enter the available item will be selected', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     const selectThirdItem = page.getItem(2);
//     await browserWaitHelper.waitForElementToBeClickable(selectThirdItem);

//     await selectThirdItem.click();
//     await browser.driver.sleep(defaultTime);

//     const getSearchBox = page.getSearchBox().get(0);
//     await browserWaitHelper.waitForElementToBeClickable(getSearchBox);

//     await getSearchBox.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent('co');
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(protractor.Key.ENTER);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getTreeViewItem()
//         .get(1)
//         .getAttribute(classAttribute)
//     ).toContain(selectedTreeItem);
//   });

//   it('Check if the searched element has no matches a red border to appear', async () => {
//     const fittingsFilter = page.getFittingsFilter();
//     await browserWaitHelper.waitForElementToBeClickable(fittingsFilter);

//     await fittingsFilter.click();
//     await browser.driver.sleep(defaultTime);

//     const selectThirdItem = page.getItem(2);
//     await browserWaitHelper.waitForElementToBeClickable(selectThirdItem);

//     await selectThirdItem.click();
//     await browser.driver.sleep(defaultTime);

//     const getSearchBox = page.getSearchBox().get(0);
//     await browserWaitHelper.waitForElementToBeClickable(getSearchBox);

//     await getSearchBox.click();
//     await browser.driver.sleep(defaultTime);

//     await page.sendKeyEvent(wrongString);
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSearchBox()
//         .get(0)
//         .getAttribute(classAttribute)
//     ).toContain(borderRedClass);
//   });

//   it('check if we selected an item from tree it has blue-mid background color', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getTreeViewItem()
//         .get(1)
//         .getAttribute(classAttribute)
//     ).toContain(selectedTreeItem);
//   });

//   it('Check if we select something and the we press clear button the selection will be reset', async () => {
//     // ????
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getTreeViewItem()
//         .get(1)
//         .getAttribute(classAttribute)
//     ).toContain(selectedTreeItem);

//     // const clearButton = await browser.findElements(by.className(dxIcon));
//     const clearButton = element.all(by.className(dxIcon));
//     await browserWaitHelper.waitForElementToBeClickable(clearButton.get(2));

//     await clearButton.get(2).click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getTreeViewItem()
//         .get(1)
//         .getAttribute(classAttribute)
//     ).not.toContain(selectedTreeItem);
//   });

//   it('Check if selected item has a font weight bold', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const inputElement = await page
//       .getSearchBox()
//       .first()
//       .all(by.className('dx-texteditor-container'))
//       .get(0)
//       .all(by.className('dx-texteditor-input-container'))
//       .get(0)
//       .all(by.className(dxTexteditorInput));
//     expect(await inputElement[0].getCssValue(fontWeightClass)).toBe('700');
//   });

//   // GENERAL FLOW
//   it('Test if when we select an item from last list there is a soft-selected item in the previous list and there are filtered items in the other lists', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromThirdPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       2,
//       7
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromThirdPropertiesTableList
//     );

//     await itemFromThirdPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(0)
//         .all(by.className(dxListItem))
//         .get(3)
//         .getAttribute(classAttribute)
//     ).toContain(stateDisabled);

//     expect(
//       await page
//         .getSelectablePropertiesById(1)
//         .all(by.className(itemContent))
//         .get(7)
//         .getAttribute(classAttribute)
//     ).toContain(softselection);
//   });

//   it('Test if you search for a disabled item', async () => {
//     const selectFirstManufacturer = page.getManufacturer(0);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectFirstManufacturer
//     );

//     await selectFirstManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const selectSecondManufacturer = page.getManufacturer(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       selectSecondManufacturer
//     );

//     await selectSecondManufacturer.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromFirstPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       0,
//       1
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromFirstPropertiesTableList
//     );

//     await itemFromFirstPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     const itemFromSecondPropertiesTableList = page.getItemFromPropertiesTableList(
//       dxListItem,
//       1,
//       2
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       itemFromSecondPropertiesTableList
//     );

//     await itemFromSecondPropertiesTableList.click();
//     await browser.driver.sleep(defaultTime);

//     const searchSelectBoxByID = page.getSearchSelectBoxByID(2);
//     await browserWaitHelper.waitForElementToBeClickable(searchSelectBoxByID);

//     await searchSelectBoxByID.click();
//     await browser.driver.sleep(defaultTime);
//     await page.sendKeyEvent('28');
//     await browser.driver.sleep(defaultTime);

//     expect(
//       await page
//         .getSelectablePropertiesById(2)
//         .all(by.className(dxListItem))
//         .get(0)
//         .getAttribute(classAttribute)
//     ).toContain(stateDisabled);
//   });
// });
