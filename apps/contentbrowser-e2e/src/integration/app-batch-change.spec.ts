/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { ClassNames } from '../support/class-constants';

test.describe('Content Browser batch change/preselection tests', () => {
  let pageObject: AppPage;
  let accessToken: string;

  test.beforeAll(async ({ url, username, password }) => {
    pageObject = new AppPage(url, username, password);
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
      const childrenCategory = await pageObject.getCategoryChildren();
      const numberOfChildrenCategory = await childrenCategory.count();
      const childrenGridSelection = await pageObject.getGridSelectionButtons();

      expect(await breadcrumbs.last().textContent()).toEqual(` ${testCase.componentgroup} `);
      expect(await childrenGridSelection.count()).toBe(numberOfChildrenCategory);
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

      expect(await breadcrumbs.last().textContent()).toEqual(` ${testCase.producttype} `);
      expect(await filters.count()).toBeGreaterThan(0);
      expect(await entityListEntries.count()).toBeGreaterThan(0);

      testCase.editMode !== 'true'
        ? await expect(breadcrumbNavbar).toHaveClass(ClassNames.disabledNavbarClass)
        : await expect(breadcrumbNavbar).not.toHaveClass(ClassNames.disabledNavbarClass);
    })
  );
});
