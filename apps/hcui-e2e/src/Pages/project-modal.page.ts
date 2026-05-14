/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import type { IProjectFormFields } from "../Core/Configuration/types";

/**
 * Page Object Model for the Create / Edit Project modal dialog.
 *
 * The Create and Edit modals share the same form layout (Name, Description,
 * Start Date, End Date, Invite Others). They differ only in:
 *   - Modal heading: "Create Project" vs. "Edit Project"
 *   - Primary action button: "Create" vs. "Save"
 *
 * One POM serves both by exposing both buttons; tests pick the right one.
 *
 * Locator priority follows the Phase 4 hierarchy:
 *   1. getByRole / getByPlaceholder (semantic, accessibility-first)
 *   2. Positional indexing only when accessible names collide (date pickers
 *      share the placeholder "mm/dd/yyyy", so we scope by occurrence within
 *      the modal in the fixed Start, End layout order).
 *
 * Why not getByLabel?
 *   The HCUI Create / Edit Project form renders field labels as plain text
 *   nodes next to the inputs, with no `<label for=>` or `aria-labelledby`
 *   linking them. The labels are therefore not part of the accessibility
 *   name for the textboxes, so getByLabel never resolves. Confirmed via the
 *   Playwright failure ARIA snapshot. Inputs are reachable by their
 *   placeholder text instead.
 */
export class ProjectModalPage extends BasePage {
  readonly modal: Locator;

  readonly nameInput: Locator;
  readonly descriptionInput: Locator;
  readonly startDateInput: Locator;
  readonly endDateInput: Locator;
  readonly inviteOthersInput: Locator;

  readonly createButton: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly closeIcon: Locator;

  constructor(page: Page) {
    super(page);

    // Scope every interaction to the visible modal dialog so we never match
    // controls that may be rendered on the underlying page. The dialog's
    // accessible name carries the heading text ("Create Project" or
    // "Edit Project") — assert against `modal`'s accessible name in tests
    // rather than carrying a separate heading locator.
    this.modal = page.getByRole("dialog");

    this.nameInput = this.modal.getByPlaceholder("Enter name");
    this.descriptionInput = this.modal.getByPlaceholder("Enter description");

    // Both date pickers are <combobox> elements whose only accessible name
    // is the placeholder "mm/dd/yyyy", so they cannot be distinguished by
    // role+name. The form always renders Start above End, so positional
    // indexing within the date-combobox group is stable.
    const dateComboboxes = this.modal.getByRole("combobox", {
      name: "mm/dd/yyyy",
    });
    this.startDateInput = dateComboboxes.first();
    this.endDateInput = dateComboboxes.nth(1);

    this.inviteOthersInput = this.modal.getByPlaceholder(
      "Add people by email address"
    );

    this.createButton = this.modal.getByRole("button", { name: "Create", exact: true });
    this.saveButton = this.modal.getByRole("button", { name: "Save", exact: true });
    this.cancelButton = this.modal.getByRole("button", { name: "Cancel", exact: true });
    this.closeIcon = this.modal.getByRole("button", { name: "Close" });
  }

  /**
   * The modal is opened by user interaction (clicking Create Project or Edit on
   * the parent page), not by direct navigation. Reaching it via goto() would
   * bypass the parent grid state the tests need to validate.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "ProjectModalPage is not reachable via direct navigation. " +
        "Open it via ProjectsPage.openCreateModal() or .openEditModalFor(name) instead."
    );
  }

  /**
   * Wait for the modal to be fully rendered and ready for input.
   * The Name field is the first focusable control and a reliable readiness
   * proxy — once it is visible, the dialog has finished animating in.
   */
  async expectVisible(): Promise<void> {
    await this.nameInput.waitFor({ state: "visible" });
  }

  /**
   * Fill every Phase-1 field in one call. The "Invite Others" field is
   * intentionally not part of this method; the first automation skips it
   * because inviting requires a real, inviteable account that we cannot
   * provision per run.
   */
  async fillForm(fields: IProjectFormFields): Promise<void> {
    await this.nameInput.fill(fields.name);
    await this.descriptionInput.fill(fields.description);
    await this.startDateInput.fill(fields.startDate);
    await this.endDateInput.fill(fields.endDate);
  }

  /**
   * Returns the four primary field values currently shown in the modal.
   * Used by tests that re-open the modal (Edit) to assert that creation
   * values round-tripped correctly.
   */
  async getFormValues(): Promise<IProjectFormFields> {
    return {
      name: await this.nameInput.inputValue(),
      description: await this.descriptionInput.inputValue(),
      startDate: await this.startDateInput.inputValue(),
      endDate: await this.endDateInput.inputValue(),
    };
  }

  /** Submit the Create modal. Use {@link clickSave} for the Edit modal. */
  async clickCreate(): Promise<void> {
    await this.createButton.click();
  }

  /** Submit the Edit modal. Use {@link clickCreate} for the Create modal. */
  async clickSave(): Promise<void> {
    await this.saveButton.click();
  }

  /** Dismiss the modal without submitting. */
  async clickCancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
