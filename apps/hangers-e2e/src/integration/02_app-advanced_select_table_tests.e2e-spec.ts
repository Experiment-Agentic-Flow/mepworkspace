// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { AppPage } from '../support/app.po';
// import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
// import { browser, logging } from 'protractor';

// describe('Advanced Selection Table tests: ', () => {
//   const page = new AppPage();
//   const browserWaitHelper = new BrowserWaitHelper();
//   const sleepTime_500ms = 500;

//   beforeEach(async () => {
//     await page.navigateTo();
//     browser.manage().window().maximize();
//     await browser.waitForAngularEnabled();
//     await browser.driver.sleep(sleepTime_500ms);
//   });

//   // 'Select' dropdown menu tests

//   it('Check that the Select dropdown icon is visible on page and clickable', async () => {
//     const iconSelect = page.getSelectDropDownIcon();
//     await browserWaitHelper.verifyElementVisibility(iconSelect);
//     await browserWaitHelper.waitForElementToBeClickable(iconSelect);
//   });

//   it('Check that when Select icon is clicked repeatedly, the dropdown menu appears/disappears', async () => {
//     const selectSelect = page.getSelectDropDownIcon();
//     const checkSelectDropDown_Visible = page.getSelectDropDownMenu_Visible();
//     const checkSelectDropDown_Invisible = page.getSelectDropDownMenu_Invisible();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementToNotBePresent(checkSelectDropDown_Visible);
//     await browserWaitHelper.verifyElementToNotBePresent(checkSelectDropDown_Invisible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementVisibility(checkSelectDropDown_Visible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementPresence(checkSelectDropDown_Invisible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementVisibility(checkSelectDropDown_Visible);

//     await selectSelect.click();
//     await browser.driver.sleep(sleepTime_500ms);
//     await browserWaitHelper.verifyElementPresence(checkSelectDropDown_Invisible);
//   });

//   it('Check that the Select dropdown menu has four options', async () => {
//     const index = await SelectDropDown_CountOptions(page);
//     expect(index).toBe(4);

//     const listItems = ['System(s) of selected elements', 'Selected elements', 'Current view', 'Entire model'];

//     for (let i = 0; i < index; i++) {
//       await page
//         .getSelectDropDownMenu_Options()
//         .get(i)
//         .getText()
//         .then(function (text) {
//           expect(text).toBe(listItems[i]);
//         });
//     }
//   });

//   it('Check that the Select dropdown menu does not have empty items', async () => {
//     const index = await SelectDropDown_CountOptions(page);

//     for (let i = 0; i < index; i++) {
//       expect(await page.getSelectDropDownMenu_Options().get(i).getText()).not.toEqual(page.stringEmpty);
//     }
//   });

//   it('Check that all Select dropdown menu options can be selected one by one', async () => {
//     const selectSelect = page.getSelectDropDownIcon();
//     const countSelectDropDownMenu_Options = page.getSelectDropDownMenu_Options();

//     await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 0);
//     const checkSelect = page.getSelectText();
//     const check_Select = 'Select';
//     expect(await checkSelect.getText()).toBe(check_Select);

//     await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 1);
//     expect(await checkSelect.getText()).toBe(check_Select);

//     await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 2);
//     expect(await checkSelect.getText()).toBe(check_Select);

//     await browserWaitHelper.selectTableOptions(selectSelect, sleepTime_500ms, countSelectDropDownMenu_Options, 3);
//     expect(await checkSelect.getText()).toBe(check_Select);
//   });

//   it('Check that the Select dropdown menu options can be hovered over', async () => {
//     const index = await SelectDropDown_CountOptions(page);
//     const listItems = ['System(s) of selected elements', 'Selected elements', 'Current view', 'Entire model'];

//     for (let i = 0; i < index; i++) {
//     await browser.actions().mouseMove(page.getSelectDropDownMenu_Options().get(i)).perform();
//     await browser.driver.sleep(sleepTime_500ms);
//     expect(await page.getSelectDropDownMenu_HoverOption().getText()).toBe(listItems[i]);
//     }
//   });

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

// async function SelectDropDown_CountOptions(page: AppPage) {
//   const selectSelect = page.getSelectDropDownIcon();
//   await selectSelect.click();
//   const index = await page.getSelectDropDownMenu_Options().count();
//   return index;
// }

