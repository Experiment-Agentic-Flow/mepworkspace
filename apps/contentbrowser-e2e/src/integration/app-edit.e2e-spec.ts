// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { AppPage } from '../support/app.po';
// import { browser } from 'protractor';
// import { BrowserWaitHelper } from '../utils/broswerWaitHelper.utils';

// describe('Content Browser Basic - Edit', async () => {
//   let page: AppPage;
//   const sleepTime = 3000;
//   const openPage = '';
//   const pumpId = '6d13288e-e4ce-4e84-a26e-c2bdbeb171a3';
//   const classAttribute = 'class';
//   const stateDisabled = 'dx-state-disabled';
//   const selectedItem = 'selected-item';
//   const browserWaitHelper = new BrowserWaitHelper();
//   let accessToken: string;

//   beforeAll(async () => {
//     page = new AppPage();
//     const requestResponse = await page.getAccessToken();
//     accessToken = requestResponse.body.accessToken;
//     await browser.driver.manage().window().maximize();
//   });

//   beforeEach(async () => {
//     await page.navigateTo(accessToken, openPage, '', pumpId);
//     await browser.waitForAngular();
//     await browser.driver.sleep(sleepTime);
//   });

//   it('Test should check if it is added to the breadcrumb when navigate', async () => {
//     const breadcrumbLastItemSelected = await page.getBreadCrumbActive();
//     await browserWaitHelper.verifyElementVisibility(breadcrumbLastItemSelected);

//     expect(await breadcrumbLastItemSelected.getAttribute(classAttribute)).toContain('active');
//   });

//   it('Test that Edit button has the correct display', async () => {
//     const editButton = page.getOkButton();
//     await browserWaitHelper.verifyElementVisibility(editButton);

//     const editButtonText = page.getEditButtonText();
//     expect(await editButtonText.getText()).toEqual('Edit');
//   });

//   it('Test that Edit button should be disabled untill selection has changed', async () => {
//     expect(await page.getOkButton().getAttribute(classAttribute)).toContain(stateDisabled);

//     const selectAnotherItem = page.getElementFromGridContainer().get(1);
//     await browserWaitHelper.waitForElementToBeClickable(selectAnotherItem);

//     await selectAnotherItem.click();
//     await browser.driver.sleep(sleepTime);

//     expect(await page.getOkButton().getAttribute(classAttribute)).not.toContain(stateDisabled);
//   });

//   it('Test should check if the selected item has grouped properties', async () => {
//     const numberofGroupedProperties = await page.getGroupedProperties().count();

//     expect(numberofGroupedProperties).toBeGreaterThan(0);
//   });

//   it('Test should check that the selected item is visible', async () => {
//     expect(await page.getElementFromListContainer().get(0).getAttribute(classAttribute)).toContain(selectedItem);
//   });

//   it('Test should check if selected a filter the selected item is no more selected', async () => {
//     const selectFirstFilter = page.getDropDowns(0);
//     await browserWaitHelper.waitForElementToBeClickable(selectFirstFilter);

//     selectFirstFilter.click();
//     await browser.driver.sleep(sleepTime);

//     const selectFirstOption = page.getElementFromDropDown(0,0);
//     await browserWaitHelper.waitForElementToBeClickable(selectFirstOption);

//     selectFirstOption.click();
//     await browser.driver.sleep(sleepTime);

//     expect(await page.getElementFromGridContainer().count()).toBeGreaterThan(0);

//     expect(await page.getOkButton().getAttribute(classAttribute)).toContain(stateDisabled);

//     expect(await page.getElementFromGridContainer().getAttribute(classAttribute)).not.toContain(selectedItem);
//   });
// });
