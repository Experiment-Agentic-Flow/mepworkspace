/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the ECUI home page.
 *
 * Encapsulates all locators and interactions for the page, keeping
 * spec files free of selector details.
 */
export class HomePage extends BasePage {
  /** Present in the DOM only after Angular and ecui-layout have fully bootstrapped. */
  readonly content: Locator;

  constructor(
    page: Page,
    private readonly automationLogin = false,
  ) {
    super(page);
    this.content = page.locator('#content');
  }

  /** Navigate to the application login page. */
  async goto(): Promise<void> {
    const query = this.automationLogin ? '?automation=true' : '';
    await this.page.goto(`/login${query}`);
  }
}
