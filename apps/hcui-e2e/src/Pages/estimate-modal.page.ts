/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import type { IEstimateFormFields } from "../Core/Configuration/types";

/**
 * Page Object Model for the Create / Edit Estimate modal dialog.
 *
 * The modal is rendered by `<mep-manage-estimate>` as a DevExtreme `dx-popup`
 * with `id="estimatePopup"`. It is NOT a native `<dialog>` element and has no
 * `role="dialog"` attribute, so `page.getByRole("dialog")` does not work.
 *
 * Modal container strategy:
 *   Filter `.dx-popup-wrapper` elements to the one that contains the form
 *   (`[id="formEstimate"]`) to avoid matching any other dx-popup on the page.
 *
 * Dropdown strategy:
 *   Industry, Labor Units, Status, and Project all use `<ng-select>`, a custom
 *   Angular component. Interaction requires:
 *     1. Click `.ng-select-container` to open the panel.
 *     2. Click `.ng-dropdown-panel .ng-option` matching the desired label.
 *   Read-back: `.ng-value-label` textContent().
 *
 * Measurement Units:
 *   Rendered as radio buttons with IDs `UsScale` and `MetricScale`.
 *   The display labels are:
 *     - UsScale    -> "Imperial (feet, inches)"
 *     - MetricScale -> "Metric (centimeters, meters)"
 *   In IEstimateFormFields.measurementUnits store the display label string.
 *
 * Date field:
 *   `<dx-date-box id="submitDate">` -- interact via the inner `<input>`.
 */
export class EstimateModalPage extends BasePage {
  /** Scoped to the dx-popup wrapper that contains the estimate form. */
  readonly modal: Locator;

  readonly nameInput: Locator;
  readonly estimateIdInput: Locator;

  /** ng-select container for the Industry dropdown. */
  readonly industryContainer: Locator;
  /** ng-select container for the Labor Units dropdown. */
  readonly laborUnitsContainer: Locator;
  /** ng-select container for the Status dropdown. */
  readonly statusContainer: Locator;

  /** Inner <input> of the dx-date-box for Submit By Date. */
  readonly submitByDateInput: Locator;

