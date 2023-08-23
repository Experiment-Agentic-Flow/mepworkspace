/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { test } from '../../playwright.base';
import { AppPage } from '../support/app.po';
import { ClassNames } from '../support/class-constants';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Content Browser edit tests', () => {
  let pageObject: AppPage;
  let accessToken: string;
  const ballValveId = '5e68045a-91da-45a7-b420-e5da092532bd';
  const category = 'Ball Valve';

  test.beforeAll(async ({ environment, url }) => {
    await AzureConfigProvider.SetPlaywrightCredeantials(environment);
    pageObject = new AppPage(environment, url);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken, null, null, ballValveId, 'true');
    await pageObject.navigateToUrl(computedUrl);
  });

  test('Test should check if the category is added to the breadcrumb when navigate', async () => {
    const breadcrumbLastItemSelected = (await pageObject.getBreadcrumbs()).last();

    expect(await breadcrumbLastItemSelected.textContent()).toBe(category);
  });

  test('Test should check if the breadcrumb is inactive', async () => {
    const breadcrumbsNavbar = await pageObject.getNavbar();

    await expect(breadcrumbsNavbar).toHaveClass(ClassNames.disabledNavbarClass);
  });

  test('Test that Edit button has the correct display', async () => {
    const placeButton = await pageObject.getPlaceButton();

    expect(await placeButton.textContent()).toBe('Edit');
  });

  test('Test that Edit button should be disabled untill selection has changed', async () => {
    const placeButton = await pageObject.getPlaceButton();

    await expect(placeButton).toHaveClass(ClassNames.disabledClass);

    await pageObject.clickEntityListEntry(1);

    await expect(placeButton).not.toHaveClass(ClassNames.disabledClass);
  });

  test('Test should check that the selected item is visible', async () => {
    const firstElement = await pageObject.getEntityListEntry(0);

    expect(await firstElement.getAttribute('class')).toContain('selected-item');
  });

  test('Test should check when selecting a filter the initially selected item is no more selected', async () => {
    const firstElement = await pageObject.getEntityListEntry(0);

    expect(await firstElement.getAttribute('class')).toContain('selected-item');

    await pageObject.makeFilterSelection('Diameter', 1);

    expect(await firstElement.getAttribute('class')).not.toContain('selected-item');
  });

  test('Test should check if the details list is populated', async () => {
    const groupedProperties = await pageObject.getDetailsList();

    expect(await groupedProperties.count()).toBeGreaterThan(0);
  });
  
  test.afterEach(async () => {
    await pageObject.close();
  });
});
