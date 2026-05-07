import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the All Estimates landing page.
 *
 * This is the first page a ProjectOwner user sees after a successful login.
 * It is used as the post-login assertion target in Login.spec.ts and
 * auth.setup.ts to confirm the Cognito authentication flow completed.
 *
 * Selector strategy:
 *   The breadcrumb uses `getByLabel('breadcrumb')` (semantic ARIA landmark)
 *   rather than a CSS selector, making it resilient to markup changes.
 *   The inner `span` + `hasText` filter targets the specific breadcrumb
 *   segment because the nav contains multiple spans (home, separator, current).
 */
export class AllEstimatesPage {
  readonly page: Page;

  /**
   * The "All Estimates" breadcrumb segment — visible only after a successful
   * login redirect lands on this page. Used as the canonical post-login
   * assertion to confirm the user is on the correct page.
   */
  readonly breadcrumb: Locator;

  constructor(page: Page) {
    this.page = page;
    this.breadcrumb = page
      .getByLabel('breadcrumb')
      .locator('span')
      .filter({ hasText: 'All Estimates' });
  }
}
