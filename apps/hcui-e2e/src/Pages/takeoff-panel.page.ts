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
 * clicking the Takeoff toolbar button. The panel renders the existing line
 * item's description / catalog number / size as read-only context plus an
 * editable measure (count or length depending on the item's measure type),
 * an optional WBS select, and pricing / labor grids. This POM intentionally
 * exposes only the quantity input and the Commit button — the rest of the
 * panel is either read-only or out of scope for the takeoff flows we
 * exercise today.
 *
 * The panel reuses `#submitButton` from the Create panel (single id pool
 * for "primary action"); locators are scoped via the `quantity` field's
 * stable `data-test-field` attribute so the two panels never collide even
 * if the DOM has both attached at once during a brief animation overlap.
 *
 * Pre-populated quantity input:
 *   `mep-takeoff-measure` subscribes to `takeoffMeasureFacade.takeoffMeasure$`
 *   on init and writes the existing item's count / length into the form
 *   control. The {@link fillCount} helper therefore selects-all before
 *   typing so an existing value is overwritten rather than appended to.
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
    // TODO(HON-XXXXX): Replace `.dx-texteditor-input-container input`
    // with a stable `data-test-*` attribute on the inner `<input>` via
    // the DevExtreme `[inputAttr]` binding in
    // `libs/hcui/takeoff/core/feature/src/lib/components/`
    // `takeoff-measure/takeoff-measure.component.html`. Once the app
    // template binding lands the locator collapses to
    // `this.panel.locator('[data-test-field="quantity"] input[data-test-field]')`.
    // Same TODO is duplicated in `assembly-takeoff-panel.page.ts` and
    // `create-takeoff-item-panel.page.ts` so a single follow-up can
    // sweep all three POMs together.
    //
    // Why we cannot drop the inner `.locator(...)` today: the outer
    // `[data-test-field="quantity"]` attribute is on the
    // `<dx-number-box>` wrapper element, not the actual `<input>`.
    // Playwright's typing actions (`pressSequentially`, `press`)
    // target the real `<input>` — without the inner navigation the
    // locator resolves to a non-fillable wrapper and the test fails
    // with "Element is not an <input>".
    //
    // Until the follow-up lands the inner chain is the only stable
    // path. The outer anchor is under test-author control, but the
    // inner `.dx-texteditor-input-container` is DevExtreme-internal
    // CSS and will break silently on a DevExtreme major upgrade.
    //
    // Verified against DevExtreme 25.2.6 (see workspace package.json) —
    // re-check this selector chain after any DevExtreme major bump.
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
   *
   * `Control+a` after the focusing click selects whatever value
   * `mep-takeoff-measure` populated into the field from the line item's
   * existing measure (see class JSDoc) so the subsequent
   * `pressSequentially` REPLACES the value instead of appending to it.
   * A single click alone leaves the caret at the click position and
   * would produce e.g. "25" or "52" when typing "5" into a "2".
   */
  async fillCount(count: string): Promise<void> {
    await this.quantityInput.click();
    await this.quantityInput.press("Control+a");
    await this.quantityInput.pressSequentially(count);
    await this.quantityInput.press("Tab");
  }

  /**
   * Submit the takeoff.
   *
   * The panel content (read-only item context, editable measure, WBS
   * select, pricing / labor grids — see class JSDoc) is taller than
   * the viewport, so the Commit button sits below the fold inside the
   * panel's internal scroll container. Scroll it into view before
   * clicking — Playwright's actionability checks would otherwise time
   * out waiting for a button that is technically attached but
   * off-screen.
   */
  async clickCommit(): Promise<void> {
    await this.commitButton.scrollIntoViewIfNeeded();
    await this.commitButton.click();
  }
}
