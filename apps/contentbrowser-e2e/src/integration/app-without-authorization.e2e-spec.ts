/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/broswerWaitHelper.utils';

describe('Content Browser Without Authorization', async () => {
  let page: AppPage;
  let accessToken: string;
  const sleepTime = 1000;
  const classAttribute = 'class';
  const browserWaitHelper = new BrowserWaitHelper();

  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    accessToken = requestResponse.body.accessToken;
  });

  beforeEach(async () => {
    await page.navigateTo(accessToken);
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Test that noAuthorization error displays correct', async () => {
    const borderErrorProperties = '1px solid rgb(213, 42, 51)';

    const alert = page.getAllert();
    await browserWaitHelper.verifyElementPresence(alert);
    await browserWaitHelper.verifyElementTextPresence(
      alert,
      'There seems to be an authorization problem. Please reopen the window.'
    );

    expect(await element.all(by.tagName('i')).get(0).getAttribute(classAttribute)).toContain('fa-exclamation-circle');

    expect(await page.getErrorBorder()).toBe(borderErrorProperties);
  });
});
