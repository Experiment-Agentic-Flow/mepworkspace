/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { DX_NUMBER_BOX_INPUT_SELECTOR } from "./devextreme-selectors";

/**
 * Page Object Model for the **Library Takeoff** side panel
 * (`<mep-library-takeoff-panel>`, id `libraryTakeoffPanel`,
 * `data-test="libraryTakeoffPanel"`).
 *
 * Reached by selecting a catalog item in the Items tab search results
 * (Trade Service / BuildingData / Item Library) and clicking the
 * "Takeoff" button — see {@link ./library-tab.page.LibraryTabPage.clickTakeoff}.
 * Distinct from `TakeoffPanelPage` (`#customItemTakeoffPanel`),
 * `CreateTakeoffItemPanelPage` (`[data-test="createCustomItemPanel"]`),
 * and `AssemblyTakeoffPanelPage` (`#assemblyTakeoffPanel`, landed on
 * develop via HON-38340):
 *
 *   - This panel commits a Catalog component line item via
 *     `POST /estimatelineitem/v1/{estimateId}/components/create` (same
 *     endpoint the custom-item Create + Takeoff panel uses — the
 *     orchestrator's no-annotation path routes both flows through
 *     `EstimateTakeoffAction.createLineItem` →
 *     `EstimateLineItemService.createComponentLineItem`).
 *   - The Assembly panel commits a parent + N child lines via
 *     `POST /estimatelineitem/v2/assemblylineitem` instead.
 *
 * Why ONLY ONE of length / count is exposed at a time
 *   `<mep-library-takeoff-panel>` mounts `<mep-takeoff-measure>` with
 *   `isMeasureTypeVisible="true"`. In that mode the
 *   `@if (!isMeasureTypeVisible || measureForm.controls.measureType.value
 *   === 'length' | 'count')` guards short-circuit on the measure type:
 *   exactly ONE input mounts at a time, depending on the current
 *   measureType selection. Verified against
 *   `libs/hcui/takeoff/core/feature/src/lib/components/takeoff-measure/`
 *   `takeoff-measure.component.html` lines 24 / 54.
 *
 *   The measure-type dropdown itself (`<ng-select id="measureType"
 *   data-test-select="measureType">`) is rendered above the inputs and
 *   exposes the two options as `t('countBased')` / `t('lengthBased')`.
 *   For Trade Service items that originate as count-based catalog
 *   entries (e.g. fittings, devices, fixtures — `TP7102` falls in
 *   this category), the dropdown defaults to "Count Based" and only
 *   the count input mounts initially.
 *
 *   Caveat for length-based catalog items
 *   If a future test ever targets a length-based Trade Service item
 *   (e.g. conduit, wire), the dropdown defaults to "Length Based" and
 *   only the length input mounts initially. The
 *   {@link ensureCountBasedMeasure} helper below documents the
 *   open + select pattern in the rare path where the test must force
 *   the count branch.
 *
 * Size field (`<mep-item-size>`)
 *   Not currently exposed in this POM. Catalog items with multiple
 *   available sizes mount a Size dropdown above the measure controls;
 *   `TP7102` is a single-size SKU so the dropdown reduces to a
 *   read-only value and HON-38344 does not interact with it. If a
 *   future test targets a multi-size SKU, add a `sizeDropdown` locator
 *   here following the same `ng-select` empirical-ARIA pattern used
 *   for the measure-type dropdown below.
 *
 * Pricing / Labor inputs
 *   `<mep-takeoff-pricing-and-labor>` mounts at the bottom of the
 *   panel. Not exposed in this POM because HON-38344 commits using
 *   the catalog-supplied price/labor — explicit pricing input is the
 *   custom-item Create + Takeoff scenario covered by
 *   `CreateTakeoffItemPanelPage`. If a future ticket needs to override
 *   pricing here, add `priceInput` / `priceUnitInput` / `laborInput` /
 *   `laborUnitInput` locators with the same DevExtreme-internal
 *   selector chain as `TakeoffPanelPage`.
 */
export class LibraryTakeoffPanelPage extends BasePage {
  /** Panel container — also exposes `data-test="libraryTakeoffPanel"`. */
  readonly panel: Locator;

