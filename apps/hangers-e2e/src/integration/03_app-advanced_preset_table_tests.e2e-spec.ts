// import { protractor } from 'protractor/built';
// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { AppPage } from '../support/app.po';
// import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
// import { browser, logging } from 'protractor';
// import { by, element } from 'protractor';

// describe('Advanced Preset Table tests: ', () => {
//   const page = new AppPage();
//   const browserWaitHelper = new BrowserWaitHelper();
//   const sleepTime_500ms = 500;

//   beforeEach(async () => {
//     await page.navigateTo();
//     browser.manage().window().maximize();
//     await browser.waitForAngularEnabled();
//     await browser.driver.sleep(sleepTime_500ms);
//   });

//  // 'Please select...' placeholder dropdown menu tests

//   it('Check that the "Please select..." placeholder is present on the DOM', async () => {
//     const checkPleaseSelectPresent = page.getPresetPresent();
//     await browserWaitHelper.verifyElementPresence(checkPleaseSelectPresent);
//     await browserWaitHelper.verifyElementInvisibility(checkPleaseSelectPresent);
//   });

//   it('Check that the Preset dropdown icon is visible on page and clickable', async () => {
//     const iconSelect = page.getPresetDropDownIcon();
//     await browserWaitHelper.verifyElementVisibility(iconSelect);
//     await browserWaitHelper.waitForElementToBeClickable(iconSelect);
//   });

//   it('Check that when Preset dropdown icon is clicked repeatedly, the dropdown menu appears/disappears', async () => {
//     const selectSelect = page.getPresetDropDownIcon();
//     const checkPleaseSelectDropDown_Visible = page.getPresetDropDownMenu_Visible();
//     const checkPleaseSelectDropDown_Invisible = page.getPresetDropDownMenu_Invisible();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementToNotBePresent(checkPleaseSelectDropDown_Visible);
//     await browserWaitHelper.verifyElementToNotBePresent(checkPleaseSelectDropDown_Invisible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementVisibility(checkPleaseSelectDropDown_Visible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementPresence(checkPleaseSelectDropDown_Invisible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementVisibility(checkPleaseSelectDropDown_Visible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementPresence(checkPleaseSelectDropDown_Invisible);
//   });

//   it('Check that the Preset dropdown menu has three options', async () => {
//     const selectSelect = page.getPresetDropDownIcon();
//     await selectSelect.click();
//     const countPleaseSelectDropDownMenu_Options = page.getPresetDropDownMenu_Options();
//     const index = await countPleaseSelectDropDownMenu_Options.count();
//     expect(index).toBe(3);

//     const listItems = ['DIN EN 10220', 'DIN EN 1057', 'PVC-U, DIN 8062'];

//     for (let i = 0; i < index; i++) {
//       await page
//         .getPresetDropDownMenu_Options()
//         .get(i)
//         .getText()
//         .then(function (text) {
//           expect(text).toBe(listItems[i]);
//         });
//     }
//   });

//   it('Check that the Preset dropdown menu does not have empty items', async () => {
//     const selectSelect = page.getPresetDropDownIcon();
//     await selectSelect.click();
//     const index = await page.getPresetDropDownMenu_Options().count();

//     for (let i = 0; i < index; i++) {
//       expect(await page.getPresetDropDownMenu_Options().get(i).getText()).not.toEqual(page.stringEmpty);
//     }
//   });

//   it('Check that all Preset dropdown menu options can be selected one by one', async () => {
//     const selectSelect = page.getPresetDropDownIcon();
//     const countSelectDropDownMenu_Options = page.getPresetDropDownMenu_Options();
//     const checkPleaseSelectPresent = page.getPresetPresent();

//     await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 1);
//     await browserWaitHelper.verifyElementPresence(checkPleaseSelectPresent);

//     //Check the values of the Preset table options
//     const checkPresetSecondOption = page.getPresetSelectedOptions();
//     const check_PresetSelectedSecondOption = ['false', 'true', 'false'];
//     expect(await checkPresetSecondOption).toEqual(check_PresetSelectedSecondOption);
//     const checkPresetSecondOptionID = page.getHiddenValue();
//     const check_PresetSecondOptionID = ['5fca0b620737f008b936afb3', 'DIN EN 1057'];
//     expect(await checkPresetSecondOptionID).toEqual(check_PresetSecondOptionID);
//     /////

