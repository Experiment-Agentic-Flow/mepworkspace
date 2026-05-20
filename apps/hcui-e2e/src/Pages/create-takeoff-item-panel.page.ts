/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Fields HON-38253 fills in the "Create and Takeoff Estimate Item" side
 * panel. Only the description and count are part of the ticket's required
 * inputs; all other panel fields (catalog number, sizes, item type,
 * manufacturer, price, labor) are intentionally left to their backend
 * defaults. Adding a new optional field here is the only place a follow-up
 * ticket needs to extend.
 */
export interface ICreateAndTakeoffItemFields {
  readonly description: string;
  /**
   * Stringified to match the DevExtreme number-box `<input>` value contract.
   *
   * Must be a numeric string the dx-number-box can parse (e.g. `"5"`,
   * `"1.5"`). Non-numeric input (`"abc"`) never moves the form control off
   * `undefined`, so the panel's internal `isFormInvalid()` stays `true`
   * and the Commit button stays disabled — the test failure surfaces as
   * a timeout on the post-commit network wait with no signal that the
   * count was the cause. Caller must validate before passing.
   */
  readonly count: string;
}

/**
 * Page Object Model for the "Create and Takeoff Estimate Item" side panel
 * (Angular component selector `mep-create-custom-item-panel`,
 * `data-test="createCustomItemPanel"`).
 *
 * Locator strategy (Phase 4 hierarchy):
 *   1. Static IDs first — every primary control on this panel has a stable
 *      id that the legacy Selenium suite already verifies against.
 *   2. `data-test-field` attributes for the DevExtreme inputs that have no
 *      stable id (the count textbox is the only one HON-38253 reads).
 *
 * The panel's "Commit" button is `#submitButton`, the same id used by the
 * Takeoff side panel. Tests must always interact with the panel via this
 * POM, never reach across the page, so the duplicated id never collides.
 */
export class CreateTakeoffItemPanelPage extends BasePage {
  /** Side panel container. Stable `data-test` identifier. */
  readonly panel: Locator;

  /** Required item description field — first focusable control on open. */
  readonly descriptionInput: Locator;

  /** Count / quantity numeric input. Mirrors the legacy Selenium selector. */
  readonly countInput: Locator;

  /** Primary action — creates the line item with an initial takeoff. */
  readonly commitButton: Locator;

  constructor(page: Page) {
    super(page);
    // Scoped to the panel by its data-test attribute so the count input is
    // always the panel's count field, not a similarly-named control on the
    // takeoff page underneath.
    this.panel = page.locator('[data-test="createCustomItemPanel"]');
    this.descriptionInput = this.panel.locator("#itemDescriptionTextArea");
    // Known fragility: `.dx-texteditor-input-container` is a
    // DevExtreme-internal CSS class and will break silently on a
    // DevExtreme major upgrade. The outer `[data-test-field="quantity"]`
    // anchor is under test-author control; the long-term fix is to add
    // a `data-test-*` to the inner `<input>` via `[inputAttr]` in the
    // app-side `takeoff-measure.component.html`, then drop the
    // internal-class leg. Tracked as a follow-up rather than expanding
    // this e2e PR into the HCUI app templates.
    //
    // Verified against DevExtreme 25.2.6 (see workspace package.json) —
    // re-check this selector chain after any DevExtreme major bump.
    this.countInput = this.panel
      .locator('[data-test-field="quantity"]')
      .locator(".dx-texteditor-input-container input");
    this.commitButton = this.panel.locator("#submitButton");
  }

  /**
   * `goto()` is intentionally unsupported — the panel is opened via the
   * Estimate Items tab's Create Item button.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "CreateTakeoffItemPanelPage is not reachable via direct navigation. " +
        "Open via EstimateItemsTabPage.clickCreateItem()."
    );
  }

  /**
   * Wait for the panel to finish animating in. The description input is the
   * first focusable control and a reliable readiness probe.
   */
  async expectVisible(): Promise<void> {
    await this.descriptionInput.waitFor({ state: "visible" });
  }

  /**
   * Fill the panel's description and count inputs.
   *
   * Why `pressSequentially` (not `fill`) for count?
   *   The DevExtreme number-box uses `valueChangeEvent="keyup"`, so it
   *   only updates its internal model on real `keyup` events. Playwright's
   *   `fill()` sets the native input value and dispatches `input` only —
   *   never `keyup` — so the form control's value stays empty and
   *   `isFormInvalid()` keeps the Commit button disabled. Using
   *   `pressSequentially` issues real keystrokes (one keyup per char), and
   *   the trailing `Tab` blurs the field so any debounced commit fires.
   *   This mirrors what the legacy Selenium suite does (`SendKeys(qty + Tab)`).
   *
   * Why `Control+a` after the focusing click?
   *   The Create + Takeoff panel opens for a NEW line item so the count
   *   field is empty in the current flow — the select-all is defensive
   *   not load-bearing here. Kept in sync with `TakeoffPanelPage.fillCount`
   *   (where the field IS pre-populated from the existing item) so both
   *   panels follow the same "select-all before typing" idiom and a
   *   future reuse of this helper for an edit-mode panel does not
   *   silently append to a pre-existing value.
   */
  async fillForm(fields: ICreateAndTakeoffItemFields): Promise<void> {
    await this.descriptionInput.fill(fields.description);
    await this.countInput.click();
    await this.countInput.press("Control+a");
    await this.countInput.pressSequentially(fields.count);
    await this.countInput.press("Tab");
  }

  /**
   * Submit the panel.
   *
   * The Create + Takeoff panel's content (description, catalog number,
   * measure, sizes, item type, manufacturer, WBS select, pricing/labor)
   * is taller than the viewport, so the Commit button sits below the
   * fold inside an internal scroll container. Scroll it into view before
   * clicking — Playwright's actionability checks would otherwise time out
   * waiting for a button that is technically attached but off-screen.
   */
  async clickCommit(): Promise<void> {
    await this.commitButton.scrollIntoViewIfNeeded();
    await this.commitButton.click();
  }
}