  /**
   * Measure-type dropdown (`<ng-select id="measureType">`). Visible on
   * this surface because `mep-library-takeoff-panel` mounts
   * `<mep-takeoff-measure>` with `isMeasureTypeVisible="true"`.
   *
   * Locator anchors on the `id` (set by the Angular template at
   * `libs/hcui/takeoff/core/feature/src/lib/components/takeoff-measure/`
   * `takeoff-measure.component.html` line 7). The `data-test-select`
   * attribute on the same element would also resolve uniquely but the
   * id is shorter and equally stable.
   */
  readonly measureTypeDropdown: Locator;

  /**
   * Length input — mounted ONLY when `measureType === 'length'`. For
   * count-based Trade Service items (HON-38344's TP7102) this locator
   * resolves to zero elements and any `pressSequentially` / `waitFor`
   * call against it will fail. Use {@link countInput} for HON-38344.
   *
   * Identified by `[data-test-input="length"]` (shared with the count
   * input via `[data-test-field="quantity"]`, distinguished by the
   * input-purpose attribute).
   */
  readonly lengthInput: Locator;

  /**
   * Count input — mounted when `measureType === 'count'` (the default
   * for count-based catalog items like TP7102). Identified by
   * `[data-test-input="count"]` for the same disambiguation reason as
   * {@link lengthInput}.
   */
  readonly countInput: Locator;

  /** Primary "Commit" action — submits the library takeoff. */
  readonly commitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.panel = page.locator("#libraryTakeoffPanel");

    this.measureTypeDropdown = this.panel.locator("ng-select#measureType");

    // The inner `<input>` element of a DevExtreme `<dx-number-box>` is
    // not directly addressable via a stable `data-test-*` attribute
    // today; the outer `[data-test-input]` lives on the wrapper, not
    // the input. Chain the shared `DX_NUMBER_BOX_INPUT_SELECTOR`
    // constant onto the wrapper so Playwright's typing actions hit the
    // real input. See the constant's JSDoc for the upgrade path
    // (TODO(HON-XXXXX) — add `[inputAttr]` binding to the template)
    // and the centralised DevExtreme-version stamp.
    this.lengthInput = this.panel
      .locator('[data-test-input="length"]')
      .locator(DX_NUMBER_BOX_INPUT_SELECTOR);
    this.countInput = this.panel
      .locator('[data-test-input="count"]')
      .locator(DX_NUMBER_BOX_INPUT_SELECTOR);

