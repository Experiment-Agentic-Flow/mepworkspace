/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, logging, protractor } from 'protractor';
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
    accessToken = requestResponse.body.access_token;
  });

  describe('Quick connector App - unknown errors', async () => {
    beforeEach(async () => {
      await page.navigateTo(accessToken, undefined);
    });

    it('Test 01 - should display unknown error message', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        await page.getErrorMessage(),
        unknownErrorMessage
      );
    });

    it('Test 02 - should display "No data to display" in available connections grid.', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        await page.getNoDataToDisplayLabel(),
        noDataToDisplayMessage
      );
    });

    it('Test 03 - should display "Available connections (0)"', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        await page.getAvailableConnectionsLabel(),
        availableConnections
      );
    });
  });

  describe('Quick connector App - no solutions', async () => {
    beforeEach(async () => {
      await page.navigateTo(accessToken, 'e2e-testing-no-solutions');
    });

    it('Test 01 - should display "No solutions found" error message', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        await page.getErrorMessage(),
        noSolutionsErrorMessage
      );
    });

    it('Test 02 - should display "No data to display" in available connections grid.', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        await page.getNoDataToDisplayLabel(),
        noDataToDisplayMessage
      );
    });

    it('Test 03 - should display "Available connections (0)"', async () => {
      await browserWaitHelper.waitForTextToBePresentInElement(
        await page.getAvailableConnectionsLabel(),
        availableConnections
      );
    });
  });
});
