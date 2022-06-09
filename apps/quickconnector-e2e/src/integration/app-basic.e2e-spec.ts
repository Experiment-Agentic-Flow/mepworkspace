/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, element, logging, protractor } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

describe('Quick connector App - basic tests', async () => {
  let page: AppPage;
  let accessToken: string;
  const sleepTime = 1000;
  const browserWaitHelper = new BrowserWaitHelper();
  const fontStyle = 'font-style';
  const italic = 'italic';
  const quickConnectorTitle = 'Quick connector';
  const availableConnections = 'Available connections';
  const selectedConnection = 'Selected connection';
  const selectConnectionToPreview = 'Select a connection to preview';
  const cancelButtonText = 'Cancel';
  const connectButtonText = 'Connect';
  const EC = protractor.ExpectedConditions;

  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    accessToken = requestResponse.body.accessToken;
  });

  beforeEach(async () => {
    await page.navigateTo(accessToken, 'e2e-testing');
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Test 01 - should display Quick connector title', async () => {
    await browser.wait(
      EC.titleIs(quickConnectorTitle),
      sleepTime,
      `${quickConnectorTitle} is not equal with ${await browser.driver.getTitle()}`
    );
  });

  it('Test 02 - should display Available connections text', async () => {
    const ele = await page.getAvailableConnectionsLabel();
    await browserWaitHelper.waitForTextToBePresentInElement(ele, availableConnections);
  });

  it('Test 03 - should display Selected connection text', async () => {
    const ele = await page.getSelectedConnectionLabel();
    await browserWaitHelper.waitForTextToBePresentInElement(ele, selectedConnection);
  });

  it('Test 04 - should be "Select a connection to preview" text on detail area', async () => {
    const ele = await page.getNoSelectTextSpan();
    await browserWaitHelper.waitForTextToBePresentInElement(ele, selectConnectionToPreview);
    expect(await page.getNoSelectTextSpan().getCssValue(fontStyle)).toEqual(italic);
  });

  it('Test 05 - should find Connect button', async () => {
    const ele = await page.getConnectButton();
    await browserWaitHelper.waitForElementToBePresent(ele, 'Connect button is not present');
  });

  it('Test 06 - should find Cancel button', async () => {
    const ele = await page.getCancelButton();
    await browserWaitHelper.waitForElementToBePresent(ele, 'Cancel button is not present');
  });

  it('Test 07 - should display Connect text', async () => {
    const ele = await page.getConnectButton();
    await browserWaitHelper.waitForTextToBePresentInElement(ele, connectButtonText);
  });

  it('Test 08 - should display Cancel text', async () => {
    const ele = await page.getCancelButton();
    await browserWaitHelper.waitForTextToBePresentInElement(ele, cancelButtonText);
  });

  it('Test 09 - should the Connect button be disabled', async () => {
    const connectButtonClasses = await page.getConnectButton().getAttribute('class');

    expect(connectButtonClasses).toContain('dx-state-disabled');
  });

  it('Test 10 - should the Cancel button be enabled', async () => {
    const cancelButtonClasses = await page.getCancelButton().getAttribute('class');

    expect(cancelButtonClasses).not.toContain('dx-state-disabled');
  });

  it('Test 11 - should not display the loading panel', async () => {
    const loadingPanel = await page.getLoadingPanel();

    await browserWaitHelper.waitForElementToBeInvisible(loadingPanel, 'Loading panel is visible');
  });

  afterEach(async () => {
    // Assert that there are no errors emitted from the browser
    const logs = await browser.manage().logs().get(logging.Type.BROWSER);
    expect(logs).not.toContain(
      jasmine.objectContaining({
        level: logging.Level.SEVERE,
      } as logging.Entry)
    );
  });
});