    // The Commit button is `#submitButton` inside the panel. The same
    // id appears on every takeoff side panel in the app — scoping to
    // `this.panel` keeps the locator unambiguous.
    this.commitButton = this.panel.locator("#submitButton");
  }

  /**
   * `goto()` is intentionally unsupported — the panel is opened via the
   * Items tab's Takeoff button.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "LibraryTakeoffPanelPage is not reachable via direct navigation. " +
        "Open via LibraryTabPage.clickTakeoff() (after selectFirstResult)."
    );
  }

  /**
   * Wait for the panel to be ready for interaction.
   *
   * Readiness probe: the measure-type dropdown.
   *   `<ng-select id="measureType">` is mounted unconditionally on this
   *   surface because `mep-library-takeoff-panel` always sets
   *   `isMeasureTypeVisible="true"` — observing it gives a stable
   *   single-probe gate that is independent of which specific input
   *   (length vs count) the current item's measure type selects. The
   *   panel form's `takeoffPanelForm` reaches `[disabled]="false"`
   *   on the Commit button at the same time as the dropdown becomes
   *   visible (both gated by the catalog-detail load), so waiting on
   *   the dropdown alone is sufficient for the test to start
   *   interacting.
   *
   *   This is DIFFERENT from the Assembly panel's probe (which waits
   *   on the length input) because assemblies set
   *   `isMeasureTypeVisible="false"` and mount both inputs together —
   *   on the Library panel only one of length/count mounts at a time,
   *   so neither input is a generic readiness signal.
   */
  async expectVisible(): Promise<void> {
    await this.measureTypeDropdown.waitFor({ state: "visible" });
  }

  /**
   * Verify the measure-type dropdown is on "Count Based", and switch to
   * it explicitly if it is not. Idempotent — no-ops on the happy path,
   * recovers cleanly on the rare path where the catalog item or a
   * prior session set the dropdown to a different value.
   *
   * Why we verify rather than assume the default
   *   The default measure type comes from the catalog item's metadata
   *   (`coreTakeoff.measureType`) which the library-takeoff state
   *   service initialises on `contentSelected`. For count-based
   *   catalog items (TP7102 falls here) the default is "Count Based".
   *   The verify-then-switch pattern protects against:
   *     (a) the catalog data shifting underneath the test (e.g. TP7102
   *         re-categorised to length-based in a backend migration),
   *     (b) a future spec on the same worker that altered the form
   *         state and is being re-driven via fixture reuse, or
   *     (c) the ng-select retaining a last-selected value via
   *         `[searchable]="false"` (rare on this surface but free to
   *         guard against).
   *
   * Locator strategy mirrors `LibraryTabPage.ensureProvider`: read the
   * active value text first, switch only on mismatch, and use
   * `getByRole('listbox')` for the option lookup (ng-select 20.x has
   * no `role="option"` per the AssembliesTabPage empirical-bundle
   * note — see that POM's JSDoc for the verification record).
   *
   * Translation key for the option label:
   * `coreTakeoffFeature.takeoffMeasure.countBased` (en-US "Count Based",
   * en-GB "Count Based"; see
   * `libs/hcui/takeoff/core/feature/src/lib/components/takeoff-measure/`
   * `takeoff-measure.component.html` line 17 — the template applies
   * the `Based` suffix at render time to a value-key of `count` / `length`).
   */
  async ensureCountBasedMeasure(): Promise<void> {
    const countBasedLabel = "Count Based";

    const activeValueText = this.measureTypeDropdown.locator(
      ".ng-value-container .ng-value"
    );
    const activeValueCount = await activeValueText.count();
    const currentText =
      activeValueCount > 0
        ? (await activeValueText.first().innerText()).trim()
        : "";

    if (currentText === countBasedLabel) {
      return;
    }

    // Open the dropdown and pick the Count Based option. Same
    // selector strategy as the provider dropdown — see
    // `LibraryTabPage.ensureProvider` for the empirical
    // verification record on the `getByRole("listbox")` choice.
    await this.measureTypeDropdown.locator(".ng-select-container").click();
    const option = this.page
      .getByRole("listbox")
      .getByText(countBasedLabel, { exact: true });
    await expect(option, {
      message:
        '"Count Based" option not found in measure-type dropdown. ' +
        "The catalog item's measure type may not include a count " +
        "branch, or the measure-type dropdown is being rendered " +
        "from a different translation pack. Check " +
        "`libs/hcui/takeoff/core/feature/src/lib/components/" +
        "takeoff-measure/takeoff-measure.component.html` (the " +
        "`measureTypes` input) and the active locale's transloco " +
        "file for the `coreTakeoffFeature.takeoffMeasure.countBased` " +
        "key.",
    }).toBeVisible({ timeout: 10_000 });
    await option.click();
  }

  /**
   * Verify the measure-type dropdown is on "Length Based", and switch to
   * it explicitly if it is not. Idempotent — no-ops on the happy path,
   * recovers cleanly on the rare path where the catalog item or a
   * prior session set the dropdown to a different value.
   *
   * Why we verify rather than assume the default
   *   The default measure type comes from the catalog item's metadata
   *   (`coreTakeoff.measureType`) which the library-takeoff state
   *   service initialises on `contentSelected`. For length-based
   *   catalog items (e.g. wire, conduit — THHN-2-RED-STR-AL-1000R
   *   falls in this category), the dropdown defaults to "Length Based".
   *   The verify-then-switch pattern protects against:
   *     (a) the catalog data shifting underneath the test (e.g. the
   *         item re-categorised to count-based in a backend migration),
   *     (b) a future spec on the same worker that altered the form
   *         state and is being re-driven via fixture reuse, or
   *     (c) the ng-select retaining a last-selected value via
   *         `[searchable]="false"` (rare on this surface but free to
   *         guard against).
   *
   * Locator strategy mirrors `ensureCountBasedMeasure` (and
   * `LibraryTabPage.ensureProvider`): read the active value text
   * first, switch only on mismatch, and use `getByRole('listbox')`
   * for the option lookup (ng-select 20.x has no `role="option"`
   * per the AssembliesTabPage empirical-bundle note — see that
   * POM's JSDoc for the verification record).
   *
   * Translation key for the option label:
   * `coreTakeoffFeature.takeoffMeasure.lengthBased` (en-US "Length Based",
   * en-GB "Length Based"; see
   * `libs/hcui/takeoff/core/feature/src/lib/components/takeoff-measure/`
   * `takeoff-measure.component.html` line 17 — the template applies
   * the `Based` suffix at render time to a value-key of `count` / `length`).
   */
  async ensureLengthBasedMeasure(): Promise<void> {
    const lengthBasedLabel = "Length Based";

    const activeValueText = this.measureTypeDropdown.locator(
      ".ng-value-container .ng-value"
    );
    const activeValueCount = await activeValueText.count();
    const currentText =
      activeValueCount > 0
        ? (await activeValueText.first().innerText()).trim()
        : "";

    if (currentText === lengthBasedLabel) {
      return;
    }

    // Open the dropdown and pick the Length Based option. Same
    // selector strategy as the provider dropdown — see
    // `LibraryTabPage.ensureProvider` for the empirical
    // verification record on the `getByRole("listbox")` choice.
    await this.measureTypeDropdown.locator(".ng-select-container").click();
    const option = this.page
      .getByRole("listbox")
      .getByText(lengthBasedLabel, { exact: true });
    await expect(option, {
      message:
        '"Length Based" option not found in measure-type dropdown. ' +
        "The catalog item's measure type may not include a length " +
        "branch, or the measure-type dropdown is being rendered " +
        "from a different translation pack. Check " +
        "`libs/hcui/takeoff/core/feature/src/lib/components/" +
        "takeoff-measure/takeoff-measure.component.html` (the " +
        "`measureTypes` input) and the active locale's transloco " +
        "file for the `coreTakeoffFeature.takeoffMeasure.lengthBased` " +
        "key.",
    }).toBeVisible({ timeout: 10_000 });
    await option.click();
  }

  /**
   * Fill a DevExtreme number-box editor input.
   *
   * Identical idiom to `CreateTakeoffItemPanelPage.fillDxNumberBox` /
   * `TakeoffPanelPage.fillCount` / `AssemblyTakeoffPanelPage.fillDxNumberBox`
   * (the last landed on develop via HON-38340): the `dx-number-box`
   * only commits its model on `keyup`, which `fill()` never
   * dispatches. `pressSequentially` issues real keystrokes (one keyup
   * per char) and the trailing `Tab` blurs the field so any debounced
   * commit fires. The `Control+a` after the focusing click selects any
   * pre-populated value so we replace it rather than append.
   *
   * Pre-populated note for catalog items
   *   `<mep-takeoff-measure>` initialises its count form control from
   *   `coreTakeoff.count`. For a fresh catalog item load this arrives
   *   as `null`, so the input renders empty — the `Control+a` is
   *   defensive (mirrors the other takeoff POMs where the field IS
   *   pre-populated) and costs effectively nothing.
   */
  private async fillDxNumberBox(
    editor: Locator,
    value: string
  ): Promise<void> {
    await editor.click();
    await editor.press("Control+a");
    await editor.pressSequentially(value);
    await editor.press("Tab");
  }

  /**
   * Type a numeric count value into the count input. Caller must have
   * ensured the measure type is "Count Based" (via
   * {@link ensureCountBasedMeasure}) so the count input is actually
   * mounted — calling this when measureType is "Length Based" times
   * out because `[data-test-input="count"]` resolves to zero elements.
   */
  async fillCount(value: string): Promise<void> {
    await this.fillDxNumberBox(this.countInput, value);
  }

  /**
   * Type a numeric length value into the length input. Caller must
   * have ensured the measure type is "Length Based" (the dual of
   * {@link ensureCountBasedMeasure}) so the length input is mounted.
   * Not used by HON-38344 — exposed for symmetry with future
   * length-based Trade Service scenarios.
   */
  async fillLength(value: string): Promise<void> {
    await this.fillDxNumberBox(this.lengthInput, value);
  }

  /**
   * Submit the library takeoff.
   *
   * The panel content (measure inputs + WBS select + pricing/labor
   * section + optional auto-fittings) can exceed the viewport when
   * sections are expanded, so the Commit button may sit below the
   * fold inside the panel's internal scroll container. Scroll it
   * into view before clicking — Playwright's actionability checks
   * would otherwise time out waiting for a button that is technically
   * attached but off-screen.
   *
   * The click fires the library-commit saga:
   *   `takeoffCommitted` action  →  `generateLineItem`  →
   *   (no annotations path)      →  `createLineItem`     →
   *   `POST /estimatelineitem/v1/{estimateId}/components/create`
   *
   * Callers should register a `page.waitForResponse(...)` listener
   * BEFORE invoking this method (HON-38228 race-prevention pattern);
   * see the spec test for the canonical predicate shape.
   */
  async clickCommit(): Promise<void> {
    await this.commitButton.scrollIntoViewIfNeeded();
    await this.commitButton.click();
  }
}
