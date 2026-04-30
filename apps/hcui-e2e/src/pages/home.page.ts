/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from '@playwright/test';

/**
 * Page Object Model for the HCUI home page.
 *
 * Encapsulates all locators and interactions for the page, keeping
 * spec files free of selector details. Use semantic locators
 * (getByRole, getByLabel, getByTestId) over CSS/XPath where possible.
 */
export class HomePage {
  readonly page: Page;

  // ── Navigation ──────────────────────────────────────────────────────────────
  readonly pageTitle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.pageTitle = page.getByRole('heading', { level: 1 });
  }

  // ── Actions ─────────────────────────────────────────────────────────────────

  /** Navigate to the application root. */
  async goto(): Promise<void> {
    await this.page.goto('https://dev-hcui.trimbleplatform.ninja/login?automation=true');
  }

  /**
   * Wait for the page to be fully loaded.
   * Prefer waiting for a specific element over arbitrary timeouts.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
}
