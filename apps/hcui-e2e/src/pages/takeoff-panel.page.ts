/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { DX_NUMBER_BOX_INPUT_SELECTOR } from './devextreme-selectors';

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
    this.panel = page.locator('#customItemTakeoffPanel');
    // Outer `[data-test-field="quantity"]` lives on the `<dx-number-box>`
    // wrapper, not the inner `<input>`; chain the shared
    // `DX_NUMBER_BOX_INPUT_SELECTOR` constant so typing actions hit the
    // real input. See the constant's JSDoc for the upgrade path
    // (TODO(HON-XXXXX) — add `[inputAttr]` binding to the template)
    // and the centralised DevExtreme-version stamp.
    this.quantityInput = this.panel.locator('[data-test-field="quantity"]').locator(DX_NUMBER_BOX_INPUT_SELECTOR);
    this.commitButton = this.panel.locator('#submitButton');
  }

  /**
   * `goto()` is intentionally unsupported — the panel is opened via the
   * Estimate Items tab's Takeoff button.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      'TakeoffPanelPage is not reachable via direct navigation. ' +
        'Open via EstimateItemsTabPage.clickTakeoff() (after selectRow).'
    );
  }

  /**
   * Wait for the panel to be ready for interaction.
   *
   * `mep-takeoff-panel` uses `display: contents` on its host element, which
   * makes Playwright report `#customItemTakeoffPanel` as "hidden" even when
   * the panel's sliding content is fully open. Wait on the commit button
   * (which IS inside a normal `<button>` element) as the readiness probe.
   */
  async expectVisible(): Promise<void> {
    await this.commitButton.waitFor({ state: 'visible' });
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
    await this.quantityInput.press('Control+a');
    await this.quantityInput.pressSequentially(count);
    // No Tab/Enter — pressing either closes the panel in the graphical view
    // (the keyup event commits the DX number-box model; the Commit button
    // click below then triggers blur and fires the submit action).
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
