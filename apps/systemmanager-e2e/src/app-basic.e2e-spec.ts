/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from './app.po';
import { browser } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

describe('System Manager Basic', async () => {
  let page: AppPage;
  const defaultTime = 1000;
  const localhost = 'http://localhost:4200/';
  const browserWaitHelper = new BrowserWaitHelper();

  beforeAll(() => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);
  });

  it('Test if page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('Test if the components are shown correctly when a discipline is preselected and system type selected', async () => {
    // Select Discipline
    await page.getDiscipline(0).click();
    
    const systemTypePlaceholder = page.getSystemTypeListPlaceholder();
    const systemNameCodePlaceholder = page.getSystemNameCodeListPlaceholder();

    await browserWaitHelper.verifyElementPresence(systemNameCodePlaceholder);
    await browserWaitHelper.verifyElementToNotBePresent(systemTypePlaceholder);
    expect(page.getListsPlaceholders().count()).toBe(1);
    expect(page.getSystemTypeList().count()).toBeGreaterThan(0);
    expect(page.getSystemNameCodeList().count()).toBe(0);

    // Select a SystemType
    await page.getSystemType(0).click();

    await browserWaitHelper.verifyElementClickability(page.getNewButton());
    await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
    await browserWaitHelper.verifyElementToBeDisabled(page.getSystemNameInput());
    await browserWaitHelper.verifyElementToBeDisabled(page.getSystemCodeInput());
    await browserWaitHelper.verifyElementClickability(page.getCloseButton());
    await browserWaitHelper.verifyElementToNotBePresent(systemTypePlaceholder);
    await browserWaitHelper.verifyElementToNotBePresent(systemNameCodePlaceholder);
    expect(page.getListsPlaceholders().count()).toBe(0);
    expect(page.getSystemNameCodeList().count()).toBeGreaterThan(0);
    expect(page.getInputButtons().count()).toBe(0);

    // Deselect the SystemType
    await page.getSystemType(0).click();

    await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
    await browserWaitHelper.verifyElementToBeDisabled(page.getNewButton());
    await browserWaitHelper.verifyElementToBeDisabled(page.getSystemNameInput());
    await browserWaitHelper.verifyElementToBeDisabled(page.getSystemCodeInput());
    await browserWaitHelper.verifyElementClickability(page.getCloseButton());
    await browserWaitHelper.verifyElementPresence(systemNameCodePlaceholder);
    await browserWaitHelper.verifyElementToNotBePresent(systemTypePlaceholder);
    expect(page.getListsPlaceholders().count()).toBe(1);
    expect(page.getSystemNameCodeList().count()).toBe(0);
    expect(page.getInputButtons().count()).toBe(0);

    // Deselect the Discipline
    await page.getDiscipline(0).click();

    await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
    await browserWaitHelper.verifyElementToBeDisabled(page.getNewButton());
    await browserWaitHelper.verifyElementToBeDisabled(page.getSystemNameInput());
    await browserWaitHelper.verifyElementToBeDisabled(page.getSystemCodeInput());
    await browserWaitHelper.verifyElementClickability(page.getCloseButton());
    await browserWaitHelper.verifyElementPresence(systemNameCodePlaceholder);
    await browserWaitHelper.verifyElementPresence(systemTypePlaceholder);
    expect(page.getListsPlaceholders().count()).toBe(2);
    expect(page.getSystemNameCodeList().count()).toBe(0);
    expect(page.getSystemTypeList().count()).toBe(0);
    expect(page.getInputButtons().count()).toBe(0);
  });
});
