/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the ECUI Estimates landing page (`/estimates`).
 *
 * `/estimates` is the default post-login route for ECUI — the app's
 * root route redirects here (`{ path: '', redirectTo: 'estimates', pathMatch: 'full' }`
 * in `app-routing.module.ts`). Landing here naturally absorbs the post-login
 * bootstrap chain (auth → identity → permissions → license → customer setup),
 * which is the pre-condition required before any authenticated action can succeed.
 *
 * This page is used as the post-login assertion target in `login.spec.ts` to
 * confirm the Cognito authentication flow completed and the app has bootstrapped.
 *
 * Markup landmarks (sourced from
 * `libs/ecui/shared/estimates/feature/src/lib/containers/estimates/estimates.component.html`):
 *   - `#libraries-title`  — section header; present once Angular and ecui-layout
 *                           have fully bootstrapped.
 *   - `#add-estimate`     — "Add Estimate" primary button; only rendered after the
 *                           post-login NgRx bootstrap chain has wired up auth/
 *                           identity/permissions and license slices. Used as the
 *                           canonical bootstrap-complete gate (mirrors the hcui-e2e
 *                           `waitForBootstrap` pattern).
 *   - `#estimate-row`     — individual estimate rows in the listing.
 */
export class AllEstimatesPage extends BasePage {
  /**
   * Section header — present once Angular and ecui-layout have fully
   * bootstrapped and the estimates route has resolved.
   */
  readonly sectionHeader: Locator;

  /**
   * "Add Estimate" primary button. Used as the **bootstrap-complete gate** in
   * {@link waitForBootstrap}: this button is only rendered after the post-login
   * NgRx bootstrap chain has wired up auth/identity/permissions and license
   * slices. Waiting for it to be visible proves the in-memory state is ready
   * for subsequent authenticated actions.
   */
  readonly addEstimateButton: Locator;

  constructor(page: Page) {
    super(page);
    this.sectionHeader = page.locator('#libraries-title');
    this.addEstimateButton = page.locator('#add-estimate');
  }

  /** Navigate to the estimates landing page (`/estimates`). */
  async goto(): Promise<void> {
    await this.page.goto('/estimates');
    await this.waitForBootstrap();
  }

  /**
   * Wait until the post-login bootstrap chain has fully hydrated the NgRx
   * slices the app depends on.
   *
   * The `#add-estimate` button is only rendered after auth/identity/permissions
   * and license have been set up. Waiting for it to be visible is the
   * canonical bootstrap-complete signal — the same pattern `hcui-e2e` uses
   * with the "Create Estimate" button.
   *
   * @param timeoutMs - Max time to wait. Defaults to 30 s to cover Cognito
   *   redirect latency on the first load after login.
   */
  async waitForBootstrap(timeoutMs: number = 30_000): Promise<void> {
    await expect(this.addEstimateButton).toBeVisible({ timeout: timeoutMs });
  }
}
