import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the All Estimates landing page.
 *
 * This is the first page a ProjectOwner user sees after a successful login.
 * It is used as the post-login assertion target in Login.spec.ts and
 * auth.setup.ts to confirm the Cognito authentication flow completed.
 *
 * Locator strategy (Phase 4 hierarchy):
 *   Priority 2 — getByLabel('breadcrumb') is a semantic ARIA landmark locator,
 *   resilient to markup changes. The inner `span` + `hasText` filter targets the
 *   specific breadcrumb segment because the nav contains multiple spans.
 *   No XPath or deep CSS selectors are used.
 */
export class AllEstimatesPage extends BasePage {
  /**
   * The "All Estimates" breadcrumb segment — visible only after a successful
   * login redirect lands on this page. Used as the canonical post-login
   * assertion to confirm the user is on the correct page.
   */
  readonly breadcrumb: Locator;

  constructor(page: Page) {
    super(page);
    this.breadcrumb = page
      .getByLabel('breadcrumb')
      .locator('span')
      .filter({ hasText: 'All Estimates' });
  }

  /**
   * AllEstimatesPage is not reachable via direct navigation.
   * The Cognito login redirect lands here automatically after a successful
   * authentication. Call loginToSite() from your test or auth.setup.ts instead.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      'AllEstimatesPage is not reachable via direct navigation. ' +
        'Call loginToSite() from your test or auth.setup.ts instead.',
    );
  }
}
