/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { BatchChangeConstants } from '../support/batch-change-constants';

test.describe('Element Selector batch change tests', () => {
  let pageObject: AppPage;
  let accessToken: string;

  test.beforeAll(async ({ url, username, password }) => {
    pageObject = new AppPage(url, username, password);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(
      accessToken,
      null,
      '',
      null,
      'true',
      null,
      null,
      BatchChangeConstants.pipe.batchChangeProperties
    );
    await pageObject.navigateToUrl(computedUrl);
  });

  test(`Test batch changer column selection for pipes`, async () => {
    const selectedProductLine = await pageObject.getSelectedProductLine();

    expect(await selectedProductLine.textContent()).toEqual(
      BatchChangeConstants.pipe.batchChangeProperties.productLine
    );
  });

  [BatchChangeConstants.tee, BatchChangeConstants.saddle, BatchChangeConstants.bend].forEach((testCase) =>
    test(`Test batch changer column selection and fittings input for a ${testCase.batchChangeProperties.productType}`, async () => {
      const computedUrl = pageObject.computeUrl(
        accessToken,
        null,
        testCase.openMode,
        null,
        'true',
        null,
        null,
        testCase.batchChangeProperties
      );

      await pageObject.navigateToUrl(computedUrl);

      const selectedProperties = await pageObject.getAllSelectedProperties();
      const selectedProductLine = await pageObject.getSelectedProductLine();
      const fittingsInput = await pageObject.getFilterInput(pageObject.fittingId);

      expect(await fittingsInput.inputValue()).toEqual(testCase.expectedFittingsInput);
      expect(await selectedProductLine.textContent()).toEqual(testCase.batchChangeProperties.productLine);
      expect(await selectedProperties.count()).toEqual(testCase.expectedSelectedProperties.length);
      for (let i = 0; i < testCase.expectedSelectedProperties.length; i++) {
        const selectedProperty = await pageObject.getSelectedProperty(i);
        expect(await selectedProperty.textContent()).toEqual(testCase.expectedSelectedProperties[i]);
      }
    })
  );

  test.afterEach(async () => {
    await pageObject.close();
  });
});
