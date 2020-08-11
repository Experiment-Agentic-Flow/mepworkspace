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

  it('Test if the components are on page', () => {
    expect(page.getSingleOptionListComponent().count()).toEqual(3);
    expect(page.getButtons().count()).toEqual(3);

    const userDefineSystemPropertiesComponent = page.getUserDefineSystemPropertiesComponent();
    browserWaitHelper.verifyElementPresence(userDefineSystemPropertiesComponent);
  });

  it('Test if components are shown correctly at startup', async () => {
    //Todo: Also add the preselection checking if is implemented
    expect(page.getNewButton().isEnabled()).toBe(false);
    expect(page.getDeleteButton().isEnabled()).toBe(false);
    expect(page.getInputButtons().count()).toBe(0);
    expect(page.getSystemNameInput().isEnabled()).toBe(false);
    expect(page.getSystemCodeInput().isEnabled()).toBe(false);
    expect(page.getCloseButton().isEnabled()).toBe(true);
  });

  it('Test if the components are shown correctly when a system type is selected', async () => {
    expect(page.getSystemTypeList().count()).toBe(0);
    await page.getDiscipline(0).click();
    expect(page.getSystemTypeList().count()).toBeGreaterThan(0);
    expect(page.getSystemNameCodeList().count()).toBe(0);
    await page.getSystemType(0).click();
    browserWaitHelper.waitForElementToBeClickable(page.getNewButton());
    expect(page.getSystemNameCodeList().count()).toBeGreaterThan(0);
    expect(page.getDeleteButton().isEnabled()).toBe(false);
    expect(page.getInputButtons().count()).toBe(0);
    expect(page.getSystemNameInput().isEnabled()).toBe(false);
    expect(page.getSystemCodeInput().isEnabled()).toBe(false);
    expect(page.getCloseButton().isEnabled()).toBe(true);
  });
});
