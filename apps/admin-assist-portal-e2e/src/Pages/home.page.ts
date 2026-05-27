/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the Admin Assist Portal home page.
 *
 * Encapsulates all locators and interactions for the page.
 *
 * Never use page.waitForTimeout() — rely on actionability checks and
 * web-first assertions (await expect(locator).toBeVisible()) instead.
 */
export class HomePage extends BasePage {
  // ── Locators ─────────────────────────────────────────────────────────────────
  readonly pageTitle: Locator;
  /** Present in the DOM only after Angular and the app shell have fully bootstrapped. */
  readonly mainContent: Locator;

  constructor(
    page: Page,
    private readonly automationLogin = false,
  ) {
    super(page);
    this.pageTitle = page.getByRole('heading', { level: 1 });
    this.mainContent = page.locator('#mainContent');
  }

  // ── Actions ──────────────────────────────────────────────────────────────────

  /** Navigate to the application login page. */
  async goto(): Promise<void> {
    const query = this.automationLogin ? '?automation=true' : '';
    await this.page.goto(`/login${query}`);
  }

  /**
   * Wait for Angular and the app shell to finish bootstrapping.
   * Only call this after a successful automation-login redirect.
   */
  async waitForAppReady(): Promise<void> {
    await this.waitForLoad();
    await this.mainContent.waitFor({ state: 'visible' });
  }
}