//     await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 2);
//     await browserWaitHelper.verifyElementPresence(checkPleaseSelectPresent);

//     //Check the values of the Preset table options
//     const checkPresetThirdOption = page.getPresetSelectedOptions();
//     const check_PresetSelectedThirdOption = ['false', 'false', 'true'];
//     expect(await checkPresetThirdOption).toEqual(check_PresetSelectedThirdOption);
//     const checkPresetThirdOptionID = page.getHiddenValue();
//     const check_PresetThirdOptionID = ['5fca0b620737f008b936afb4', 'PVC-U, DIN 8062'];
//     expect(await checkPresetThirdOptionID).toEqual(check_PresetThirdOptionID);
//     /////

//     await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 0);
//     await browserWaitHelper.verifyElementPresence(checkPleaseSelectPresent);

//     //Check the values of the Preset table options
//     const checkPresetFirstOption = page.getPresetSelectedOptions();
//     const check_PresetSelectedFirstOption = ['true', 'false', 'false'];
//     expect(await checkPresetFirstOption).toEqual(check_PresetSelectedFirstOption);
//     const checkPresetFirstOptionID = page.getHiddenValue();
//     const check_PresetFirstOptionID = ['5fca0b620737f008b936afb2', 'DIN EN 10220'];
//     expect(await checkPresetFirstOptionID).toEqual(check_PresetFirstOptionID);
//     //////
//   });

//   it('Check that the Preset dropdown menu options can be hovered over', async () => {
//     const index = await PresetDropDown_CountOptions(page);
//     const listItems = ['DIN EN 10220', 'DIN EN 1057', 'PVC-U, DIN 8062'];

//     for (let i = 0; i < index; i++) {
//       await browser.actions().mouseMove(page.getPresetDropDownMenu_Options().get(i)).perform();
//       await browser.driver.sleep(sleepTime_500ms);
//       expect(await page.getPresetDropDownMenu_HoverOption().getText()).toBe(listItems[i]);
//     }
//   });

//   const isPresent=async ()=>{
//     try {
//       let checkLocatorPresent=await browser.isElementPresent(element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated')));
//       if(checkLocatorPresent)
//         return Promise.resolve(true);
//       else isPresent();
//     } catch (error) {
//       Promise.resolve(false);
//     }
//   }

//   // it('Check that the values in the Preset table are correct ', async () => {
//   //   const selectSelect = page.getPresetDropDownIcon();
//   //   const countSelectDropDownMenu_Options = page.getPresetDropDownMenu_Options();

//   //   ///// DIN EN 10220
//   //   ///// Diameter & Maximal distance between hangers values
//   //   await browser.driver.wait(isPresent, 60000, "Check that the values in the Preset table are correct timed out");
//   //   let checkPresetTableDiameterValues = page.getPresetTableDiameterValues();
//   //   let checkPresetMaximalDistanceValues = page.getPresetTableMaximalDistanceValues();
//   //   await checkTableValues(checkPresetTableDiameterValues, [0, 6, 9], ['10.20', '17.20', '20.00']);
//   //   await checkTableValues(checkPresetMaximalDistanceValues, [0, 6, 9], ['1.50', '2.25', '2.25']);

//   //   ///// DIN EN 1057
//   //   ///// Diameter & Maximal distance between hangers values
//   //   await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 1);
//   //   await checkTableValues(checkPresetTableDiameterValues, [0, 6, 9], ['6.00', '16.00', '28.00']);
//   //   await checkTableValues(checkPresetMaximalDistanceValues, [0, 6, 9], ['1.00', '1.25', '2.25']);

//   //   ///// PVC-U, DIN 8062
//   //   ///// Diameter & Maximal distance between hangers values
//   //   await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 2);
//   //   await checkTableValues(checkPresetTableDiameterValues, [0, 6, 9], ['50.00', '160.00', '225.00']);
//   //   await checkTableValues(checkPresetMaximalDistanceValues, [0, 6, 9], ['0.50', '1.80', '2.30']);
//   // });

//   // it('Check that the scroll in the Preset table works and that the last values are correct ', async () => {
//   //   const selectSelect = page.getPresetDropDownIcon();
//   //   const countSelectDropDownMenu_Options = page.getPresetDropDownMenu_Options();
//   //   await browser.driver.wait(isPresent,60000,"Check that the values in the Preset table are correct timed out");
//   //   const checkPresetTableDiameterValues = page.getPresetTableDiameterValues();
//   //   const checkPresetMaximalDistanceValues = page.getPresetTableMaximalDistanceValues();

