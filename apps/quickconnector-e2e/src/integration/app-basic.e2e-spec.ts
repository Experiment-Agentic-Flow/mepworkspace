// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { AppPage } from '../support/app.po';
// import { browser, logging, protractor } from 'protractor';
// import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

// describe('Node solver App - basic tests', async () => {
//   let page: AppPage;
//   const sleepTime = 1000;
//   const browserWaitHelper = new BrowserWaitHelper();
//   const fontStyle = 'font-style';
//   const italic = 'italic';
//   const quickConnectorTitle = 'Quick connector';
//   const availableConnections = 'Available connections';
//   const selectedConnection = 'Selected connection';
//   const selectConnectionToPreview = 'Select a connection to preview';
//   const cancelButtonText = 'Cancel';
//   const connectButtonText = 'Connect';
//   const EC = protractor.ExpectedConditions;

//   beforeAll(async () => {
//     page = new AppPage();
//   });

//   beforeEach(async () => {
//     await page.navigateTo();
//     await browser.waitForAngular();
//     await browser.driver.sleep(sleepTime);
//   });

//   it('Test 01 - should display Quick connector title', async () => {
//     await browser.wait(
//       EC.titleIs(quickConnectorTitle),
//       sleepTime,
//       `${quickConnectorTitle} is not equal with ${await browser.driver.getTitle()}`
//     );
//   });

//   it('Test 02 - should display Available connections text', async () => {
//     const ele = await page.getAvailableConnectionsLabel();
//     await browserWaitHelper.waitForTextToBePresentInElement(
//       ele,
//       availableConnections
//     );
//   });

//   it('Test 03 - should display Selected connection text', async () => {
//     const ele = await page.getSelectedConnectionLabel();
//     await browserWaitHelper.waitForTextToBePresentInElement(
//       ele,
//       selectedConnection
//     );
//   });

//   it('Test 04 - should be "Select a connection to preview" text on detail area', async () => {
//     const ele = await page.getNoSelectTextSpan();
//     await browserWaitHelper.waitForTextToBePresentInElement(
//       ele,
//       selectConnectionToPreview
//     );
//     expect(await page.getNoSelectTextSpan().getCssValue(fontStyle)).toEqual(
//       italic
//     );
//   });

//   it('Test 05 - should find Connect button', async () => {
//     const ele = await page.getConnectButton();
//     await browserWaitHelper.waitForElementToBePresent(
//       ele,
//       'Connect button is not present'
//     );
//   });

//   it('Test 06 - should find Cancel button', async () => {
//     const ele = await page.getCancelButton();
//     await browserWaitHelper.waitForElementToBePresent(
//       ele,
//       'Cancel button is not present'
//     );
//   });

//   it('Test 07 - should display Connect text', async () => {
//     const ele = await page.getConnectButton();
//     await browserWaitHelper.waitForTextToBePresentInElement(
//       ele,
//       connectButtonText
//     );
//   });

//   it('Test 08 - should display Cancel text', async () => {
//     const ele = await page.getCancelButton();
//     await browserWaitHelper.waitForTextToBePresentInElement(
//       ele,
//       cancelButtonText
//     );
//   });

//   it('Test 09 - should the Connect button be disabled', async () => {
//     expect(page.getConnectButtonEnabledProperty()).toBe(false);
//   });

//   it('Test 10 - should the Cancel button be enabled', async () => {
//     expect(page.getCancelButtonEnabledProperty()).toBe(true);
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

//---------------Delete this after QC libs move---------------
import { AppPage } from '../support/app.po';
import { browser, logging } from 'protractor';

describe('workspace-project App', () => {
  let page: AppPage;

  beforeEach(() => {
    page = new AppPage();
  });

  it('should display welcome message', () => {
    page.navigateTo();
    expect(page.getTitleText()).toEqual('Welcome to systemmanager!');
  });

  afterEach(async () => {
    // Assert that there are no errors emitted from the browser
    const logs = await browser
      .manage()
      .logs()
      .get(logging.Type.BROWSER);
    expect(logs).not.toContain(
      jasmine.objectContaining({
        level: logging.Level.SEVERE
      } as logging.Entry)
    );
  });
});
