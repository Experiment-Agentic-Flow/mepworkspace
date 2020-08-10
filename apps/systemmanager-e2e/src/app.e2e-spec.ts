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
    expect(page.getButtons().count()).toEqual(5);

    const userDefineSystemPropertiesComponent = page.getUserDefineSystemPropertiesComponent();
    browserWaitHelper.verifyElementPresence(userDefineSystemPropertiesComponent);
  });
});