//   //   ///// DIN EN 10220
//   //   ///// Diameter & Maximal distance between hangers values
//   //   const check19thDiameterElement = await checkPresetTableDiameterValues.get(18);
//   //   const check19thMaximalDistanceElement = await checkPresetMaximalDistanceValues.get(18);
//   //   await scrollAndCheckValue(
//   //     check19thDiameterElement,
//   //     sleepTime_500ms,
//   //     check19thMaximalDistanceElement,
//   //     '33.70',
//   //     '3.50'
//   //   );

//   //   const check39thDiameterElement = await checkPresetTableDiameterValues.get(38);
//   //   const check39thMaximalDistanceElement = await checkPresetMaximalDistanceValues.get(38);
//   //   await scrollAndCheckValue(
//   //     check39thDiameterElement,
//   //     sleepTime_500ms,
//   //     check39thMaximalDistanceElement,
//   //     '127.00',
//   //     '6.00'
//   //   );

//   //   const lastLastDiameterElement = await checkPresetTableDiameterValues.get(56);
//   //   const lastLastMaximalDistanceElement = await checkPresetMaximalDistanceValues.get(56);
//   //   await scrollAndCheckValue(
//   //     lastLastDiameterElement,
//   //     sleepTime_500ms,
//   //     lastLastMaximalDistanceElement,
//   //     '610.00',
//   //     '6.00'
//   //   );

//   //   ///// DIN EN 1057
//   //   ///// Diameter & Maximal distance between hangers values
//   //   await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 1);
//   //   await scrollAndCheckValue(
//   //     check19thDiameterElement,
//   //     sleepTime_500ms,
//   //     check19thMaximalDistanceElement,
//   //     '108.00',
//   //     '5.00'
//   //   );

//   //   const check23rdDiameterElement = await checkPresetTableDiameterValues.get(22);
//   //   const check23rdMaximalDistanceElement = await checkPresetMaximalDistanceValues.get(22);
//   //   await scrollAndCheckValue(
//   //     check23rdDiameterElement,
//   //     sleepTime_500ms,
//   //     check23rdMaximalDistanceElement,
//   //     '267.00',
//   //     '5.00'
//   //   );

//   //   ///// PVC-U, DIN 8062
//   //   ///// Diameter & Maximal distance between hangers values
//   //   await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 2);

//   //   const check13thDiameterElement = await checkPresetTableDiameterValues.get(12);
//   //   const check13thMaximalDistanceElement = await checkPresetMaximalDistanceValues.get(12);
//   //   await scrollAndCheckValue(
//   //     check13thDiameterElement,
//   //     sleepTime_500ms,
//   //     check13thMaximalDistanceElement,
//   //     '315.00',
//   //     '2.60'
//   //   );
//   // });

//   afterEach(async () => {
//     // Assert that there are no errors emitted from the browser
//     const logs = await browser.manage().logs().get(logging.Type.BROWSER);
//     expect(logs).not.toContain(
//       jasmine.objectContaining({
//         level: logging.Level.SEVERE,
//       } as logging.Entry)
//     );
//   });
// });

// async function PresetDropDown_CountOptions(page: AppPage) {
//   const selectSelect = page.getPresetDropDownIcon();
//   await selectSelect.click();
//   const countPleaseSelectDropDownMenu_Options = page.getPresetDropDownMenu_Options();
//   const index = await countPleaseSelectDropDownMenu_Options.count();
//   return index;
// }

// async function checkTableValues(table: any, indexes: number[], expectedValues: string[]) {
//   for (let i = 0; i < indexes.length; i++) {
//     expect(await table.get(indexes[i]).getText()).toBe(expectedValues[i]);
//   }
// }

// async function scrollAndCheckValue(
//   diameterValue: any,
//   sleepTime_500ms: number,
//   maximalDistanceElement: any,
//   expectedDiameter: string,
//   expectedDistance: string
// ) {
//   await browser.executeScript('arguments[0].scrollIntoView()', diameterValue.getWebElement());
//   await browser.driver.sleep(sleepTime_500ms);
//   expect(await diameterValue.getText()).toBe(expectedDiameter);
//   expect(await maximalDistanceElement.getText()).toBe(expectedDistance);
// }
