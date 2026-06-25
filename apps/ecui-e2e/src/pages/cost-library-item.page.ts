/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { type Page, type Locator, type Response } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the Cost Library detail / item-edit page
 * (/libraries/costs/:id).
 *
 * Exposes all locators and interaction helpers for the item form and
 * cost-row section, keeping raw selectors out of test files.
 */
export class CostLibraryItemPage extends BasePage {
  /** Full-page loading spinner. */
  readonly spinner: Locator;
  /** Library title in the page header. */
  readonly titleHeader: Locator;
  /** "Create" button that opens the inline item form. */
  readonly createButton: Locator;
  /** Item code text input (inline edit). */
  readonly itemCodeInput: Locator;
  /** Item code field (for assertions after save). */
  readonly itemCodeField: Locator;
  /** Item description text field. */
  readonly descriptionField: Locator;
  /** Part Number text field. */
  readonly partNumberField: Locator;
  /** Cost Types multi-select trigger button. */
  readonly costTypesButton: Locator;
  /** Cost Types option list (opened by costTypesButton). */
  readonly costTypesList: Locator;
  /** Takeoff Unit type-ahead input. */
  readonly takeoffUnitInput: Locator;
  /** Takeoff Unit suggestion dropdown. */
  readonly takeoffUnitDropdown: Locator;
  /** Formula Name type-ahead input. */
  readonly formulaInput: Locator;
  /** Formula Name suggestion dropdown. */
  readonly formulaDropdown: Locator;
  /**
   * "Costs" tab that loads cost-row inputs.
   *
   * NOTE: Uses "datatestfield" (no hyphens), which differs from the
   * "data-test-field" (hyphenated) convention used elsewhere. This matches
   * the actual DOM attribute emitted by the costs-tab host element.
   */
  readonly costsTab: Locator;
  /**
   * First "conversion by unit" field on the Costs tab.
   * Used as a readiness gate after clicking the Costs tab and to extract
   * the item ID from the element's id attribute.
   */
  readonly costConversionByUnitField: Locator;
  /** Breadcrumb link back to the library list. */
  readonly breadcrumb: Locator;
  /** Settings button on the library detail page. */
  readonly settingsButton: Locator;
  /** Add Cost Library button on /libraries (readiness gate). */
  readonly addCostLibraryButton: Locator;

  constructor(page: Page) {
    super(page);
    this.spinner                   = page.locator('.spinner-container');
    // #title-header-text (combo-title) is commented out (MEPTW-3566).
    // The Settings panel renders the library name via <text-input [id]="'name-'">,
    // which produces <input id="name-"> — assert with toHaveValue(), not toHaveText().
    this.titleHeader               = page.locator('[id="name-"]');
    this.createButton              = page.getByRole('button', { name: /create/i });
    this.itemCodeInput             = page.getByRole('textbox', { name: /item code/i });
    this.itemCodeField             = page.locator('[data-test-field="edit-item-code"]');
    this.descriptionField          = page.locator('[data-test-field="edit-item-description"]');
    this.partNumberField           = page.locator('[data-test-field="edit-item-partNumber"]');
    this.costTypesButton           = page.locator('[data-test-field="edit-item-costTypes-button"]');
    this.costTypesList             = page.locator('[data-test-field="edit-item-costTypes-list"]');
    this.takeoffUnitInput          = page.locator('[data-test-field="edit-item-takeoffUnit"]');
    this.takeoffUnitDropdown       = page.locator('#item\\:\\:takeoffUnitDropDown');
    this.formulaInput              = page.locator('[data-test-field="edit-item-formulaId"]');
    this.formulaDropdown           = page.locator('#item\\:\\:formulaIdDropDown');
    this.costsTab                  = page.locator('[datatestfield="costs-tab"]');
    this.costConversionByUnitField = page.locator('[data-test-field="edit-item-cost-conversionByUnit"]');
    this.breadcrumb                = page.locator('#bcrumb1');
    this.settingsButton            = page.locator('[title="Settings"]');
    this.addCostLibraryButton      = page.locator('#add-cost-libraryButton');
  }

