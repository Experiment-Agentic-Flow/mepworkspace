/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { generateRunId } from '../utils/run-id';

/** Static routes, labels, and patterns for the Cost Libraries feature. */
export const COST_LIBRARIES = {
  path: '/libraries',
  sectionTitle: 'Cost Libraries',
  namePrefix: 'Automation Cl',
  buttons: {
    addCostLibrary: 'Add Cost Library',
    create: 'Create',
  },
  nameInputLabel: /name/i,
  detailUrlPathSegment: '/libraries/costs/',
  detailUrlIdPattern: /\/libraries\/costs\/([a-f0-9-]{36})/,
  uuidPattern: /^[a-f0-9-]+$/,
} as const;

const READY_TIMEOUT_MS = 30_000;
const SPINNER_TIMEOUT_MS = 30_000;

/**
 * Page Object Model for the ECUI Cost Libraries listing and detail pages.
 */
export class CostLibrariesPage extends BasePage {
  readonly content: Locator;
  readonly sectionTitle: Locator;
  readonly addCostLibraryButton: Locator;
  readonly nameInput: Locator;
  readonly createButton: Locator;
  readonly spinner: Locator;
  readonly settingsButton: Locator;
  readonly settingsPanel: Locator;
  readonly settingsLibraryNameInput: Locator;
  readonly breadcrumb: Locator;

  constructor(page: Page) {
    super(page);
    this.content = page.locator('#content:visible').first();
    this.sectionTitle = page.locator('#section-title');
    this.addCostLibraryButton = page.getByRole('button', {
      name: COST_LIBRARIES.buttons.addCostLibrary,
    });
    this.nameInput = page.getByRole('textbox', { name: COST_LIBRARIES.nameInputLabel });
    this.createButton = page.getByRole('button', {
      name: COST_LIBRARIES.buttons.create,
      exact: true,
    });
    this.spinner = page.locator('.spinner-container');
    this.settingsButton = page.locator('#settings');
    this.settingsPanel = page.locator('#settingsPanel');
    this.settingsLibraryNameInput = page.locator('#name-');
    this.breadcrumb = page.locator('#bcrumb1');
  }

  /** Generates a unique cost library name for the current test run. */
  static generateUniqueName(): string {
    return `${COST_LIBRARIES.namePrefix} ${generateRunId()}`;
  }

  /** Returns true when `id` looks like a valid cost library UUID. */
  static isValidCostLibraryId(id: string | null | undefined): id is string {
    return typeof id === 'string' && COST_LIBRARIES.uuidPattern.test(id);
  }

  async goto(): Promise<void> {
    await this.page.goto(COST_LIBRARIES.path);
    await this.waitForReady();
  }

  async waitForReady(): Promise<void> {
    await this.content.waitFor({ state: 'visible', timeout: READY_TIMEOUT_MS });
  }

  async expectListingPage(): Promise<void> {
    await expect(this.sectionTitle).toHaveText(COST_LIBRARIES.sectionTitle);
  }

  libraryCard(name: string): Locator {
    return this.page.getByText(name, { exact: true });
  }

  async clickAddCostLibrary(): Promise<void> {
    await this.addCostLibraryButton.click();
  }

  async fillName(name: string): Promise<void> {
    await this.nameInput.fill(name);
  }

  async clickCreate(): Promise<void> {
    await this.createButton.click();
  }

  async waitForDetailPageNavigation(): Promise<void> {
    await this.page.waitForURL((url) => {
      const path = url.pathname;
      return (
        path.includes(COST_LIBRARIES.detailUrlPathSegment) &&
        !path.endsWith('/create')
      );
    });
  }

  extractCostLibraryIdFromUrl(): string | null {
    const idMatch = new URL(this.page.url()).pathname.match(
      COST_LIBRARIES.detailUrlIdPattern
    );
    return idMatch?.[1] ?? null;
  }

  async waitForSpinnerHidden(): Promise<void> {
    await this.spinner.waitFor({ state: 'hidden', timeout: SPINNER_TIMEOUT_MS });
  }

  async clickSettings(): Promise<void> {
    await this.settingsButton.click();
    await this.settingsPanel.waitFor({ state: 'visible', timeout: READY_TIMEOUT_MS });
  }

  async expectSettingsPanelName(name: string): Promise<void> {
    await expect(this.settingsLibraryNameInput).toHaveValue(name);
  }

  async expectBreadcrumbName(name: string): Promise<void> {
    await expect(this.breadcrumb).toHaveText(name);
    await expect(this.breadcrumb).toHaveAttribute('title', name);
  }

  async expectLibraryCardVisible(name: string): Promise<void> {
    await expect(this.libraryCard(name)).toBeVisible();
  }

  async openLibraryByName(name: string): Promise<void> {
    const card = this.page
      .locator('#cost-library-tile-view-card')
      .filter({ hasText: name })
      .first();
    await card.locator('#cost-library-card-default-image').click();
    await this.waitForDetailPageNavigation();
    await this.waitForReady();
  }

  async expectItemVisible(itemText: string): Promise<void> {
    const itemInList = this.page
      .locator('#items-list')
      .getByText(itemText, { exact: true })
      .first();
    await expect(itemInList).toBeVisible({ timeout: READY_TIMEOUT_MS });
  }
}
