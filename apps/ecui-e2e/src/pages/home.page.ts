/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the ECUI home page.
 *
 * Encapsulates all locators and interactions for the page, keeping
 * spec files free of selector details. Locators follow the Phase 4 hierarchy:
 *   1. getByRole / getByLabel  — accessibility-first, resilient to markup changes
 *   2. Static IDs (#content) — for framework-rendered shell elements
 *
 * Never use page.waitForTimeout() — rely on actionability checks and
 * web-first assertions (await expect(locator).toBeVisible()) instead.
 */
export class HomePage extends BasePage {
  // ── Locators ─────────────────────────────────────────────────────────────────
  readonly pageTitle: Locator;
  /** Present in the DOM only after Angular and ecui-layout have fully bootstrapped. */
  readonly content: Locator;

  constructor(
    page: Page,
    private readonly automationLogin = false,
  ) {
    super(page);
    // page is inherited as a public readonly from BasePage — no re-declaration needed.
    this.pageTitle = page.getByRole('heading', { level: 1 });
    this.content = page.locator('#content');
  }

  // ── Actions ──────────────────────────────────────────────────────────────────

  /** Navigate to the application login page. */
  async goto(): Promise<void> {
    const query = this.automationLogin ? '?automation=true' : '';
    await this.page.goto(`/login${query}`);
  }

  /**
   * Wait for Angular and the app shell to finish bootstrapping.
   * Only call this after a successful automation-login redirect; #content
   * is rendered by ecui-layout and is not present on the SSO sign-in page.
   * waitForLoad() is inherited from BasePage.
   */
  async waitForAppReady(): Promise<void> {
    await this.waitForLoad();
    await this.content.waitFor({ state: 'visible' });
  }
}
