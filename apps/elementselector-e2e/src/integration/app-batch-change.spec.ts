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
  const localhost = 'http://localhost:4200/';

  test.beforeAll(async ({ url, username, password }) => {
    pageObject = new AppPage(url, username, password);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
  });

  test('Test should check if the page is running', async ({ page }) => {
    const computedUrl = pageObject.computeUrl(accessToken);
    await pageObject.navigateToUrl(computedUrl);
    expect(page.url()).toContain(localhost);
  });

  [
    { discipline: null, shape: "Round", batchChangeProperties: BatchChangeConstants.pipe.batchChangeProperties },
    {
      discipline: 'Sheet Metal',
      shape: 'Rectangular',
      batchChangeProperties: BatchChangeConstants.duct.batchChangeProperties,
    },
    {
      discipline: 'Sheet Metal',
      shape: 'Rectangular',
      batchChangeProperties: BatchChangeConstants.genericDuct.batchChangeProperties,
    },
  ].forEach((args) => {
    test(`Test batch changer column selection for flowpaths ${args.batchChangeProperties.productLine}`, async () => {
      const computedUrl = pageObject.computeUrl(
        accessToken,
        null,
        '',
        null,
        'true',
        args.discipline,
        args.shape,
        args.batchChangeProperties
      );
      await pageObject.navigateToUrl(computedUrl);

      const selectedProductLine = await pageObject.getSelectedProductLine();

      expect(await selectedProductLine.textContent()).toEqual(args.batchChangeProperties.productLine);
    });
  });

  [
    { discipline: null, shape: 'Round', batchChanges: BatchChangeConstants.tee },
    { discipline: null, shape: 'Round', batchChanges: BatchChangeConstants.saddle },
    { discipline: null, shape: 'Round', batchChanges: BatchChangeConstants.bend },
    { discipline: 'Sheet Metal', shape: 'Rectangular - Round', batchChanges: BatchChangeConstants.SaddleRectRound },
    { discipline: 'Sheet Metal', shape: 'Rectangular', batchChanges: BatchChangeConstants.teeRect },
    { discipline: 'Sheet Metal', shape: 'Rectangular', batchChanges: BatchChangeConstants.genericTeeRect },
    { discipline: 'Sheet Metal', shape: 'Rectangular', batchChanges: BatchChangeConstants.bendRect },
    { discipline: 'Sheet Metal', shape: 'Rectangular', batchChanges: BatchChangeConstants.genericBendRect },
  ].forEach((args) =>
    test(`Test batch changer column selection and fittings input for a ${args.batchChanges.batchChangeProperties.productType} ${args.batchChanges.batchChangeProperties.productLine}`, async () => {
      const computedUrl = pageObject.computeUrl(
        accessToken,
        null,
        args.batchChanges.openMode,
        null,
        'true',
        args.discipline,
        args.shape,
        args.batchChanges.batchChangeProperties
      );

      await pageObject.navigateToUrl(computedUrl);

      const selectedProperties = await pageObject.getAllSelectedProperties();
      const selectedProductLine = await pageObject.getSelectedProductLine();
      const fittingsInput = await pageObject.getFilterInput(pageObject.fittingId);

      expect(await fittingsInput.inputValue()).toEqual(args.batchChanges.expectedFittingsInput);
      expect(await selectedProductLine.textContent()).toEqual(args.batchChanges.batchChangeProperties.productLine);
      expect(await selectedProperties.count()).toEqual(args.batchChanges.expectedSelectedProperties.length);
      for (let i = 0; i < args.batchChanges.expectedSelectedProperties.length; i++) {
        const selectedProperty = await pageObject.getSelectedProperty(i);
        expect(await selectedProperty.textContent()).toEqual(args.batchChanges.expectedSelectedProperties[i]);
      }
    })
  );

  test.afterEach(async () => {
    await pageObject.close();
  });
});
