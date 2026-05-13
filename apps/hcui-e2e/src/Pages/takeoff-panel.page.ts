/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Page Object Model for the **Takeoff** side panel (the simpler retakeoff
 * panel — distinct from `CreateTakeoffItemPanelPage` which both creates and
 * does an initial takeoff).
 *
 * Reached by selecting an existing line item on the Estimate Item tab and
 * clicking the Takeoff toolbar button. Carries only a quantity input and a
 * Commit button — the line item itself already exists, so no description
 * field.
 *
 * The panel reuses `#submitButton` from the Create panel (single id pool
 * for "primary action"); locators are scoped via the `quantity` field's
 * stable `data-test-field` attribute so the two panels never collide even
 * if the DOM has both attached at once during a brief animation overlap.
 */
export class TakeoffPanelPage extends BasePage {
  /** Quantity / count numeric input. */
  readonly quantityInput: Locator;

  /** Primary "Commit" action — submits the takeoff. */
  readonly commitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.quantityInput = page
      .locator('[data-test-field="quantity"]')
      .locator(".dx-texteditor-input-container input")
      // Use `.last()` so when the panel briefly co-exists with the items
      // grid (which renders its own quantity column), we always bind to the
      // most-recently-rendered input — the takeoff panel.
      .last();
    this.commitButton = page.locator("#submitButton");
  }

  /**
   * `goto()` is intentionally unsupported — the panel is opened via the
   * Estimate Items tab's Takeoff button.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "TakeoffPanelPage is not reachable via direct navigation. " +
        "Open via EstimateItemsTabPage.clickTakeoff() (after selectRow)."
    );
  }

  /**
   * Wait for the panel to be ready for interaction. The quantity input is
   * the only focusable control and a reliable readiness probe.
   */
  async expectVisible(): Promise<void> {
    await this.quantityInput.waitFor({ state: "visible" });
  }

  /**
   * Fill the count quantity. Uses the same `fill()` + `Tab` pattern as the
   * Create panel so the DevExtreme number box commits the value before the
   * caller clicks Commit.
   */
  async fillCount(count: string): Promise<void> {
    await this.quantityInput.click();
    await this.quantityInput.fill(count);
    await this.quantityInput.press("Tab");
  }

  /** Submit the takeoff. */
  async clickCommit(): Promise<void> {
    await this.commitButton.click();
  }
}
