/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test as base } from '@playwright/test';
import { HomePage } from '../pages/home.page';

/**
 * Typed options resolved once at the playwright.config.ts level.
 * Never read process.env directly in Page Objects or spec files.
 */
export type AppOptions = {
  /** Whether to append ?automation=true to the login URL. Set via playwright.config.ts. */
  automationLogin: boolean;
};

/**
 * Type declaration for all custom page-object fixtures available in tests.
 * Add new page objects here as the test suite grows.
 */
export type AppFixtures = {
  homePage: HomePage;
};

/**
 * Extended test with app-specific fixtures and options.
 * Import `test` and `expect` from this file in all spec files
 * instead of from `@playwright/test` directly.
 */
export const test = base.extend<AppFixtures & AppOptions>({
  // Declare as a Playwright option so playwright.config.ts can set the default.
  automationLogin: [false, { option: true }],

  homePage: async ({ page, automationLogin }, use) => {
    const homePage = new HomePage(page, automationLogin);
    await homePage.goto();
    await use(homePage);
  },
});

export { expect } from '@playwright/test';
