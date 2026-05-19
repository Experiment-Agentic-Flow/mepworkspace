/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * The two measure modes the "Create and Takeoff Estimate Item" side panel
 * supports. The `measureType` ng-select switches between them and the
 * corresponding quantity input (count or length) is the one that becomes
 * visible. Defaults to `count` when omitted, matching HON-38253's
 * minimal-fill behaviour.
 */
export type MeasureType = "count" | "length";

/**
 * Fields the "Create and Takeoff Estimate Item" side panel can fill.
 *
 * Both the count-based scenario (`EstimateItemTakeoff.spec.ts`,
 * HON-38253) and the length-based scenario
 * (`EstimateItemTakeoffLength.spec.ts`, HON-38322) drive the panel
 * through `fillForm` with the same shape: `description` + the chosen
 * measure value (`count` or `length`) + pricing (`price`, `priceUnit`)
 * + labor (`labor`, `laborUnit`). Only the measure mode differs
 * between the two scenarios. All numeric inputs are stringified to
 * match the DevExtreme number-box `<input>` value contract (the
 * dx-number-box uses `valueChangeEvent="keyup"`, so the test types
 * real keystrokes — see `fillForm` below).
 */
export interface ICreateAndTakeoffItemFields {
  readonly description: string;
  /** Defaults to `"count"` when omitted (matches HCUI's panel default). */
  readonly measureType?: MeasureType;
  /**
   * Required when `measureType === "count"` (or `measureType` is omitted,
   * since `"count"` is the default); ignored otherwise. Stringified to match
   * the DevExtreme number-box `<input>` value contract.
   *
   * Must be a numeric string the dx-number-box can parse (e.g. `"5"`,
   * `"1.5"`). Non-numeric input (`"abc"`) never moves the form control off
   * `undefined`, so the panel's internal `isFormInvalid()` stays `true`
   * and the Commit button stays disabled — the test failure surfaces as
   * a timeout on the post-commit network wait with no signal that the
   * count was the cause. Caller must validate before passing.
   */
  readonly count?: string;
  /**
   * Required when `measureType === "length"`; ignored otherwise. Same
   * numeric-string contract and silent-fail mode as `count`.
   */
  readonly length?: string;
  /** Optional. Filled into the takeoff-pricing grid's `price` cell. */
  readonly price?: string;
  /** Optional. Filled into the takeoff-pricing grid's `priceQuantity` cell (UI label: "Price Unit"). */
  readonly priceUnit?: string;
  /** Optional. Filled into the takeoff-labor grid's `labor` cell. */
  readonly labor?: string;
  /** Optional. Filled into the takeoff-labor grid's `laborQuantity` cell (UI label: "Labor Unit"). */
  readonly laborUnit?: string;
}

