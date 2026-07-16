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

  /** Add row toolbar button in estimate spreadsheet. */
  readonly addNewButton: Locator;

  /** Placeholder text shown for a newly inserted row. */
  readonly newItemPlaceholder: Locator;

  /** Horizontal scroll root for virtualized spreadsheet columns. */
  readonly gridRoot: Locator;

  /** Shared inline editor used by spreadsheet custom editing. */
  readonly inlineEditor: Locator;

  /** Delete toolbar button for selected spreadsheet rows. */
  readonly deleteButton: Locator;

  /** Optional confirmation button when delete requires modal confirmation. */
  readonly confirmDeleteButton: Locator;

  /** Toolbar Add items button (Estimate Item view). */
  readonly addItemsButton: Locator;

  /** Add-items modal host shown after clicking Add items. */
  readonly addItemsModal: Locator;

  /** Rendered Add-items dialog content root (inside modal host). */
  readonly addItemsDialog: Locator;

  /** Cost Library combobox trigger button in the Add-items dialog. */
  readonly addItemsCostLibraryButton: Locator;

  /** Cost Library combobox dropdown list in the Add-items dialog. */
  readonly addItemsCostLibraryList: Locator;

  /** Selected Cost Library text area in the Add-items dialog. */
  readonly addItemsCostLibrarySelectedText: Locator;

  /** Search combobox text input in the Add-items dialog. */
  readonly addItemsSearchInput: Locator;

  /** Search Go action button in the Add-items dialog. */
  readonly addItemsSearchGoButton: Locator;

  /** Confirm/Add button in the Add-items dialog footer. */
  readonly addItemsConfirmButton: Locator;

  /** Spinner overlay shown while Add-items modal loads data. */
  readonly addItemsSpinner: Locator;

  constructor(page: Page) {
    super(page);
    this.spinnerContainer = page.locator('.spinner-container');
    this.estimateInfoButton = page.locator('#ptb-estimateInfoButton');
    this.panelContent = page.locator('#panel-content');
    this.jobSizeInput = page.getByRole('textbox', { name: 'Job Size' });
    this.addNewButton = page.locator('#addNewButton').first();
    this.newItemPlaceholder = page.getByText('(New Item)').first();
    this.gridRoot = page.locator('.wj-flexgrid [wj-part="root"]').first();
    this.inlineEditor = page.locator('#theGridTextInput, #unit-comboInput').first();
    this.deleteButton = page.locator('#deleteButton').first();
    this.confirmDeleteButton = page.locator('#ok-bs-confirm').first();
    this.addItemsButton = page.locator('[data-product-id="add-estimate-item"] button, [data-product-id="add-estimate-item"]').first();
    this.addItemsModal = page.locator('#add-item-estimate-modal');
    this.addItemsDialog = this.addItemsModal.locator('#addEstimateDialog');
    this.addItemsCostLibraryButton = this.addItemsDialog
      .locator('#add-item-cost-library-comboboxButton')
      .first();
    this.addItemsCostLibraryList = this.addItemsDialog
      .locator('#add-item-cost-library-comboboxList')
      .first();
    this.addItemsCostLibrarySelectedText = this.addItemsDialog
      .locator('#add-item-cost-library-comboboxSel')
      .first();
    this.addItemsSearchInput = this.addItemsDialog
      .locator('#add-item-search-comboboxTextInput')
      .first();
    this.addItemsSearchGoButton = this.addItemsDialog.locator('#searchGo').first();
    this.addItemsConfirmButton = this.addItemsDialog
      .locator('#confirm-dialog-buttonButton, #add-item-confirm-dialog-buttonButton')
      .first();
    this.addItemsSpinner = this.addItemsModal.locator('.spinner-container').first();
  }

  /** Header locator factory using spreadsheet id convention `header{fieldName}`. */
  gridHeader(fieldName: string): Locator {
    return this.page.locator(`[id="header${fieldName}"]`).first();
  }

  /** Returns a row locator that includes the provided code text. */
  rowByCode(code: string): Locator {
    return this.page.getByRole('row').filter({ hasText: code }).first();
  }

  /** Returns a code cell locator for the provided value. */
  codeCell(code: string): Locator {
    return this.page.getByRole('gridcell', { name: code, exact: true }).first();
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

  /**
   * Wait until the estimate page is fully interactive:
   * - loading spinner is gone,
   * - grid root is visible,
   * - Add items action is visible.
   */
  async waitForEstimatePageReady(): Promise<void> {
    await this.waitForLoad();
    await this.gridRoot.waitFor({ state: 'visible', timeout: 30_000 });
    await this.addItemsButton.waitFor({ state: 'visible', timeout: 30_000 });
  }

  /** Open the Estimate Info side panel and wait for it to become visible. */
  async openEstimateInfoPanel(): Promise<void> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await this.waitForLoad();
        await this.estimateInfoButton.click({ timeout: 10_000 });
        await this.panelContent.waitFor({ state: 'visible', timeout: 15_000 });
        return;
      } catch (error) {
        lastError = error;
      }
    }

    throw new Error(
      `[EstimateSpreadsheetPage] Failed to open Estimate Info panel: ${
        lastError instanceof Error ? lastError.message : String(lastError)
      }`,
    );
  }

  /** Click Add New and return new-row vertical center for coordinate-based edits. */
  async clickAddNewRowAndGetCenterY(): Promise<number> {
    await this.addNewButton.waitFor({ state: 'visible', timeout: 10_000 });
    await this.addNewButton.click();

    await this.newItemPlaceholder.waitFor({ state: 'visible', timeout: 10_000 });
    const box = await this.newItemPlaceholder.boundingBox();
    if (!box) {
      throw new Error('[EstimateSpreadsheetPage] Could not resolve new row position.');
    }

    return box.y + box.height / 2;
  }

  /**
   * Scroll virtualized columns until target header is fully visible,
   * then return its coordinates.
   */
  async scrollColumnIntoView(fieldName: string): Promise<{ x: number; width: number }> {
    const header = this.gridHeader(fieldName);
    const rootBox = await this.gridRoot.boundingBox();
    if (!rootBox) {
      throw new Error('[EstimateSpreadsheetPage] Grid root element not found.');
    }

    const scrollStepPx = 250;
    const maxScrollAttempts = 60;

    for (let attempt = 0; attempt < maxScrollAttempts; attempt++) {
      const box = await header.boundingBox({ timeout: 500 }).catch(() => null);
      if (box && box.x >= rootBox.x && box.x + box.width <= rootBox.x + rootBox.width + 1) {
        return { x: box.x, width: box.width };
      }

      const dx = box && box.x < rootBox.x ? -scrollStepPx : scrollStepPx;
      const moved = await this.gridRoot.evaluate((el, step) => {
        const before = el.scrollLeft;
        el.scrollLeft += step;
        return el.scrollLeft !== before;
      }, dx);

      if (!moved && !box) {
        await this.gridRoot.evaluate((el) => {
          el.scrollLeft = 0;
        });
      }

      await header.waitFor({ state: 'visible', timeout: 250 }).catch(() => undefined);
    }

    throw new Error(`[EstimateSpreadsheetPage] Column "${fieldName}" never became fully visible.`);
  }

  /** Edit a grid cell through the spreadsheet shared inline editor. */
  async editCell(fieldName: string, rowY: number, value: string): Promise<void> {
    const { x, width } = await this.scrollColumnIntoView(fieldName);
    await this.page.mouse.dblclick(x + width / 2, rowY);

    await this.inlineEditor.waitFor({ state: 'visible', timeout: 10_000 });
    const isUnitEditor = (await this.inlineEditor.getAttribute('id')) === 'unit-comboInput';

    await this.inlineEditor.fill(value);
    await this.page.keyboard.press(isUnitEditor ? 'Enter' : 'Tab');
    await this.inlineEditor.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => undefined);
  }

  /** Read rendered grid cell text for a given field at the target row y-position. */
  async readCellText(fieldName: string, rowY: number): Promise<string> {
    const { x, width } = await this.scrollColumnIntoView(fieldName);
    const text = await this.page.evaluate(({ centerX, centerY }) => {
      const el = document.elementFromPoint(centerX, centerY) as HTMLElement | null;
      const cell = el?.closest('.wj-cell') as HTMLElement | null;
      return (cell?.textContent ?? '').trim();
    }, {
      centerX: x + width / 2,
      centerY: rowY,
    });

    return text;
  }

  /** Select spreadsheet row by clicking its Code cell. */
  async selectRowByCode(code: string): Promise<void> {
    await this.codeCell(code).click();
  }

  /** Delete selected row; handles optional confirmation modal. */
  async deleteSelectedRow(): Promise<void> {
    await this.deleteButton.waitFor({ state: 'visible', timeout: 15_000 });
    await this.deleteButton.click();

    const requiresConfirm = await this.confirmDeleteButton
      .waitFor({ state: 'visible', timeout: 5_000 })
      .then(() => true)
      .catch(() => false);

    if (requiresConfirm) {
      await this.confirmDeleteButton.click();
    }
  }

  /** Open the Add-items modal from the estimate toolbar. */
  async openAddItemsModal(): Promise<void> {
    await this.addItemsButton.waitFor({ state: 'visible', timeout: 15_000 });
    await this.addItemsButton.click();
    await this.addItemsModal.waitFor({ state: 'visible', timeout: 30_000 });
    await this.addItemsDialog.waitFor({ state: 'visible', timeout: 30_000 });
    await this.waitForAddItemsModalReady();
  }

  /** Wait until Add-items modal overlay spinner no longer blocks pointer input. */
  async waitForAddItemsModalReady(): Promise<void> {
    await this.addItemsSpinner
      .waitFor({ state: 'hidden', timeout: 30_000 })
      .catch(() => undefined);
  }

  /** Pick a Cost Library in the Add-items dialog by visible name. */
  async selectAddItemsCostLibrary(name: string): Promise<void> {
    await this.addItemsDialog.waitFor({ state: 'visible', timeout: 15_000 });
    await this.waitForAddItemsModalReady();
    await this.addItemsCostLibraryButton.waitFor({ state: 'visible', timeout: 15_000 });
    await this.addItemsCostLibraryButton.click();
    await this.addItemsCostLibraryList.waitFor({ state: 'visible', timeout: 15_000 });
    await this.addItemsCostLibraryList.getByText(name, { exact: true }).first().click();
    await this.addItemsCostLibrarySelectedText.waitFor({ state: 'visible', timeout: 15_000 });
    await this.addItemsCostLibrarySelectedText.getByText(name, { exact: true }).waitFor({ state: 'visible', timeout: 15_000 });
  }

  /** Run an item search inside the Add-items dialog. */
  async searchAddItems(term: string): Promise<void> {
    await this.waitForAddItemsModalReady();
    await this.addItemsSearchInput.waitFor({ state: 'visible', timeout: 15_000 });
    await this.addItemsSearchInput.fill(term);
    await this.addItemsSearchGoButton.click();
    await this.waitForAddItemsModalReady();
  }

  /**
   * Add one item to takeoff list by double-clicking the item row in browser list.
   */
  async addSearchResultToTakeoffByDescription(description: string): Promise<void> {
    const result = this.addItemsModal.getByText(description, { exact: true }).first();
    await result.waitFor({ state: 'visible', timeout: 30_000 });
    await result.dblclick();
  }

  /** Confirm Add-items dialog and wait for it to close. */
  async confirmAddItems(): Promise<void> {
    await this.addItemsConfirmButton.waitFor({ state: 'visible', timeout: 15_000 });
    await this.addItemsConfirmButton.click();
    await this.addItemsModal.waitFor({ state: 'hidden', timeout: 30_000 });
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
