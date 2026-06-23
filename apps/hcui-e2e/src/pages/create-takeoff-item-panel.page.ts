/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { DX_NUMBER_BOX_INPUT_SELECTOR } from "./devextreme-selectors";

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
 * Modelled as a DISCRIMINATED UNION on `measureType` so the type system
 * enforces the count/length contract at compile time:
 *   - Count variant (the default): omit `measureType` or set it to
 *     `"count"`; `count` is REQUIRED. `length` is forbidden.
 *   - Length variant: `measureType: "length"` is REQUIRED; `length` is
 *     REQUIRED. `count` is forbidden.
 *
 * Why a union and not two flat optional fields:
 *   Previously both `count` and `length` were declared as optional
 *   siblings with prose contracts ("required when measureType is X").
 *   The shape compiled cleanly for `fillForm({ description: "foo" })`
 *   and only failed at runtime with a "count is required" throw — i.e.
 *   the type system was not enforcing the requirement the prose
 *   documented. A discriminated union closes the gap: a caller that
 *   omits the variant-required field (or sets the forbidden sibling)
 *   fails to compile. The runtime throws in `fillForm` are retained
 *   as backstops against `as any` callers but are otherwise dead
 *   under normal TypeScript usage.
 *
 * Both the count-based scenario (`estimate-item-takeoff.spec.ts`,
 * HON-38253) and the length-based scenario
 * (`estimate-item-takeoff-length.spec.ts`, HON-38322) drive the panel
 * through `fillForm` with the same shared base fields: `description`
 * + pricing (`price`, `priceUnit`) + labor (`labor`, `laborUnit`).
 * Only the measure mode (and its matching quantity field) differs
 * between the two scenarios. All numeric inputs are stringified to
 * match the DevExtreme number-box `<input>` value contract (the
 * dx-number-box uses `valueChangeEvent="keyup"`, so the test types
 * real keystrokes — see `fillForm` below).
 */
interface ICreateAndTakeoffItemFieldsBase {
  readonly description: string;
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
 * Count-based variant of {@link ICreateAndTakeoffItemFields}. Selected
 * when `measureType` is omitted or explicitly set to `"count"`. The
 * `count` field must be a numeric string the dx-number-box can parse
 * (e.g. `"5"`, `"1.5"`). Non-numeric input (`"abc"`) never moves the
 * form control off `undefined`, so the panel's internal
 * `isFormInvalid()` stays `true` and the Commit button stays disabled
 * — the test failure surfaces as a timeout on the post-commit network
 * wait with no signal that the count was the cause. Caller must
 * validate before passing.
 */
interface ICreateAndTakeoffItemFieldsCount
  extends ICreateAndTakeoffItemFieldsBase {
  readonly measureType?: "count";
  readonly count: string;
  /** Forbidden in count variant — set `measureType: "length"` to use the length variant. */
  readonly length?: never;
}

/**
 * Length-based variant of {@link ICreateAndTakeoffItemFields}.
 * `measureType: "length"` is the discriminator; `length` is required
 * with the same numeric-string contract and silent-fail mode as
 * {@link ICreateAndTakeoffItemFieldsCount}'s `count`.
 */
interface ICreateAndTakeoffItemFieldsLength
  extends ICreateAndTakeoffItemFieldsBase {
  readonly measureType: "length";
  readonly length: string;
  /** Forbidden in length variant — omit `measureType` (or set it to `"count"`) to use the count variant. */
  readonly count?: never;
}

export type ICreateAndTakeoffItemFields =
  | ICreateAndTakeoffItemFieldsCount
  | ICreateAndTakeoffItemFieldsLength;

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