/**
 * Page Object Model for the "Create and Takeoff Estimate Item" side panel
 * (Angular component selector `mep-create-custom-item-panel`,
 * `data-test="createCustomItemPanel"`).
 *
 * Locator strategy (Phase 4 hierarchy):
 *   1. Static IDs first — every primary control on this panel has a stable
 *      id that the legacy Selenium suite already verifies against.
 *   2. `data-test-field` / `data-test-input` attributes for the DevExtreme
 *      inputs that share an id pool (the count/length inputs both use
 *      `data-test-field="quantity"` and are distinguished by
 *      `data-test-input`).
 *   3. Scoped grid cell locators for the takeoff-pricing and takeoff-labor
 *      DevExtreme grids — cells are addressed by their `data-test-field`
 *      attribute scoped to the parent grid id so we never collide with the
 *      audit-trail grid which uses the same column names.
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

  /**
   * `ng-select#measureType` — switches the quantity input between count and
   * length modes. Only rendered when the underlying item supports both modes
   * (`isMeasureTypeVisible` in `takeoff-measure.component.ts`). For Custom
   * Items created from this panel the selector is always visible.
   */
  readonly measureTypeSelect: Locator;

  /**
   * Count quantity input. Only visible when `measureType === "count"`.
   * Shares `data-test-field="quantity"` with the length input — the
   * `data-test-input="count"` attribute disambiguates the two.
   */
  readonly countInput: Locator;

  /**
   * Length quantity input. Only visible when `measureType === "length"`.
   * Shares `data-test-field="quantity"` with the count input — the
   * `data-test-input="length"` attribute disambiguates the two.
   */
  readonly lengthInput: Locator;

  /** Container for the price section — `#takeoffPricingGrid` (DevExtreme grid in cell-edit mode). */
  readonly pricingGrid: Locator;

  /** Container for the labor section — `#takeoffLaborGrid` (DevExtreme grid in cell-edit mode). */
  readonly laborGrid: Locator;

  /** Primary action — creates the line item with an initial takeoff. */
  readonly commitButton: Locator;

  constructor(page: Page) {
    super(page);
    // Scoped to the panel by its data-test attribute so the count input is
    // always the panel's count field, not a similarly-named control on the
    // takeoff page underneath.
    this.panel = page.locator('[data-test="createCustomItemPanel"]');
    this.descriptionInput = this.panel.locator("#itemDescriptionTextArea");

    // ng-select renders as `ng-select[id="measureType"]`. The clickable
    // surface is the `.ng-select-container` child; option labels live in
    // a portaled `.ng-dropdown-panel` outside this panel, so options are
    // located on `page` rather than scoped to `this.panel`.
    this.measureTypeSelect = this.panel.locator("ng-select#measureType");

    // Known fragility: `.dx-texteditor-input-container` is a
    // DevExtreme-internal CSS class and will break silently on a
    // DevExtreme major upgrade. The outer `[data-test-input]` anchor is
    // under test-author control; the long-term fix is to add a
    // `data-test-*` to the inner `<input>` via `[inputAttr]` in the
    // app-side `takeoff-measure.component.html`, then drop the
    // internal-class leg. Tracked as a follow-up rather than expanding
    // this e2e PR into the HCUI app templates.
    //
    // Verified against DevExtreme 25.2.6 (see workspace package.json) —
    // re-check this selector chain after any DevExtreme major bump.
    this.countInput = this.panel
      .locator('[data-test-input="count"]')
      .locator(".dx-texteditor-input-container input");
    this.lengthInput = this.panel
      .locator('[data-test-input="length"]')
      .locator(".dx-texteditor-input-container input");

    this.pricingGrid = this.panel.locator("#takeoffPricingGrid");
    this.laborGrid = this.panel.locator("#takeoffLaborGrid");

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
   * Select a value from the `measureType` ng-select dropdown.
   *
   * ng-select renders its option panel as a portaled child of `<body>`
   * (so options live outside `this.panel`). We click the container to open
   * the panel, then click the option whose label matches the translation
   * for `<measureType>Based` — the i18n key the template uses on each
   * `<ng-option>` (see `takeoff-measure.component.html`).
   */
  private async selectMeasureType(measureType: MeasureType): Promise<void> {
    await this.measureTypeSelect.locator(".ng-select-container").click();
    // Option labels are translated `<measureType>Based` strings — Count Based / Length Based
    // in en-US. Filtering by `i`-flagged regex makes the assertion locale-tolerant
    // while still pinpointing the correct option.
    const optionLabel = measureType === "count" ? /^count based$/i : /^length based$/i;
    await this.page
      .locator(".ng-dropdown-panel .ng-option")
      .filter({ hasText: optionLabel })
      .first()
      .click();
  }

  /**
   * Type a value into a DevExtreme number-box editor.
   *
   * Why `pressSequentially` (not `fill`)?
   *   The dx-number-box uses `valueChangeEvent="keyup"`, so it only updates
   *   its internal model on real `keyup` events. Playwright's `fill()` sets
   *   the native input value and dispatches `input` only — never `keyup` —
   *   so the form control's value stays empty and `isFormInvalid()` keeps
   *   the Commit button disabled. Using `pressSequentially` issues real
   *   keystrokes (one keyup per char), and the trailing `Tab` blurs the
   *   field so any debounced commit fires. Mirrors the legacy Selenium
   *   suite's `SendKeys(qty + Tab)` recipe.
   *
   * Why `Control+a` after the focusing click?
   *   The Create + Takeoff panel opens for a NEW line item so the count /
   *   length fields are empty in the current flow — the select-all is
   *   defensive not load-bearing here. Kept in sync with
   *   `TakeoffPanelPage.fillCount` (where the field IS pre-populated from
   *   the existing item) so both panels follow the same "select-all before
   *   typing" idiom; a future reuse of this helper for an edit-mode panel
   *   then does not silently append to a pre-existing value.
   */
  private async fillDxNumberBox(editor: Locator, value: string): Promise<void> {
    await editor.click();
    await editor.press("Control+a");
    await editor.pressSequentially(value);
    await editor.press("Tab");
  }

  /**
   * Edit a numeric cell in a DevExtreme grid configured with
   * `editing.mode = "cell"`. Used for the takeoff-pricing and takeoff-labor
   * grids in the create+takeoff panel.
   *
   * Cell-edit choreography:
   *   1. Scroll the **grid container** into view (not the cell). The
   *      pricing/labor grids subscribe to a NgRx facade and may re-render
   *      their cell templates several times during initial load —
   *      `scrollIntoViewIfNeeded` on a cell can race that re-render and
   *      fail with "Element is not attached to the DOM" while waiting
   *      for the cell to stabilise. The grid container itself never
   *      re-renders, so scrolling it is deterministic, and the cells
   *      fit inside the now-visible grid.
   *   2. Click the cell — Playwright's actionability check has built-in
   *      retry behaviour for stale-element races, so a transient
   *      re-render between resolution and click is handled internally.
   *      DevExtreme then replaces the cell template with a dx-number-box
   *      editor, focuses it, and selects any existing text so a fresh
   *      `type()` overwrites cleanly.
   *   3. Type the value via the focused page (we deliberately don't bind
   *      to a specific input locator here — the editor's input element is
   *      created on-the-fly during the click and a pre-bound locator would
   *      be stale).
   *   4. Press Tab — commits the cell edit and blurs the editor.
   *
   * Scoping: pass the parent grid locator (e.g. `this.pricingGrid`) so the
   * `[data-test-field]` query never collides with the audit-trail grid
   * which uses identical column names.
   */
  private async editCell(
    grid: Locator,
    dataField: string,
    value: string
  ): Promise<void> {
    await grid.scrollIntoViewIfNeeded();
    await grid.locator(`[data-test-field="${dataField}"]`).first().click();
    await this.page.keyboard.type(value, { delay: 20 });
    await this.page.keyboard.press("Tab");
  }

  /**
   * Fill every requested field on the panel.
   *
   * Order of operations:
   *   1. Description (always required).
   *   2. Measure type (if specified) — must come before count/length so the
   *      correct quantity input is rendered.
   *   3. Count or length — exactly one of these should be set, matching
   *      the `measureType` selection.
   *   4. Pricing grid — price first, then priceUnit (priceQuantity).
   *   5. Labor grid   — labor first, then laborUnit (laborQuantity).
   *
   * Any optional field that is omitted from `fields` is left at its
   * backend default. The count-based scenario (HON-38253) only fills
   * description + count; the length-based scenario (HON-38322) fills
   * everything except `count`.
   */
  async fillForm(fields: ICreateAndTakeoffItemFields): Promise<void> {
    await this.descriptionInput.fill(fields.description);

    // Resolve once and gate every downstream decision on the same value.
    // Previous shape split the two — `const measureType = fields.measureType
    // ?? "count"` then `if (fields.measureType) selectMeasureType(...)` —
    // which gave the misleading impression that mutating the `??` default
    // would change which branch ran. It did not: the gate read the RAW
    // `fields.measureType`, the branch read the RESOLVED one. Anyone
    // editing the default-side later would silently leave the gate
    // pointing at the old behaviour. The current form makes the resolved
    // value the single source of truth and skips the redundant
    // `selectMeasureType("count")` call when the panel is already on
    // its default measure type (count).
    const measureType: MeasureType = fields.measureType ?? "count";
    if (measureType !== "count") {
      await this.selectMeasureType(measureType);
    }

    if (measureType === "length") {
      if (fields.length === undefined) {
        throw new Error(
          "[CreateTakeoffItemPanelPage] fillForm: `length` is required when measureType is 'length'."
        );
      }
      await this.fillDxNumberBox(this.lengthInput, fields.length);
    } else {
      if (fields.count === undefined) {
        throw new Error(
          "[CreateTakeoffItemPanelPage] fillForm: `count` is required when measureType is 'count' (the default)."
        );
      }
      await this.fillDxNumberBox(this.countInput, fields.count);
    }

    // Pricing grid — `priceQuantity` is the dataField; the UI label is
    // "Price Unit". Scope to `this.pricingGrid` so the cell selector
    // never matches the audit-trail grid's own `price` column.
    if (fields.price !== undefined) {
      await this.editCell(this.pricingGrid, "price", fields.price);
    }
    if (fields.priceUnit !== undefined) {
      await this.editCell(this.pricingGrid, "priceQuantity", fields.priceUnit);
    }

    // Labor grid — `laborQuantity` is the dataField; the UI label is
    // "Labor Unit". Same scoping rationale as the pricing grid.
    if (fields.labor !== undefined) {
      await this.editCell(this.laborGrid, "labor", fields.labor);
    }
    if (fields.laborUnit !== undefined) {
      await this.editCell(this.laborGrid, "laborQuantity", fields.laborUnit);
    }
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
