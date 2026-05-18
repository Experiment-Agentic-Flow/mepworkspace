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
  /** The customItemTakeoffPanel container. */
  readonly panel: Locator;

  /** Quantity / count numeric input. */
  readonly quantityInput: Locator;

  /** Primary "Commit" action — submits the takeoff. */
  readonly commitButton: Locator;

  constructor(page: Page) {
    super(page);
    // The Takeoff button on the items grid opens the
    // `mep-custom-items-takeoff-panel` (id="customItemTakeoffPanel"),
    // distinct from the Create+Takeoff panel ("createCustomItemPanel").
    // Scope every locator to it so we never collide with the items
    // grid's own quantity column or another panel that might briefly
    // co-exist during animation overlap.
    this.panel = page.locator("#customItemTakeoffPanel");
    this.quantityInput = this.panel
      .locator('[data-test-field="quantity"]')
      .locator(".dx-texteditor-input-container input");
    this.commitButton = this.panel.locator("#submitButton");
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
   * Fill the count quantity.
   *
   * Uses `pressSequentially` (not `fill`) for the same reason as
   * `CreateTakeoffItemPanelPage.fillForm`: the dx-number-box only commits
   * its model on `keyup`, which `fill()` never dispatches. Real
   * keystrokes + a trailing `Tab` ensure the form control picks up the
   * value and `isFormInvalid()` flips to false before the caller clicks
   * Commit.
   */
  async fillCount(count: string): Promise<void> {
    await this.quantityInput.click();
    await this.quantityInput.pressSequentially(count);
    await this.quantityInput.press("Tab");
  }

  /**
   * Submit the takeoff.
   *
   * Same scroll-into-view treatment as `CreateTakeoffItemPanelPage` — the
   * panel content can extend below the fold depending on the measure
   * type, so we ensure the button is in the viewport before clicking.
   */
  async clickCommit(): Promise<void> {
    await this.commitButton.scrollIntoViewIfNeeded();
    await this.commitButton.click();
  }
}
