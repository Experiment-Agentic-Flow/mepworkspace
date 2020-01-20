/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, logging, protractor, by } from 'protractor';
import { BrowserWaitHelper} from '../utils/browserWaitHelper.utils';
describe('Node solver App - basic tests', async () => {
  let page: AppPage;
  const sleepTime = 1000;
  const browserWaitHelper = new BrowserWaitHelper();
  const fontStyle = 'font-style';
  const italic = 'italic';
  const quickConnectorTitle = 'Quick connector';
  const availableSolutions = 'Available solutions';
  const selectedSolution = 'Selected solution';
  const selectSolutionToPreview = 'Select solution to preview.';
  const cancelButtonText = 'Cancel';
  const connectButtonText = 'Connect';
  const EC = protractor.ExpectedConditions;

  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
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

  it('Test 02 - should display Available solutions text', async () => {
    const ele = await page.getAvailableSolutionsLabel();
    browserWaitHelper.waitForTextToBePresentInElement(ele, availableSolutions);

    // await browser.wait(
    //   EC.textToBePresentInElement(
    //     await page.getAvailableSolutionsLabel(),
    //     availableSolutions
    //   ),
    //   sleepTime,
    //   `${availableSolutions} is not equal with ${await page
    //     .getAvailableSolutionsLabel()
    //     .getText()}.`
    //    );
  });

  it('Test 03 - should display Selected solution text', async () => {
    const ele = await page.getSelectedSolutionLabel();
    browserWaitHelper.waitForTextToBePresentInElement(ele, selectedSolution);

    // await browser.wait(
    //   EC.textToBePresentInElement(
    //     await page.getSelectedSolutionLabel(),
    //     selectedSolution
    //   ),
    //   sleepTime,
    //   `${selectedSolution} is not equal with ${await page
    //     .getSelectedSolutionLabel()
    //     .getText()}.`
    // );
  });

  it('Test 04 - should be "Select solution to preview" text on detail area', async () => {
    const ele = await page.getNoSelectTextSpan();
    browserWaitHelper.waitForTextToBePresentInElement(ele, selectSolutionToPreview);

    // await browser.wait(
    //   EC.textToBePresentInElement(
    //     await page.getNoSelectTextSpan(),
    //     selectSolutionToPreview
    //   ),
    //   sleepTime,
    //   `${selectSolutionToPreview} is not equal with ${await page.getTextFromNoSelectTextSpan()}.`
    // );
    // expect(await page.getNoSelectTextSpan().getCssValue(fontStyle)).toEqual(
    //   italic
    // );
  });

  it('Test 05 - should find Connect button', async () => {
    const ele = await page.getConnectButton();
    browserWaitHelper.waitForButton(ele);

    // const connectButton = await page.getConnectButton();
    // await browser.wait(
    //   EC.presenceOf(connectButton),
    //   sleepTime,
    //   'Connect button is not present.'
    // );
  });

  it('Test 06 - should find Cancel button', async () => {
    const ele = await page.getCancelButton();
    browserWaitHelper.waitForButton(ele);

    // const cancelButton = await page.getCancelButton();
    // await browser.wait(
    //   EC.presenceOf(cancelButton),
    //   sleepTime,
    //   'Cancel button is not present.'
    // );
  });

  it('Test 07 - should display Connect text', async () => {
    const ele = await page.getConnectButton();
    browserWaitHelper.waitForTextToBePresentInElement(ele, connectButtonText);

    // const connectButton = await page.getConnectButton();
    // await browser.wait(
    //   EC.textToBePresentInElement(connectButton, connectButtonText),
    //   sleepTime,
    //   `${connectButtonText} is not equal with ${await page.getConnectButtonText()}.`
    // );
  });

  it('Test 08 - should display Cancel text', async () => {
    const ele = await page.getCancelButton();
    browserWaitHelper.waitForTextToBePresentInElement(ele, cancelButtonText);

    // const cancelButton = await page.getCancelButton();
    // await browser.wait(
    //   EC.textToBePresentInElement(cancelButton, 'Cancel'),
    //   sleepTime,
    //   `${cancelButtonText} is not equal with ${await page.getCancelButtonText()}.`
    // );
  });

  it('Test 09 - should the Connect button be disabled', async () => {
    expect(page.getConnectButtonEnabledProperty()).toBe(false);
  });

  it('Test 10 - should the Cancel button be enabled', async () => {
    expect(page.getCancelButtonEnabledProperty()).toBe(true);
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
