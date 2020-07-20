// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { AppPage } from '../support/app.po';
// import { browser, logging, protractor } from 'protractor';
// import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
// describe('Node solver App - advanced tests', async () => {
//   let page: AppPage;
//   const sleepTime = 1000;

//   const browserWaitHelper = new BrowserWaitHelper();
//   const backgroundColor = 'background-color';
//   const clickColor = 'rgba(0, 95, 158, 1)'; // dark blue
//   const hoverColor = 'rgba(0, 154, 217, 1)'; // light blue
//   const availableConnections = 'Available connections';
//   const EC = protractor.ExpectedConditions;

//   beforeAll(async () => {
//     page = new AppPage();
//   });

//   beforeEach(async () => {
//     await page.navigateTo();
//     await browser.waitForAngular();
//     await browser.driver.sleep(sleepTime);
//   });

//   it('Test 01 - should be light blue when mouse is over', async () => {
//     const firstElement = page.getElementFromGridContainer().get(0);
//     await browserWaitHelper.waitForElementToBeVisible(
//       firstElement,
//       'First element from grid is not visible'
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       firstElement,
//       'First element from grid is not clickable'
//     );

//     await browser
//       .actions()
//       .mouseMove(firstElement)
//       .perform();
//     expect(await firstElement.getCssValue(backgroundColor)).toBe(hoverColor);
//   });

//   it('Test 02 - should be dark blue when click on the second element ', async () => {
//     const secondElement = page.getElementFromGridContainer().get(1);
//     await browserWaitHelper.waitForElementToBeVisible(
//       secondElement,
//       'Second element from grid is not visible'
//     );
//     await browserWaitHelper.waitForElementToBeClickable(
//       secondElement,
//       'Second element from grid is not clickable'
//     );

//     await secondElement.click();
//     await browser.driver.sleep(sleepTime);

//     expect(await secondElement.getCssValue(backgroundColor)).toBe(clickColor);
//   });

//   it('Test 03 - should the Connect button be enabled after click on an element', async () => {
//     const secondElement = page.getElementFromGridContainer().get(1);
//     await browserWaitHelper.waitForElementToBeClickable(
//       secondElement,
//       'Second element from grid is not clickable'
//     );

//     await secondElement.click();
//     await browser.driver.sleep(sleepTime);

//     expect(page.getConnectButtonEnabledProperty()).toBe(true);
//   });

//   it('Test 04 - should display details of selected connection after click on the element', async () => {
//     const thirdElementIndex = 2;
//     const thirdElement = page
//       .getElementFromGridContainer()
//       .get(thirdElementIndex);
//     await browserWaitHelper.waitForElementToBeClickable(
//       thirdElement,
//       'Third element from grid is not clickable'
//     );

//     await thirdElement.click();
//     await browser.driver.sleep(sleepTime);

//     const elementsFromDetailArea = await page.getPropertyValuesFromDetailArea(
//       0
//     );

//     const elementsFromGridContainer = await page.getPropertiesFromGridContainer(
//       thirdElementIndex
//     );
//     await browserWaitHelper.waitForElementToBeVisible(
//       elementsFromGridContainer,
//       'Details from third element from grid are not visible'
//     );

//     const elementsFromDetailAreaCount = elementsFromDetailArea.length;

//     for (let i = 0; i < elementsFromDetailAreaCount; i++) {
//       await browser.wait(
//         EC.presenceOf(elementsFromDetailArea[i]),
//         sleepTime,
//         'Detail Area Element is not present'
//       );

//       await browser.wait(
//         EC.textToBePresentInElement(
//           elementsFromGridContainer,
//           await elementsFromDetailArea[i].getText()
//         ),
//         sleepTime,
//         `${await elementsFromDetailArea[
//           i
//         ].getText()} is not present in ${await elementsFromGridContainer.getText()}`
//       );
//     }
//   });

//   it('Test 05 - should check if Available connections count is equal to actual connections count.', async () => {
//     const thirdElementIndex = 2;
//     const thirdElement = page
//       .getElementFromGridContainer()
//       .get(thirdElementIndex);
//     await browserWaitHelper.waitForElementToBeClickable(
//       thirdElement,
//       'Third element from grid is not clickable'
//     );

//     await thirdElement.click();
//     await browser.driver.sleep(sleepTime);

//     for (let i = 0; i < 15; i++) {
//       await browser
//         .actions()
//         .sendKeys(protractor.Key.PAGE_DOWN)
//         .perform();
//     }

//     const availableSolutionsCount =
//       (await page.getElementFromGridContainer().count()) - 1;
//     await browserWaitHelper.waitForTextToBePresentInElement(
//       page.getAvailableConnectionsLabel(),
//       `${availableConnections} (${availableSolutionsCount})`
//     );
//   });

//   it('Test 06 - should display image in detail area', async () => {
//     const thirdElementIndex = 2;
//     const thirdElement = page
//       .getElementFromGridContainer()
//       .get(thirdElementIndex);
//     await browserWaitHelper.waitForElementToBeClickable(
//       thirdElement,
//       'Third element from grid is not clickable'
//     );

//     await thirdElement.click();
//     await browserWaitHelper.waitForElementToBePresent(
//       page.getImageFromDetailArea(),
//       'Image from detail area is not present'
//     );
//   });

//   afterEach(async () => {
//     // Assert that there are no errors emitted from the browser
//     const logs = await browser
//       .manage()
//       .logs()
//       .get(logging.Type.BROWSER);
//     expect(logs).not.toContain(
//       jasmine.objectContaining({
//         level: logging.Level.SEVERE
//       } as logging.Entry)
//     );
//   });
// });
