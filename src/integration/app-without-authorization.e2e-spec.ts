/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, by, element } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

const valveCategory = 'valve';
const pumpCategory = 'pump';
const classAttribute = 'class';
const browserWaitHelper = new BrowserWaitHelper();

fdescribe('Product Selector Without Authorization', async () => {
  let page: AppPage;
  const sleepTime = 500;

  beforeAll(async () => {
    page = new AppPage();
  });

  describe('Valve category', async () => {
    beforeAll(async () => {
      await page.navigateTo('', valveCategory);
      await browser.waitForAngular();
      await browser.driver.sleep(sleepTime);
    });

    it('Test that noAuthorization error displays correct', async () => {
      const borderErrorProperties = '1px solid rgb(213, 42, 51)';
      const alert = page.getAlert();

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

    it('Test if the loading screen appears on filters', async () => {
      page
        .getListOfLoadingScreenOnFilters()
        .each(async loadingFiltersElement => {
          expect(await browser.isElementPresent(loadingFiltersElement)).toBe(
            true
          );
        });

      expect(await page.getListOfLoadingScreenOnFilters().count()).toBe(2);
    });
  });

  describe('Pump category', async () => {
    beforeAll(async () => {
      await page.navigateTo('', pumpCategory);
      await browser.waitForAngular();
      await browser.driver.sleep(sleepTime);
    });

    it('Test if the loading screen appears on available list', async () => {
      page.getListOfLoadingScreenContainer().each(async loadingListElement => {
        expect(await browser.isElementPresent(loadingListElement)).toBe(true);
      });

      expect(await page.getListOfLoadingScreenContainer().count()).toBe(7);
    });
  });
});
