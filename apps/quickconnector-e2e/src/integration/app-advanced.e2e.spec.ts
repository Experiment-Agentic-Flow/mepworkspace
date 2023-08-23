/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Quick connector App - advanced tests', async () => {
  let pageObject: AppPage;
  let accessToken: string;
  const backgroundColor = 'background-color';
  const sleepTime = 1000;
  const visibilySleepTime = 2000;
  const clickColor = 'rgb(0, 95, 158)'; // dark blue
  const hoverColor = 'rgb(33, 124, 187)'; // light blue
  const availableConnections = 'Available connections';

  test.beforeAll(async ({ environment, url }) => {
    await AzureConfigProvider.SetPlaywrightCredeantials(environment);
    pageObject = new AppPage(url, environment);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken);
    await pageObject.navigateToUrl(computedUrl!);
  });

  test('Test 01 - should be light blue when mouse is over', async () => {
    const secondElement = await pageObject.getEntityListEntry(1);
    await expect(secondElement).toBeVisible();
    await expect(secondElement).toBeEnabled();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await secondElement.hover();

    await pageObject.waitTimeout(sleepTime);

    const backgroundColor = await pageObject.getCssProperty(secondElement, 'background-color');

    expect(backgroundColor).toBe(hoverColor);
  });

  test('Test 02 - should be dark blue when click on the second element ', async () => {
    const secondElement = await pageObject.getEntityListEntry(1);

    await expect(secondElement).toBeVisible({ timeout: visibilySleepTime });
    await expect(secondElement).toBeEnabled();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await pageObject.waitTimeout(sleepTime);

    await secondElement.click();

    const bgColor = await pageObject.getCssProperty(secondElement, backgroundColor);
    expect(bgColor).toBe(clickColor);
  });

  test('Test 03 - should the Connect button be enabled after click on an element', async () => {
    const secondElement = await pageObject.getEntityListEntry(1);
    await expect(secondElement).toBeEnabled();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await secondElement.click();

    await pageObject.waitTimeout(sleepTime);

    const cancelButtonClasses = await pageObject.getCancelButton();

    await expect(cancelButtonClasses).toBeEnabled();
  });

  test('Test 04 - should display details of selected connection after click on the element', async () => {
    const firstElementIndex = 0;
    const firstElement = await pageObject.getEntityListEntry(firstElementIndex);
    expect(firstElement).toBeVisible({ timeout: visibilySleepTime });
    expect(firstElement).toBeEnabled();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await firstElement.click();
    await pageObject.waitTimeout(sleepTime);

    const elementsFromDetailArea = await pageObject.getPropertyValuesFromDetailArea(0);
    const elementsFromGridContainer = await pageObject.getPropertiesFromGridContainer(firstElementIndex);
    const elementsFromDetailAreaCount = await elementsFromDetailArea.count();

    await pageObject.waitTimeout(sleepTime);

    for (let i = 0; i < elementsFromDetailAreaCount; i++) {
      expect(elementsFromDetailArea[i]).toBeDefined();
      expect(elementsFromGridContainer).toBe(await elementsFromDetailArea[i].textContent())
    }
  });

  test('Test 05 - should check if Available connections count is equal to actual connections count.', async () => {
    const thirdElementIndex = 2;
    const thirdElement = await pageObject.getEntityListEntry(thirdElementIndex);
    expect(thirdElement).toBeVisible();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await thirdElement.click();

    await pageObject.waitTimeout(sleepTime);

    for (let i = 0; i < 15; i++) {
      await pageObject.pressKey('PageDown');
    }

    const availableSolutionsCount = await (await pageObject.getElementsFromGridContainer()).count() - 1;
    expect(await (await pageObject.getAvailableConnectionsLabel()).textContent()).toBe(
      `${availableConnections} (${availableSolutionsCount})`
    );
  });

  test('Test 06 - should the web3d panel be enabled after click on an element', async () => {
    const secondElement = await pageObject.getEntityListEntry(1);
    await expect(secondElement).toBeEnabled();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await secondElement.click();

    const selectedSolution = await pageObject.getWeb3dPanel();

    expect(selectedSolution).toBeDefined();
    expect(await pageObject.getCssProperty(selectedSolution, "visibility")).not.toBe("collapse");
  });

  test('Test 07 - should display element-count with bigger font weight', async () => {
    const secondElement = await pageObject.getEntityListEntry(1);
    await expect(secondElement).toBeEnabled();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await secondElement.click();

    const elementCount = await pageObject.getElementCountForSelected();

    expect(await pageObject.getCssProperty(elementCount, "font-weight")).toBe('700');
  });

  test('Test 08 - should display element-description with smaller font weight', async () => {
    const secondElement = await pageObject.getEntityListEntry(1);
    await expect(secondElement).toBeEnabled();

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await secondElement.click();

    const elementDescription = await pageObject.getElementDescriptionForSelected();

    expect(await pageObject.getCssProperty(elementDescription, "font-weight")).toBe('400');
  });
});