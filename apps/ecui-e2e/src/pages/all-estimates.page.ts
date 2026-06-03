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
 *   Priority 1 — page.locator('#content') targets the element by its stable
 *   HTML id attribute, which is the most resilient selector available.
 *   No XPath or deep CSS selectors are used.
 */
export class AllEstimatesPage extends BasePage {
  /**
   * The main content container identified by id="content" — present only
   * after a successful login redirect lands on this page. Used as the
   * canonical post-login assertion to confirm the user is on the correct page.
   */
  readonly content: Locator;

  constructor(page: Page) {
    super(page);
    this.content = page.locator('#content');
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
