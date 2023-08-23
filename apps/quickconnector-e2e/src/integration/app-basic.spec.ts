/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Quick connector App - basic tests', () => {
  let pageObject: AppPage;
  let accessToken: string;
  const fontStyle = 'font-style';
  const italic = 'italic';
  const sleepTime = 1000;
  const quickConnectorTitle = 'Quick connector';
  const availableConnections = 'Available connections';
  const selectedConnection = 'Selected connection';
  const selectConnectionToPreview = 'Select a connection to preview';
  const cancelButtonText = 'Cancel';
  const connectButtonText = 'Connect';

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

  test('Test 01 - should check if the page is running', async ({ page }) => {
    const title = await page.title();
    await pageObject.waitTimeout(sleepTime);
    expect(title).toBe(quickConnectorTitle);
  });

  test('Test 02 - should display Available connections text', async () => {
    const element = await pageObject.getAvailableConnectionsLabel();

    expect(await element.textContent()).toContain(availableConnections);
  });

  test('Test 03 - should display Selected connection text', async () => {
    const element = await pageObject.getSelectedConnectionLabel();

    expect(await element.textContent()).toBe(selectedConnection);
  });

  test('Test 04 - should be "Select a connection to preview" text on detail area when nothing is selected', async () => {
    await pageObject.getLoadingPanelHidden();
    await pageObject.waitTimeout(sleepTime);

    const preselectedElement = await pageObject.getElementCountFromGrid(0);
    await preselectedElement.click();

    const element = await pageObject.getNoSelectTextSpan();
    const fStyle = await pageObject.getCssProperty(element, fontStyle);

    expect(await element.textContent()).toBe(selectConnectionToPreview);
    expect(fStyle).toBe(italic);
  });

  test('Test 05 - should check if the place button is disabled if there is no selection', async () => {
    await pageObject.getLoadingPanelHidden();
    await pageObject.waitTimeout(sleepTime);

    const preselectedElement = await pageObject.getElementCountFromGrid(0);
    await preselectedElement.click();

    const element = await pageObject.getConnectButton();

    await expect(element).toBeDisabled();
  });

  test('Test 06 - should find Cancel button', async () => {
    const element = await pageObject.getCancelButton();

    await expect(element).toBeEnabled();
  });

  test('Test 07 - should display Connect text', async () => {
    const element = await pageObject.getConnectButton();

    expect(await element.textContent()).toBe(connectButtonText);
  });

  test('Test 08 - should display Cancel text', async () => {
    const element = await pageObject.getCancelButton();

    expect(await element.textContent()).toBe(cancelButtonText);
  });

  test('Test 09 - should the Connect button be disabled when nothing is selected', async () => {
    await pageObject.getLoadingPanelHidden();
    await pageObject.waitTimeout(sleepTime);

    const preselectedElement = await pageObject.getElementCountFromGrid(0);
    await preselectedElement.click();
    
    const connectButton = await pageObject.getConnectButton();

    await expect(connectButton).toBeDisabled();
  });

  test('Test 10 - should the Cancel button be enabled', async () => {
    const cancelButton = await pageObject.getCancelButton();

    await expect(cancelButton).toBeEnabled();
  });

  test('Test 11 - should not display the loading panel', async () => {
    const loadingPanel = await pageObject.getLoadingPanelHidden();

    await pageObject.waitTimeout(sleepTime);

    await expect(loadingPanel).toBeUndefined();
  });

  test('Test 12 - should not display web3d panel when nothing is selected', async () => {
    await pageObject.getLoadingPanelHidden();
    await pageObject.waitTimeout(sleepTime);

    const preselectedElement = await pageObject.getElementCountFromGrid(0);;
    await preselectedElement.click();

    const selectedSolution = await pageObject.getWeb3dPanel();

    expect(selectedSolution).toBeDefined();
    expect(await pageObject.getCssProperty(selectedSolution, 'visibility')).toBe('collapse');
  });

  test('Test 13 - should display element-count with bigger font weight', async () => {
    const elementCount = await pageObject.getElementCountFromGrid(0);

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await pageObject.waitTimeout(sleepTime);

    expect(await pageObject.getCssProperty(elementCount, 'font-weight')).toBe('700');
  });

  test('Test 14 - should display element-description with smaller font weight', async () => {
    const elementDescription = await pageObject.getElementDescriptionFromGrid(0);

    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();

    await pageObject.waitTimeout(sleepTime);

    expect(await pageObject.getCssProperty(elementDescription, 'font-weight')).toBe('400');
  });

  test('Test 15 - should preselect first element', async () => {
    //Wait for the loading panel to be hidden
    await pageObject.getLoadingPanelHidden();
    await pageObject.waitTimeout(sleepTime);

    const connectButton = await pageObject.getConnectButton();
    const firstElement = await pageObject.getEntityListEntry(0);

    expect(connectButton).toBeEnabled();
    await expect(firstElement).toHaveClass(/selected-item/);
  });
});
