/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page } from '@playwright/test';

/**
 * Abstract base class for all Page Object Models in hcui-e2e.
 *
 * Enforces the Phase 4 Web-First standards:
 *   - All interactions use Playwright's built-in actionability checks
 *     (visible + stable + enabled polling) — never page.waitForTimeout().
 *   - All locators are returned as typed `Locator` objects, never raw strings.
 *   - Navigations use `page.goto()` / `page.waitForURL()` with the configured
 *     navigationTimeout (30 s) from playwright.config.ts.
 *
 * Locator hierarchy (Priority 1 → 3):
 *   1. Static IDs  — page.getByTestId('id') or page.locator('[data-testid="id"]')
 *                    Essential for DevExtreme / Wijmo components that lack ARIA roles.
 *   2. User-facing — page.getByRole(), page.getByLabel(), page.getByText()
 *                    Accessibility-first; resilient to markup changes.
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
   * Use for smoke/network tests that need to observe responses regardless
   * of Angular bootstrapping state or authentication.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  /**
   * Wait for the network to reach an idle state (no in-flight requests).
   * Use after actions that trigger background API calls (e.g. form submit)
   * instead of page.waitForTimeout().
   */
  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
}
