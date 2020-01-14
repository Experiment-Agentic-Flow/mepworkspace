/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, logging, protractor } from 'protractor';

describe('Node solver App - errors tests', async () => {
  let page: AppPage;
  const sleepTime = 1000;
  const unknownErrorMessage = 'An unknown error has occurred.';
  const noSolutionsErrorMessage = 'No solutions found.';
  const availableSolutions = 'Available solutions (0)';
  const noDataToDisplayMessage = 'No data to display';
  const EC = protractor.ExpectedConditions;

  beforeAll(async () => {
    page = new AppPage();
  });

  describe('Node solver App - unknown errors', async () => {
    beforeEach(async () => {
      await page.navigateToWrongUrl();
    });

    it('Test 01 - should display unknown error message', async () => {
      await browser.wait(
        EC.textToBePresentInElement(
          await page.getErrorMessage(),
          unknownErrorMessage
        ),
        sleepTime,
        `${unknownErrorMessage} is not equal with ${await page
          .getErrorMessage()
          .getText()}.`
      );
    });

    it('Test 02 - should display "No data to display" in available solution grid.', async () => {
      await browser.wait(
        EC.textToBePresentInElement(
          await page.getNoDataToDisplayLabel(),
          noDataToDisplayMessage
        ),
        sleepTime,
        `${noDataToDisplayMessage} is not equal with ${await page
          .getNoDataToDisplayLabel()
          .getText()}.`
      );
    });

    it('Test 03 - should display "Available solutions (0)"', async () => {
      await browser.wait(
        EC.textToBePresentInElement(
          await page.getAvailableSolutionsLabel(),
          availableSolutions
        ),
        sleepTime,
        `${availableSolutions} is not equal with ${await page
          .getAvailableSolutionsLabel()
          .getText()}.`
      );
    });
  });

  describe('Node solver App - no solutions', async () => {
    beforeEach(async () => {
      await page.navigateToNoSolutionsUrl();
    });

    it('Test 01 - should display "No solutions found" error message', async () => {
      await browser.wait(
        EC.textToBePresentInElement(
          await page.getErrorMessage(),
          noSolutionsErrorMessage
        ),
        sleepTime,
        `${noSolutionsErrorMessage} is not equal with ${await page
          .getErrorMessage()
          .getText()}.`
      );
    });

    it('Test 02 - should display "No data to display" in available solution grid.', async () => {
      await browser.wait(
        EC.textToBePresentInElement(
          await page.getNoDataToDisplayLabel(),
          noDataToDisplayMessage
        ),
        sleepTime,
        `${noDataToDisplayMessage} is not equal with ${await page
          .getNoDataToDisplayLabel()
          .getText()}.`
      );
    });

    it('Test 03 - should display "Available solutions (0)"', async () => {
      await browser.wait(
        EC.textToBePresentInElement(
          await page.getAvailableSolutionsLabel(),
          availableSolutions
        ),
        sleepTime,
        `${availableSolutions} is not equal with ${await page
          .getAvailableSolutionsLabel()
          .getText()}.`
      );
    });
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
