/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

const flowpathsOpenMode = 'forflowpaths';
const fittingsOpenMode = 'forfittings';
const pipeTrimbleId = 'acf46bff-3c00-4817-b311-0aff99b3bae4';
const fittingTrimbleId = '78b23e03-d051-4eed-870f-eadaf42fd6fc';
const classAttribute = 'class';
const accessToken ='';
const browserWaitHelper = new BrowserWaitHelper();

describe('Element Selector Without Authorization', async () => {
  let page: AppPage;
  const sleepTime = 1000;

  beforeAll(async () => {
    page = new AppPage();
  });

  describe('Fittings category', async () => {
    beforeAll(async () => {
      await page.navigateTo(accessToken, fittingsOpenMode, fittingTrimbleId);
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

  describe('Pipes category', async () => {
    beforeAll(async () => {
      await page.navigateTo(accessToken, flowpathsOpenMode, pipeTrimbleId);
      await browser.waitForAngular();
      await browser.driver.sleep(sleepTime);
    });

    it('Test if the loading screen appears on the tree view', async () => {
      expect(await browser.isElementPresent(page.getLoadingScreenOnTreeView())).toBe(true);
    });
  });
});
