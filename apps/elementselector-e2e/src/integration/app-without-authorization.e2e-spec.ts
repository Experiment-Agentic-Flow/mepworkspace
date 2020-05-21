/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

const pipeCategory = 'flowpath';
const fittingCategory = 'fittings';
const pipeTrimbleId = 'fd89f27f-04e4-4190-a155-7d842c40d9ae';
const fittingTrimbleId = 'c97a193c-ac0e-4905-bbff-9bd9fc118511';
const classAttribute = 'class';
const browserWaitHelper = new BrowserWaitHelper();

describe('Element Selector Without Authorization', async () => {
  let page: AppPage;
  const sleepTime = 1000;

  beforeAll(async () => {
    page = new AppPage();
  });

  describe('Fittings category', async () => {
    beforeAll(async () => {
      await page.navigateTo('', fittingCategory, fittingTrimbleId);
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

      expect(
        await element
          .all(by.tagName('i'))
          .get(0)
          .getAttribute(classAttribute)
      ).toContain('fa-exclamation-circle');

      expect(await page.getErrorBorder()).toBe(borderErrorProperties);
    });
  });

  describe('Pipes category', async () => {
    beforeAll(async () => {
      await page.navigateTo('', pipeCategory, pipeTrimbleId);
      await browser.waitForAngular();
      await browser.driver.sleep(sleepTime);
    });

    it('Test if the loading screen appears on the tree view', async () => {
      expect(await browser.isElementPresent(page.getLoadingScreenOnTreeView())).toBe(true);
    });
  });
});