  readonly createButton: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);

    // Scope to the dx-popup that wraps the estimate form.
    this.modal = page
      .locator(".dx-popup-wrapper")
      .filter({ has: page.locator('[id="formEstimate"]') });

    this.nameInput = this.modal.locator("#estimateName");
    this.estimateIdInput = this.modal.locator("#estimateId");

    this.industryContainer = this.modal.locator("ng-select#industry");
    this.laborUnitsContainer = this.modal.locator("ng-select#laborUnits");
    this.statusContainer = this.modal.locator("ng-select#estimateStatus");

    this.submitByDateInput = this.modal.locator("#submitDate input[type='text']");

    this.cancelButton = this.modal.getByRole('button', { name: 'Cancel', exact: true });
    this.createButton = this.modal.getByRole('button', { name: 'Create', exact: true });
    // In Edit mode the same button renders as "Save".
    this.saveButton = this.modal.getByRole('button', { name: 'Save', exact: true });
  }

  /**
   * The modal is opened by user interaction, not by direct navigation.
   * @throws {Error} Always.
   */
  async goto(): Promise<void> {
    throw new Error(
      "EstimateModalPage is not reachable via direct navigation. " +
        "Open it via AllEstimatesPage.openCreateModal() or .openEditModalFor(name) instead."
    );
  }

  /**
   * Wait for the modal to be fully rendered and ready for input.
   * The Name field becoming visible is a reliable readiness proxy.
   */
  async expectVisible(): Promise<void> {
    await this.nameInput.waitFor({ state: "visible" });
  }

  /**
   * Assert the popup title text (e.g. "Create Estimate" or "Edit Estimate").
   * dx-popup titles render in `.dx-popup-title .dx-toolbar-label`.
   */
  async expectTitle(title: string): Promise<void> {
    await this.modal
      .locator(".dx-popup-title .dx-toolbar-label")
      .filter({ hasText: title })
      .waitFor({ state: "visible" });
  }

  /** Select a value from an ng-select dropdown by its display label. */
  private async selectNgOption(container: Locator, label: string): Promise<void> {
    await container.locator(".ng-select-container").click();
    await this.page
      .locator(".ng-dropdown-panel .ng-option")
      .filter({ hasText: label })
      .click();
  }

  /** Read the currently selected label from an ng-select.
   * Returns an empty string when no option is selected (ng-select renders
   * .ng-placeholder instead of .ng-value-label in that case). */
  private async getNgValue(container: Locator): Promise<string> {
    const label = container.locator(".ng-value-label");
    // count() reflects the current DOM state without retrying — safe to use
    // as a guard before textContent(), which would otherwise time out waiting
    // for an element that will never appear when the dropdown has no selection.
    return (await label.count()) > 0 ? ((await label.textContent()) ?? "") : "";
  }

  /**
   * Fill every field in the Create / Edit Estimate form.
   *
   * `fields.measurementUnits` must be the full display label:
   *   "Imperial (feet, inches)"  ->  selects the UsScale radio button
   *   "Metric (centimeters, meters)"  ->  selects the MetricScale radio button
   */
  async fillForm(fields: IEstimateFormFields): Promise<void> {
    await this.nameInput.fill(fields.name);
    await this.estimateIdInput.fill(fields.estimateId);

    if (fields.industry) {
      await this.selectNgOption(this.industryContainer, fields.industry);
    }
    if (fields.laborUnits) {
      await this.selectNgOption(this.laborUnitsContainer, fields.laborUnits);
    }

    // Measurement Units are radio buttons -- check by accessible label.
    await this.modal.getByLabel(fields.measurementUnits, { exact: true }).check();

    if (fields.status) {
      await this.selectNgOption(this.statusContainer, fields.status);
    }

    // Fill the dx-date-box inner input and press Tab to commit.
    await this.submitByDateInput.fill(fields.submitByDate);
    await this.submitByDateInput.press("Tab");

    // Project: open the mep-select-project dropdown.
    await this.modal.locator("mep-select-project .ng-select-container").click();
    if (fields.projectName) {
      // Select an existing project by display name.
      await this.page
        .locator(".ng-dropdown-panel .ng-option")
        .filter({ hasText: fields.projectName })
        .click();
    } else {
      // Use the "Create New Project" footer button — the orchestrator will create
      // the Connect project together with the estimate. This is the only path
      // that works for projects that have not yet been MEP-configured.
      // The button is rendered inside the ng-dropdown-panel footer template.
      // Wait for the panel to appear before clicking.
      const createNewProjectBtn = this.page.locator("#btnCreateNewProjectOption");
      await createNewProjectBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await createNewProjectBtn.click();
    }
  }

  /**
   * Read back all field values as currently displayed in the modal.
   * Used by round-trip assertions to confirm every value was persisted.
   */
  async getFormValues(): Promise<IEstimateFormFields> {
    // Read the checked radio button id to map back to a display label.
    const checkedRadioId = await this.modal
      .locator('[formControlName="measurementUnits"]:checked')
      .getAttribute("id");

    const measurementUnitsLabel =
      checkedRadioId === "UsScale"
        ? "Imperial (feet, inches)"
        : checkedRadioId === "MetricScale"
          ? "Metric (centimeters, meters)"
          : "";

    // Project label is inside mep-select-project's ng-select.
    const projectLabel =
      (await this.modal.locator("mep-select-project .ng-value-label").textContent()) ?? "";

    return {
      name: await this.nameInput.inputValue(),
      estimateId: await this.estimateIdInput.inputValue(),
      industry: await this.getNgValue(this.industryContainer),
      laborUnits: await this.getNgValue(this.laborUnitsContainer),
      measurementUnits: measurementUnitsLabel,
      status: await this.getNgValue(this.statusContainer),
      submitByDate: await this.submitByDateInput.inputValue(),
      projectName: projectLabel.trim(),
    };
  }

  /** Submit the Create modal. */
  async clickCreate(): Promise<void> {
    await this.createButton.click();
  }

  /** Submit the Edit modal. */
  async clickSave(): Promise<void> {
    await this.saveButton.click();
  }

  /** Dismiss the modal without submitting. */
  async clickCancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
