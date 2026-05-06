import { Page, Locator } from '@playwright/test';

export class AllEstimatesPage {
  readonly page: Page;
  readonly breadcrumb: Locator;

  constructor(page: Page) {
    this.page = page;
    this.breadcrumb = page.getByLabel('breadcrumb').locator('span').filter({ hasText: 'All Estimates' });
  }
}