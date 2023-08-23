/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { ClassNames } from '../support/class-constants';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Content Browser batch change/preselection tests', () => {
  let pageObject: AppPage;
  let accessToken: string;

  test.beforeAll(async ({ environment, url }) => {
    await AzureConfigProvider.SetPlaywrightCredeantials(environment);
    pageObject = new AppPage(environment, url);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken);
    await pageObject.navigateToUrl(computedUrl);
  });

  [{ componentgroup: 'Valves' }, { componentgroup: 'Mechanical Equipment' }].forEach((testCase) =>
    test(`Test if batch change/preselection is working using only ${testCase.componentgroup} component group`, async () => {
      const computedUrl = pageObject.computeUrl(accessToken, null, null, null, 'false', testCase.componentgroup);
      await pageObject.navigateToUrl(computedUrl);

      const breadcrumbs = await pageObject.getBreadcrumbs();
      const breadcrumbNavbar = await pageObject.getNavbar();

      expect(await breadcrumbs.last().textContent()).toEqual(`${testCase.componentgroup}`);
      await expect(breadcrumbNavbar).not.toHaveClass(ClassNames.disabledNavbarClass);
    })
  );

  [
    { producttype: 'Ball Valve', componentgroup: 'Valves', editMode: 'true' },
    { producttype: 'Centrifugal Pump', componentgroup: 'Mechanical Equipment', editMode: 'false' },
    { producttype: 'Butterfly Valve', componentgroup: '', editMode: '' },
  ].forEach((testCase) =>
    test(`Test if batch change/preselection is working for a ${testCase.producttype} using product type`, async () => {
      const computedUrl = pageObject.computeUrl(
        accessToken,
        null,
        testCase.producttype,
        null,
        testCase.editMode,
        testCase.componentgroup
      );
      await pageObject.navigateToUrl(computedUrl);

      const breadcrumbs = await pageObject.getBreadcrumbs();
      const breadcrumbNavbar = await pageObject.getNavbar();
      const filters = await pageObject.getAllFilters();
      const entityListEntries = await pageObject.getEntityListEntries();

      expect(await breadcrumbs.last().textContent()).toEqual(`${testCase.producttype}`);
      expect(await filters.count()).toBeGreaterThan(0);
      expect(await entityListEntries.count()).toBeGreaterThan(0);
       await expect(breadcrumbNavbar).toHaveClass(ClassNames.disabledNavbarClass);
    })
  );
  
  test.afterEach(async () => {
    await pageObject.close();
  });
});
