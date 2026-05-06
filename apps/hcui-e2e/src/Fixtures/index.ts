/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test as base } from '@playwright/test';
import { HomePage } from '../Pages/home.page';
import { ConfigurationHelper } from '../Core/Configuration/configuration-helper';

/**
 * Type declaration for all custom page-object fixtures available in tests.
 * Add new page objects here as the test suite grows.
 */
export type AppFixtures = {
  homePage: HomePage;
};

/**
 * Extended test with app-specific fixtures.
 * Import `test` and `expect` from this file in all spec files
 * instead of from `@playwright/test` directly.
 */
export const test = base.extend<AppFixtures>({
  homePage: async ({ page }, use) => {
    // automationLogin is read from the active env JSON (DevEnv.json, StgEnv.json, etc.)
    // so it automatically reflects the correct value for the target environment.
    const automationLogin = ConfigurationHelper.environmentConfiguration.automationLogin ?? false;
    const homePage = new HomePage(page, automationLogin);
    await homePage.goto();
    await use(homePage);
  },
});

export { expect } from '@playwright/test';