    // Outer `[data-test-input]` lives on the `<dx-number-box>` wrapper,
    // not the inner `<input>`; chain the shared
    // `DX_NUMBER_BOX_INPUT_SELECTOR` constant so typing actions hit the
    // real input. See the constant's JSDoc for the upgrade path
    // (TODO(HON-XXXXX) — add `[inputAttr]` binding to the template)
    // and the centralised DevExtreme-version stamp.
    this.countInput = this.panel
      .locator('[data-test-input="count"]')
      .locator(DX_NUMBER_BOX_INPUT_SELECTOR);
    this.lengthInput = this.panel
      .locator('[data-test-input="length"]')
      .locator(DX_NUMBER_BOX_INPUT_SELECTOR);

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
   *   3. Wait for the DX number-box input to appear inside the grid and
   *      type into it DIRECTLY via `pressSequentially`. The previous
   *      implementation used `page.keyboard.type` (keystrokes go to
   *      whatever is focused at the moment). That approach silently
   *      drops characters into the wrong element when Tab from the
   *      preceding cell shifts focus to an element outside the grid
   *      (e.g. back to the length quantity input) between the 3-second
   *      `waitFor` window and the type call. Using the scoped editor
   *      locator removes the dependency on ambient focus state.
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
    const displayCell = grid.locator(`[data-test-field="${dataField}"]`).first();
    // DX Grid cell-edit mode: when Tab commits the previous cell, the grid
    // moves the editor to the next cell and removes the display template
    // (which carries the `data-test-field` attribute) from the DOM. Skip
    // the click when the cell is already in edit mode — the editor is
    // already focused and ready to accept keyboard input.
    //
    // Use waitFor with a short timeout rather than the instant isVisible()
    // check: isVisible() returns false immediately if Angular's change
    // detection has not yet rendered the cell after scrollIntoViewIfNeeded,
    // which would incorrectly skip the click and leave keyboard input going
    // to whatever element currently has focus (often the description
    // textarea). waitFor retries until the cell appears or the timeout
    // elapses, so a cell that is merely late to render still gets clicked,
    // while a cell that is genuinely absent because DX already moved the
    // editor there causes the wait to expire and the click to be skipped.
    const displayCellVisible = await displayCell
      .waitFor({ state: "visible", timeout: 3_000 })
      .then(() => true)
      .catch(() => false);
    if (displayCellVisible) {
      await displayCell.click();
    }
    // After activating the editor (click above) or detecting it is already
    // active (display template removed by DX), locate the DX number-box
    // input that is now visible inside the grid and type into it directly.
    // `page.keyboard.type` is intentionally NOT used here: it sends
    // keystrokes to whichever element happens to have focus at the moment
    // of each keystroke. When the Tab from a preceding editCell moves
    // focus to an element outside this grid (e.g. the length quantity
    // number-box or the commit button), the 3-second waitFor above fires,
    // and by the time typing begins the focused element may no longer be
    // the DX editor — silently dropping characters into the wrong input
    // (causing observed values like laborQuantity=5 instead of 50 when
    // "50" splits across two elements). Targeting the editor input by its
    // scoped locator removes the dependency on ambient focus state entirely.
    const editorInput = grid.locator(DX_NUMBER_BOX_INPUT_SELECTOR).first();
    await editorInput.waitFor({ state: "visible", timeout: 5_000 });
    // Click the editor input directly so the browser gives it real DOM
    // focus before the Ctrl+A. Without this click, when the editor was
    // opened by a Tab from the previous cell (display cell skipped above),
    // Ctrl+A can be intercepted by the DX Grid keyboard handler and never
    // reaches the <input> — leaving a default value such as "1" unselected
    // so that subsequent pressSequentially appends rather than replaces
    // (e.g. laborQuantity "1" + "50" → "150"). Mirrors the explicit click
    // in fillDxNumberBox which has the same pre-Ctrl+A focus requirement.
    await editorInput.click();
    await editorInput.press("Control+a");
    await editorInput.pressSequentially(value);
    await editorInput.press("Tab");
  }

  /**
   * Fill every requested field on the panel.
   *
   * The `fields` parameter is a discriminated union (see
   * {@link ICreateAndTakeoffItemFields}); the count vs length variant
   * is selected by the `measureType` discriminator and the type
   * system enforces that the matching quantity field
   * (`count` or `length`) is provided. The runtime branch below
   * uses the same discriminator to drive the UI interaction order.
   *
   * Order of operations:
   *   1. Description (always required).
   *   2. Measure type — selected via the `ng-select#measureType`
   *      dropdown when (and only when) the length variant is in use.
   *      Must come before length-input fill so the correct quantity
   *      input is rendered. Count variant inherits the panel default
   *      and skips the dropdown click.
   *   3. Count or length — exactly one is set, narrowed by the
   *      discriminated union.
   *   4. Pricing grid — price first, then priceUnit (priceQuantity).
   *   5. Labor grid   — labor first, then laborUnit (laborQuantity).
   *
   * Any optional field omitted from `fields` is left at its backend
   * default. The count-based scenario (HON-38253) fills description +
   * count + price/labor; the length-based scenario (HON-38322) fills
   * description + length + price/labor.
   */
  async fillForm(fields: ICreateAndTakeoffItemFields): Promise<void> {
    // Switch the measure type BEFORE filling the description so that any
    // Angular form reconfiguration triggered by the type change does not
    // discard values already entered into the description input. The count
    // variant inherits the panel default and skips the dropdown interaction.
    if (fields.measureType === "length") {
      await this.selectMeasureType("length");
    }

    await this.descriptionInput.fill(fields.description);

    // Narrow on the discriminator (`fields.measureType`). Both branches
    // below are TypeScript-narrowed to the matching union variant, so
    // `fields.length` / `fields.count` are known to be `string` inside
    // the respective branches. The runtime `=== undefined` checks are
    // structurally dead under normal TypeScript callers (the
    // discriminated union forbids omitting the variant-required
    // field), but kept as belt-and-braces against `as any` callers
    // (one-shot probes, future JS-only call sites). Skip the
    // `selectMeasureType` call when the panel is already on its
    // default measure type (count) so we don't pay the dropdown-open
    // cost for a no-op selection.
    if (fields.measureType === "length") {
      if (fields.length === undefined) {
        throw new Error(
          "[CreateTakeoffItemPanelPage] fillForm: `length` is required when measureType is 'length' " +
            "(runtime backstop — the discriminated union normally enforces this at compile time)."
        );
      }
      await this.fillDxNumberBox(this.lengthInput, fields.length);
    } else {
      // Count variant: `measureType` is undefined or explicitly "count".
      // Either way the panel defaults to count, so no `selectMeasureType`
      // call is needed.
      if (fields.count === undefined) {
        throw new Error(
          "[CreateTakeoffItemPanelPage] fillForm: `count` is required when measureType is 'count' " +
            "or omitted (runtime backstop — the discriminated union normally enforces this at compile time)."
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