  /**
   * Navigate to the Cost Library detail page and wait for spinner to hide.
   */
  async goto(costLibraryId = ""): Promise<void> {
    await this.page.goto(`/libraries/costs/${costLibraryId}`);
    await this.spinner.waitFor({ state: 'hidden', timeout: 30_000 });
  }

  // ── Row-scoped locators ───────────────────────────────────────────────────

  /**
   * Locator scoped to the Labor cost row.
   * NOTE: Filter relies on '.cost-row-label' CSS class from item-form-cost-row.
   * Replace with a data-test attribute once one is available on the label element.
   */
  laborRow(): Locator {
    return this.page
      .locator('item-form-cost-row')
      .filter({ has: this.page.locator('.cost-row-label', { hasText: 'Labor' }) });
  }

  /** Labor Productivity (conversionByUnit) field. */
  laborConversionField(): Locator {
    return this.laborRow().locator('[data-test-field="edit-item-cost-conversionByUnit"]');
  }

  /** Labor Rate field. */
  laborRateField(): Locator {
    return this.laborRow().locator('[data-test-field="edit-item-cost-rate"]');
  }

  /** Labor Unit Cost (read-only, auto-calculated) field. */
  laborUnitCostField(): Locator {
    return this.laborRow().locator('[data-test-field="edit-item-cost-unitCost"]');
  }

  /** Locator scoped to the Material cost row. */
  materialRow(): Locator {
    return this.page
      .locator('item-form-cost-row')
      .filter({ has: this.page.locator('.cost-row-label', { hasText: 'Material' }) });
  }

  /** Material Price (rate) field. */
  materialRateField(): Locator {
    return this.materialRow().locator('[data-test-field="edit-item-cost-rate"]');
  }

  /** Material Conversion field. */
  materialConversionField(): Locator {
    return this.materialRow().locator('[data-test-field="edit-item-cost-conversion"]');
  }

  /** Material Unit Cost (read-only, auto-calculated) field. */
  materialUnitCostField(): Locator {
    return this.materialRow().locator('[data-test-field="edit-item-cost-unitCost"]');
  }

  /**
   * Return the item list row matching a given item code.
   * Used on the library detail page after breadcrumb navigation.
   */
  itemRow(code: string): Locator {
    return this.page.locator('[data-test-id^="item-row:"]').filter({ hasText: code });
  }

  /**
   * Return the Cost Types icons cell within an item row.
   * The cell's `title` attribute is set to the comma-joined cost type names
   * (e.g. "Labor,Material") and is the correct target for cost-type assertions
   * in the list view — cost types render as icon glyphs, not text.
   */
  itemCostTypesCell(code: string): Locator {
    return this.itemRow(code).locator('[data-test-id$=":icons"]');
  }

  // ── Network helpers ───────────────────────────────────────────────────────

  /**
   * Wait for a specific JSON Patch op to complete on costlibraries/items/.
   * Matches by path suffix to avoid false-positives from concurrent requests.
   *
   * @param pathSuffix - e.g. '/conversion' or '/rate'
   */
  awaitCostPatch(pathSuffix: string): Promise<Response> {
    return this.page.waitForResponse(
      (res) => {
        if (
          res.request().method() !== 'PATCH' ||
          !res.url().includes('costlibraries/items/') ||
          !res.ok()
        ) {
          return false;
        }
        try {
          const ops = JSON.parse(res.request().postData() ?? '[]') as Array<{ path: string }>;
          return ops.some((op) => op.path.endsWith(pathSuffix));
        } catch {
          return false;
        }
      },
      { timeout: 30_000 },
    );
  }

  /**
   * Wait for the network to go idle after a PATCH auto-save.
   * Ensures Angular has processed the XHR load event (itemServiceUpdateSuccess)
   * and updated costItem fields before the next field fires its recalculation.
   */
  async waitForAutoSave(): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout: 10_000 });
  }
}
