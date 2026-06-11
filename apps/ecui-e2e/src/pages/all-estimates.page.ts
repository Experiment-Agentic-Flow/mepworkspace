import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the All Estimates landing page.
 *
 * This is the first page a ProjectOwner user sees after a successful login.
 * Used as the post-login assertion target in login.spec.ts and global-setup.ts
 * to confirm the Cognito authentication flow completed.
 */
export class AllEstimatesPage extends BasePage {
  /**
   * "Add Estimate" toolbar button. Enabled only after Angular has fully
   * bootstrapped and the user session is established. Used as the
   * bootstrap-complete gate in login assertions and global-setup.
   */
  readonly createEstimateButton: Locator;

  constructor(page: Page) {
    super(page);
    this.createEstimateButton = page.locator('#add-estimateButton');
  }

  /**
   * AllEstimatesPage is not reachable via direct navigation.
   * The Cognito login redirect lands here automatically after a successful
   * authentication. Call loginToSite() from your test or global-setup.ts instead.
   */
  async goto(): Promise<void> {
    throw new Error(
      'AllEstimatesPage is not reachable via direct navigation. ' +
        'Call loginToSite() from your test or global-setup.ts instead.',
    );
  }

  /**
   * Wait for the post-login page to confirm login completed and Angular has
   * fully bootstrapped. Used by global-setup.ts and login.spec.ts.
   *
   * Uses an explicit 60s timeout because the default actionTimeout (10s)
   * is too tight for Angular's async bootstrapping on a cold load.
   */
  async waitForBootstrap(): Promise<void> {
    await this.createEstimateButton.waitFor({ state: 'visible', timeout: 60_000 });
  }
}
