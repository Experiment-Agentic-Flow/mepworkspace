/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { generateRunId } from '../utils/run-id';

/** Static routes, labels, and patterns for the Estimates feature. */
export const ESTIMATES = {
  path: '/estimates',
  namePrefix: 'Automation Est',
} as const;

/**
 * Page Object Model for the Estimates grid page (/estimates).
 *
 * Locator strategy:
 *   Priority 1 — stable HTML id attributes (#content, #add-estimate).
 *   Priority 2 — ARIA roles (button) for user-facing controls.
 *   Priority 3 — text-based locators for dynamic grid cells.
 */
export class EstimatesPage extends BasePage {
  /** Main content container — visible only after the grid fully renders. */
  readonly content: Locator;

  /** "Create Estimate" toolbar button. */
  readonly createEstimateButton: Locator;

  constructor(page: Page) {
    super(page);
    this.content = page.locator('#content');
    this.createEstimateButton = page.getByRole('button', { name: 'Create Estimate' });
  }

  /** Generates a unique estimate name for the current test run. */
  static generateUniqueName(): string {
    return `${ESTIMATES.namePrefix} ${generateRunId()}`;
  }

  async goto(): Promise<void> {
    await this.page.goto(ESTIMATES.path);
    await this.content.waitFor({ state: 'visible' });
  }

  /**
   * Assert the authenticated estimates listing page rendered — used as the
   * post-login smoke check by fixtures and global setup.
   */
  async expectListingPage(): Promise<void> {
    await expect(this.createEstimateButton).toBeVisible();
  }

  /**
   * Locate the grid row that contains the given estimate name.
   * The estimates grid renders rows as plain <div> elements with no ARIA
   * role="row", so the row is reached by walking one level up from the
   * name cell.
   *
   * TODO: replace with `page.getByTestId('estimate-row')` once the app team
   * adds a data-testid attribute to the row element.
   */
  estimateRow(name: string): Locator {
    return this.page.getByText(name, { exact: true }).locator('..');
  }

  /** The cell that shows the estimate name inside the grid. */
  estimateNameCell(name: string): Locator {
    return this.page.getByText(name, { exact: true });
  }
}
