/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';
import { AzureConfigProvider } from '../../../azure-config-provider/azure-config-provider';

test.describe('Quick connector App - errors tests', async () => {
    let pageObject: AppPage;
    let accessToken: string;
    const unknownErrorMessage = 'An unknown error has occurred.';
    const noSolutionsErrorMessage = 'No solutions found.';
    const availableConnections = 'Available connections (0)';
    const noDataToDisplayMessage = 'No data to display';

    test.beforeAll(async ({ environment, url }) => {
        await AzureConfigProvider.SetPlaywrightCredeantials(environment);
        pageObject = new AppPage(url, environment);
        const requestResponse = await pageObject.getAccessToken();
        accessToken = requestResponse.accessToken;
    });

    test.describe('Quick connector App - unknown errors', async () => {
        test.beforeEach(async ({ page }) => {
            pageObject.page = page;
            const computedUrl = pageObject.computeUrlForUndefinedEnvironment(accessToken);
            await pageObject.navigateToUrl(computedUrl!);
        });

        test('Test 01 - should display unknown error message', async () => {
            expect(await (await pageObject.getErrorMessage()).textContent()).toBe(unknownErrorMessage);
        });

        test('Test 02 - should display "No data to display" in available connections grid.', async () => {
            expect(await (await pageObject.getNoDataToDisplayLabel()).textContent()).toBe(noDataToDisplayMessage);
        });

        test('Test 03 - should display "Available connections (0)"', async () => {
            expect(await (await pageObject.getAvailableConnectionsLabel()).textContent()).toBe(availableConnections);
        });
    });

    test.describe('Quick connector App - no solutions', async () => {
        test.beforeEach(async ({ page }) => {
            pageObject.page = page;
            const computedUrl = pageObject.computeUrlNoSolutions(accessToken);
            await pageObject.navigateToUrl(computedUrl!);
        });

        test('Test 01 - should display "No solutions found" error message', async () => {
            expect(await (await pageObject.getErrorMessage()).textContent()).toBe(noSolutionsErrorMessage);
        });

        test('Test 02 - should display "No data to display" in available connections grid.', async () => {
            expect(await (await pageObject.getNoDataToDisplayLabel()).textContent()).toBe(noDataToDisplayMessage);
        });

        test('Test 03 - should display "Available connections (0)"', async () => {
            expect(await (await pageObject.getAvailableConnectionsLabel()).textContent()).toBe(availableConnections);
        });
    });
});