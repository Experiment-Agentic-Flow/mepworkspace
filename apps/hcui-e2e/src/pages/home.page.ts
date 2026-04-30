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
  /** Present in the DOM only after Angular and mep-layout have fully bootstrapped. */
  readonly mainContent: Locator;

  constructor(
    page: Page,
    private readonly automationLogin = false,
  ) {
    this.page = page;

    this.pageTitle = page.getByRole('heading', { level: 1 });
    this.mainContent = page.locator('#mainContent');
  }

  // ── Actions ─────────────────────────────────────────────────────────────────

  /** Navigate to the application login page. */
  async goto(): Promise<void> {
    const query = this.automationLogin ? '?automation=true' : '';
    await this.page.goto(`/login${query}`);
  }

  /**
   * Wait for the browser load event.
   * Sufficient for smoke tests that observe network traffic (e.g. checking for
   * 500 errors) regardless of authentication state or Angular bootstrapping.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  /**
   * Wait for Angular and the app shell to finish bootstrapping.
   * Only call this after a successful automation-login redirect; #mainContent
   * is rendered by mep-layout and is not present on the SSO sign-in page.
   */
  async waitForAppReady(): Promise<void> {
    await this.page.waitForLoadState('load');
    await this.mainContent.waitFor({ state: 'visible' });
  }
}
