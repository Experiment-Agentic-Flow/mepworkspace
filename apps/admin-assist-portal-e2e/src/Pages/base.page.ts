/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Abstract base class for all Page Object Models in admin-assist-portal-e2e.
 *
 * Enforces web-first standards:
 *   - All interactions use Playwright's built-in actionability checks
 *     (visible + stable + enabled polling) — never page.waitForTimeout().
 *   - All locators are returned as typed `Locator` objects, never raw strings.
 *   - Navigations use `page.goto()` / `page.waitForURL()` with the configured
 *     navigationTimeout (30 s) from playwright.config.ts.
 *
 * Locator hierarchy (Priority 1 → 3):
 *   1. Static IDs  — page.getByTestId('id') or page.locator('[data-testid="id"]')
 *   2. User-facing — page.getByRole(), page.getByLabel(), page.getByText()
 *   3. Semantic CSS — page.locator('.well-known-class') as last resort.
 *                    Strictly prohibited: deep CSS (div > span) and XPath.
 *
 * @example
 *   export class MyFeaturePage extends BasePage {
 *     readonly saveButton = this.page.getByRole('button', { name: 'Save' });
 *
 *     async goto(): Promise<void> {
 *       await this.page.goto('/my-feature');
 *     }
 *   }
 */
export abstract class BasePage {
  constructor(readonly page: Page) {}

  /**
   * Navigate to the page. Every concrete POM must implement its own URL
   * and optional query-string logic here.
   */
  abstract goto(): Promise<void>;

  /**
   * Wait for the browser `load` event.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  /**
   * Returns a locator for the main content element.
   * Useful for confirming the app shell has bootstrapped.
   */
  get mainContent(): Locator {
    return this.page.locator('#mainContent');
  }
}

// Re-export expect so test files can import it from BasePage if desired.
export { expect };
