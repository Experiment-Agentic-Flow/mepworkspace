/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the Cost Libraries listing page (/libraries).
 *
 * Provides locators and methods to interact with the Cost Libraries collection,
 * including verification that a specific library exists in the UI before
 * API deletion.
 */
export class CostLibrariesPage extends BasePage {
  /**
   * The section title "Cost Libraries" displayed at the top of the page.
   * Used as the readiness gate and to identify the correct page area.
   */
  readonly sectionTitle: Locator;

  /**
   * Button to create a new cost library.
   */
  readonly addCostLibraryButton: Locator;

  /**
   * Name text input in the Create Cost Library dialog.
   */
  readonly nameInput: Locator;

  /**
   * Confirm button in the Create Cost Library dialog.
   */
  readonly createLibraryButton: Locator;

  /**
   * The main content container for the libraries list. Scoped to the specific
   * page section to avoid strict mode violations when multiple #content exist.
   */
  readonly librariesContainer: Locator;

  constructor(page: Page) {
    super(page);
    this.sectionTitle = page.locator('#section-title');
    this.addCostLibraryButton = page.getByRole('button', { name: /add cost library/i });
    this.nameInput = page.getByRole('textbox', { name: /name/i });
    this.createLibraryButton = page.getByRole('button', { name: 'Create', exact: true });
    // Use the section title's container as the scoped content area
    this.librariesContainer = page.locator('div:has(#section-title)').locator('xpath=/following-sibling::div[1]');
  }

  /**
   * Navigate to the Cost Libraries page.
   */
  async goto(): Promise<void> {
    await this.page.goto('/libraries');
    await this.sectionTitle.waitFor({ state: 'visible', timeout: 15_000 });
  }

  /**
   * Verify that a specific Cost Library exists in the UI by searching for it
   * in the table/list. This is a safety check before API deletion to ensure
   * we're deleting the correct library and catching any orphaned ones.
   *
   * @param libraryName - The display name of the cost library to search for.
   * @returns true if the library is found in the UI, false otherwise.
   */
  async verifyCostLibraryExistsInUI(libraryName: string): Promise<boolean> {
    // Wait for the section title to be visible (page loaded)
    await this.sectionTitle.waitFor({ state: 'visible', timeout: 10_000 });

    // Search for a row/cell containing the library name
    // The library name appears in a table cell or list item on the page
    const libraryRow = this.page.locator('text=' + libraryName);

    try {
      // Check if the element is visible (times out after 3s if not found)
      await libraryRow.first().waitFor({ state: 'visible', timeout: 3_000 });
      return true;
    } catch {
      // Library not found in the UI
      return false;
    }
  }

  /**
   * Get the count of cost libraries currently displayed in the UI.
   * Useful for verifying cleanup operations or detecting orphaned libraries.
   *
   * @returns The number of library rows visible in the UI.
   */
  async getCostLibraryCount(): Promise<number> {
    await this.sectionTitle.waitFor({ state: 'visible', timeout: 10_000 });

    // Count rows in the libraries table (assumes standard table structure)
    // Adjust selector based on actual DOM structure
    const libraryRows = this.page.locator('tbody tr, [data-testid="library-item"]');

    return await libraryRows.count();
  }
}
