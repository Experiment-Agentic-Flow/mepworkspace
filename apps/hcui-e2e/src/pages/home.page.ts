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

  constructor(
    page: Page,
    private readonly automationLogin = false,
  ) {
    this.page = page;

    this.pageTitle = page.getByRole('heading', { level: 1 });
  }

  // ── Actions ─────────────────────────────────────────────────────────────────

  /** Navigate to the application login page. */
  async goto(): Promise<void> {
    const query = this.automationLogin ? '?automation=true' : '';
    await this.page.goto(`/login${query}`);
  }

  /**
   * Wait for the page to be fully loaded.
   * Uses the 'load' browser event rather than 'networkidle' to avoid false
   * timeouts in SPAs with polling, WebSockets, or background requests.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('load');
  }
}
