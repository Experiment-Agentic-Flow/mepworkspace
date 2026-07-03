/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the Create Estimate dialog/form.
 *
 * This modal is launched from the Estimates grid page. It is not a standalone
 * routed page, so `goto()` throws — open it via EstimatesPage.createEstimateButton.
 *
 * Locator strategy:
 *   Priority 2 — ARIA roles (button, textbox, spinbutton) for all interactive inputs.
 *   Priority 3 — attribute selector for the custom SelectBox placeholder.
 */
export class CreateEstimateDialog {
  /** Estimate name text input. */
  readonly nameInput: Locator;

  /** Job Size numeric input — DevExtreme renders it as spinbutton or textbox. */
  readonly sizeInput: Locator;

  /** Units SelectBox trigger — click to open the popup list. */
  readonly unitsSelectTrigger: Locator;

  /** Confirm "Create" button inside the dialog. */
  readonly createButton: Locator;

  constructor(readonly page: Page) {
    this.nameInput = page.getByRole('textbox', { name: /name/i });
    this.sizeInput = page
      .getByRole('spinbutton', { name: /size/i })
      .or(page.getByRole('textbox', { name: /size/i }));
    this.unitsSelectTrigger = page.locator('input[placeholder="Choose"]');
    this.createButton = page.getByRole('button', { name: 'Create', exact: true });
  }

  /** Select a unit option from the popup list by exact name. */
  unitOption(name: string): Locator {
    return this.page.getByRole('listitem', { name, exact: true });
  }
}

/**
 * Page Object Model for the Estimate Spreadsheet page (/estimates/:id).
 *
 * Locator strategy:
 *   Priority 1 — stable HTML id attributes (#ptb-estimateInfoButton, #panel-content).
 *   Priority 2 — ARIA roles (heading, textbox) for panel content assertions.
 *   Priority 3 — semantic CSS (.spinner-container) as documented last resort.
 */
export class EstimateSpreadsheetPage extends BasePage {
  /**
   * Loading spinner overlay — may not be present on all loading states.
   * Wait for it to be hidden after navigation; ignore if absent.
   */
  readonly spinnerContainer: Locator;

  /**
   * Estimate Info toolbar button (id="ptb-estimateInfoButton").
   * Clicking it opens the Estimate Info side panel.
   */
  readonly estimateInfoButton: Locator;

  /**
   * Side-panel content container (id="panel-content").
   * Becomes visible after the Estimate Info button is clicked.
   */
  readonly panelContent: Locator;

  /** "Job Size" labeled textbox inside the Estimate Info panel. */
  readonly jobSizeInput: Locator;

  constructor(page: Page) {
    super(page);
    this.spinnerContainer = page.locator('.spinner-container');
    this.estimateInfoButton = page.locator('#ptb-estimateInfoButton');
    this.panelContent = page.locator('#panel-content');
    this.jobSizeInput = page.getByRole('textbox', { name: 'Job Size' });
  }

  /**
   * EstimateSpreadsheetPage is reached via navigation after estimate creation —
   * not via a direct static URL. Implement goto() with a known id if needed.
   * @throws {Error} Always when called without an id.
   */
  async goto(): Promise<void> {
    throw new Error(
      'EstimateSpreadsheetPage requires a valid estimate id. ' +
        'Navigate via page.goto(`/estimates/${id}`) in your test instead.',
    );
  }

  /**
   * Wait for the spinner to disappear, then wait for the panel toolbar to be ready.
   * Safe to call unconditionally — resolves immediately if the spinner was never shown.
   */
  async waitForLoad(): Promise<void> {
    await this.spinnerContainer
      .waitFor({ state: 'hidden', timeout: 30_000 })
      .catch(() => {
        // spinner may not be present on all loading states — continue
      });
  }

  /** Open the Estimate Info side panel and wait for it to become visible. */
  async openEstimateInfoPanel(): Promise<void> {
    await this.estimateInfoButton.click();
    await this.panelContent.waitFor({ state: 'visible', timeout: 15_000 });
  }

  /**
   * Estimate name heading (h1) inside the Estimate Info panel.
   * The name is dynamic so it is returned as a factory method.
   */
  estimateNameHeading(name: string): Locator {
    return this.page.getByRole('heading', { level: 1, name });
  }

  /**
   * Job Unit input inside the Estimate Info panel.
   *
   * The DevExtreme autocomplete renders no accessible label on its <input>;
   * the nearest stable anchor is the "Job Unit" text label two DOM levels up.
   *
   * TODO: replace with page.getByTestId('job-unit-input') once the app team
   * adds a data-testid attribute to the DevExtreme autocomplete input.
   */
  readonly jobUnitInput: Locator = this.page
    .getByText('Job Unit', { exact: true })
    .locator('../..')
    .locator('input')
    .first();
}
