/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

describe('Quick connector App - errors tests', async () => {
  let page: AppPage;
  let accessToken: string;
  const unknownErrorMessage = 'An unknown error has occurred.';
  const noSolutionsErrorMessage = 'No solutions found.';
  const availableConnections = 'Available connections (0)';
  const noDataToDisplayMessage = 'No data to display';
  const browserWaitHelper = new BrowserWaitHelper();

  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  describe('Quick connector App - unknown errors', async () => {
    beforeEach(async () => {
      await page.navigateTo(accessToken, undefined!);
      await browser.waitForAngular();
      await browser.sleep(1000);
    });

    it('Test 01 - should display unknown error message', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(page.getErrorMessage(), unknownErrorMessage);
    });

    it('Test 02 - should display "No data to display" in available connections grid.', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(page.getNoDataToDisplayLabel(), noDataToDisplayMessage);
    });

    it('Test 03 - should display "Available connections (0)"', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        page.getAvailableConnectionsLabel(),
        availableConnections
      );
    });
  });

  describe('Quick connector App - no solutions', async () => {
    beforeEach(async () => {
      await page.navigateTo(accessToken, 'e2e-testing-no-solutions');
      await browser.waitForAngular();
      await browser.sleep(1000);
    });

    it('Test 01 - should display "No solutions found" error message', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(page.getErrorMessage(), noSolutionsErrorMessage);
    });

    it('Test 02 - should display "No data to display" in available connections grid.', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(page.getNoDataToDisplayLabel(), noDataToDisplayMessage);
    });

    it('Test 03 - should display "Available connections (0)"', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        page.getAvailableConnectionsLabel(),
        availableConnections
      );
    });

    //NOTE: tests the same behaviour as in app-basic.e2e-spec.ts, but the results are not as expected

    // it('Test 04 - should display "No solutions found" error message after loading panel is not displayed anymore', async () => {
    //   const loadingPanel = await page.getLoadingPanel();

    //   // await browserWaitHelper.waitForTextToBePresentInElement(await page.getErrorMessage(), noSolutionsErrorMessage);

    //   await browserWaitHelper.waitForElementToBeInvisible(loadingPanel, 'Loading panel is not invisible');
    //   // loadingPanel.isDisplayed().then((isDisplayed:boolean) => {
    //   //   expect(isDisplayed).toBe(false);
    //   // }).catch(err=>{console.log(err)});
    // });

    // it('Test 05 - should display loading panel without any errors', async () => {
    //   const loadingPanel = await page.getLoadingPanel();

    //   await browserWaitHelper.waitForElementToBeVisible(loadingPanel, 'Loading panel is not visible');

    //   // loadingPanel.isDisplayed().then((isDisplayed:boolean) => {
    //   //   expect(isDisplayed).toBe(true);
    //   // }).catch(err=>{console.log(err)});
    // });
  });
});
