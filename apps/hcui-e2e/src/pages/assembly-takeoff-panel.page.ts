/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { DX_NUMBER_BOX_INPUT_SELECTOR } from "./devextreme-selectors";

/**
 * Page Object Model for the **Assembly Takeoff** side panel
 * (`<mep-assembly-takeoff-panel>`, id `assemblyTakeoffPanel`,
 * `data-test="assemblyTakeoffPanel"`).
 *
 * Reached by selecting an assembly in the Assemblies tab search results
 * and clicking the "Takeoff" button — see {@link AssembliesTabPage.clickTakeoff}.
 * Distinct from `TakeoffPanelPage` (`#customItemTakeoffPanel`) and
 * `CreateTakeoffItemPanelPage` (`[data-test="createCustomItemPanel"]`):
 *
 *   - This panel commits an Assembly line item (PARENT + N child component
 *     lines) via `POST /estimatelineitem/v2/assemblylineitem`.
 *   - The other two commit a single custom-item line item via
 *     `POST /estimatelineitem/v1/{estimateId}/components/create`.
 *
 * Why both length AND count inputs are exposed
 *   `<mep-assembly-takeoff-panel>` mounts `<mep-takeoff-measure>` with
 *   `isMeasureTypeVisible="false"`. In that mode the
 *   `@if (!isMeasureTypeVisible || ...)` guards on BOTH the length and
 *   count branches short-circuit to true (because `!isMeasureTypeVisible
 *   === true`), so both inputs render together regardless of the
 *   assembly's underlying measure kind. The disabled state on each
 *   input is controlled separately (`isLengthDisabled` /
 *   `isCountDisabled` — both backed by the assembly's measure
 *   capabilities). Verified against
 *   `libs/hcui/takeoff/core/feature/src/lib/components/takeoff-measure/`
 *   `takeoff-measure.component.html` lines 24 / 54.
 *
 *   This is why we cannot reuse `TakeoffPanelPage.quantityInput`: that
 *   locator scopes by `[data-test-field="quantity"]` alone, which the
 *   length and count inputs SHARE. Here we disambiguate via the
 *   `data-test-input` attribute (`"length"` vs `"count"`).
 *
 *   Caveat: for non-assembly callers of `<mep-takeoff-measure>`
 *   (`isMeasureTypeVisible="true"`, e.g. the custom-item Create / Takeoff
 *   panels) only ONE of the two inputs mounts at a time. This POM is
 *   intentionally scoped to assemblies; the custom-item surfaces use
 *   `CreateTakeoffItemPanelPage` / `TakeoffPanelPage`.
 *
 * Description field
 *   Not exposed in this POM. For the Assembly category (i.e. non-
 *   Designation) the description is rendered as an editable
 *   `<mep-item-description>` but is pre-populated from the selected
 *   library assembly. HON-38340 does not edit it; the audit-trail
 *   assertion uses the library-supplied description verbatim.
 */
export class AssemblyTakeoffPanelPage extends BasePage {
  /** Panel container — also exposes `data-test="assemblyTakeoffPanel"`. */
  readonly panel: Locator;

  /**
   * Length input. Identified by `[data-test-input="length"]` (shared with
   * the count input via `[data-test-field="quantity"]`, distinguished by
   * the input-purpose attribute).
   */
  readonly lengthInput: Locator;

  /**
   * Count input. Identified by `[data-test-input="count"]` for the same
   * reason as {@link lengthInput}.
   */
  readonly countInput: Locator;

  /**
   * Description input (assembly category only — `mep-item-description`
   * with `[isEditable]="true"` and `[isMultiLine]="true"`, which renders
   * as `<textarea data-test-input="itemDescription">` inside
   * `#itemDescriptionTextArea`).
   *
   * Why scope to the panel container
   *   The same `[data-test-input="itemDescription"]` attribute is reused
   *   for the single-line and read-only variants elsewhere in the app;
   *   anchoring to `#assemblyTakeoffPanel` keeps the locator unambiguous
   *   even when a sibling description input exists in the background
   *   (e.g. the Estimate Items grid editor).
   *
   * Designation caveat
   *   For `assemblyCategory === 'Designation'` the template renders the
   *   `mep-item-description` with `[isEditable]="false"` (a read-only
   *   `<div>`, no `<textarea>`). Calling `fillDescription` on a
   *   Designation will fail the input visibility wait — that's by
   *   design; Designations don't expose an editable description.
   */
  readonly descriptionInput: Locator;

  /** Primary "Commit" action — submits the assembly takeoff. */
  readonly commitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.panel = page.locator("#assemblyTakeoffPanel");

    // Outer `[data-test-input]` lives on the `<dx-number-box>` wrapper,
    // not the inner `<input>`; chain the shared
    // `DX_NUMBER_BOX_INPUT_SELECTOR` constant so typing actions hit the
    // real input. See the constant's JSDoc for the upgrade path
    // (TODO(HON-XXXXX) — add `[inputAttr]` binding to the template)
    // and the centralised DevExtreme-version stamp.
    this.lengthInput = this.panel
      .locator('[data-test-input="length"]')
      .locator(DX_NUMBER_BOX_INPUT_SELECTOR);
    this.countInput = this.panel
      .locator('[data-test-input="count"]')
      .locator(DX_NUMBER_BOX_INPUT_SELECTOR);

    // The multi-line textarea variant of `mep-item-description`. We
    // anchor on the wrapping panel + `data-test-input` because the
    // `#itemDescriptionTextArea` id, while unique within the component,
    // is a leaky abstraction (could change with the description
    // component's internal refactor). The `data-test-input` attribute
    // is the documented test-hook contract.
    this.descriptionInput = this.panel.locator(
      '[data-test-input="itemDescription"]'
    );

    // The Commit button is `#submitButton` inside the panel. The same id
    // appears on every takeoff side panel in the app — scoping to
    // `this.panel` is what keeps the locator unambiguous.
    this.commitButton = this.panel.locator("#submitButton");
  }

  /**
   * `goto()` is intentionally unsupported — the panel is opened via the
   * Assemblies tab's Takeoff button.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "AssemblyTakeoffPanelPage is not reachable via direct navigation. " +
        "Open via AssembliesTabPage.clickTakeoff() (after selectFirstResult)."
    );
  }

  /**
   * Wait for the panel to be ready for interaction.
   *
   * Why the length input is a safe single-probe for the assembly panel
   *   `<mep-takeoff-measure>` is mounted on this panel with
   *   `isMeasureTypeVisible="false"`. In that mode BOTH the length and
   *   count `@if` branches in the template evaluate atomically (the
   *   `!isMeasureTypeVisible` clause short-circuits both `@if`s to
   *   true regardless of `measureType`), so the length and count inputs
   *   mount together — observing one guarantees the other. Verified
   *   against
   *   `libs/hcui/takeoff/core/feature/src/lib/components/`
   *   `takeoff-measure/takeoff-measure.component.html` lines 24 / 54.
   *
   *   Note: for non-assembly callers of the same template
   *   (`isMeasureTypeVisible="true"`, e.g. the count / length CUSTOM
   *   item panels) only ONE of the two inputs mounts at a time —
   *   this `expectVisible` probe is NOT generic to those surfaces.
   *   This POM is intentionally scoped to assemblies; the custom-item
   *   panels use `CreateTakeoffItemPanelPage` instead.
   *
   * Why we ALSO wait for the panel-level `mepSpinner` overlay to retract
   *   The panel template renders its chrome (length / count inputs,
   *   Commit button) synchronously the moment `assemblySelectedForTakeoff`
   *   fires, but the assembly's content details (pricing, labour,
   *   component list) load asynchronously via
   *   `getContentDetails(itemId)`. While that round-trip is in flight,
   *   the panel overlays a `mepSpinner` (`[data-test="mep-spinner-`
   *   `background"]`) that BLOCKS pointer events on the inputs even
   *   though they are technically visible. Without waiting for this
   *   overlay to retract, a fast caller (e.g. HON-38420's drilldown
   *   path that hits the panel earlier in the assembly's load
   *   lifecycle than HON-38340's free-text-search path) will see
   *   `fillLength` time out with "intercepts pointer events" against
   *   the overlay.
   *
   *   The overlay is scoped inside `this.panel` so the wait does not
   *   see the assemblies tab's `#searchSpinner` overlay (a separate
   *   `mepSpinner` instance) — that one was already required to be
   *   hidden by `selectFirstResult` upstream, but the panel's own
   *   overlay reflects a DIFFERENT load (content details, not the
   *   filter search).
   */
  async expectVisible(): Promise<void> {
    await this.lengthInput.waitFor({ state: "visible" });

    // Guard against the timing race where the content-details request fires
    // AFTER the length input becomes visible (Estimate Assemblies re-takeoff
    // path: the panel is pre-populated so the input mounts immediately, but
    // `getContentDetails` is still dispatched asynchronously). In that case
    // `waitFor({ state: "hidden" })` on an element not yet in the DOM
    // returns immediately — the spinner appears a frame later, and by the
    // time `commitViaContextMenu` fires the assembly state is not yet loaded.
    //
    // Fix: give the spinner a short window (2 s) to appear. If it does
    // appear, wait for it to retract (30 s). If it never appears, the panel
    // is already ready and we proceed.
    const spinner = this.panel
      .locator('[data-test="mep-spinner-background"]')
      .first();
    try {
      await spinner.waitFor({ state: "visible", timeout: 2_000 });
      // Spinner appeared — wait for it to hide before returning.
      await spinner.waitFor({ state: "hidden", timeout: 30_000 });
    } catch {
      // Spinner never appeared within 2 s → no async content load,
      // or it had already hidden. Panel is ready.
    }
  }

  /**
   * Fill a DevExtreme number-box editor input.
   *
   * Identical idiom to `CreateTakeoffItemPanelPage.fillDxNumberBox` /
   * `TakeoffPanelPage.fillCount`: the `dx-number-box` only commits its
   * model on `keyup`, which `fill()` never dispatches. `pressSequentially`
   * issues real keystrokes (one keyup per char) and the trailing `Tab`
   * blurs the field so any debounced commit fires. The `Control+a` after
   * the focusing click selects any pre-populated value so we replace it
   * rather than append.
   *
   * Pre-populated note for assemblies
   *   `<mep-takeoff-measure>` initialises its length / count form
   *   controls from `coreTakeoff.length` / `coreTakeoff.count`. For a
   *   fresh assembly load these arrive as `null`, so the inputs render
   *   empty — the `Control+a` is defensive (mirrors
   *   `TakeoffPanelPage.fillCount` where the field IS pre-populated)
   *   and costs effectively nothing.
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

  /** Type a numeric length value into the length input. */
  async fillLength(value: string): Promise<void> {
    await this.fillDxNumberBox(this.lengthInput, value);
  }

  /** Type a numeric count value into the count input. */
  async fillCount(value: string): Promise<void> {
    await this.fillDxNumberBox(this.countInput, value);
  }

  /**
   * Is the length input currently editable?
   *
   * Why a separate helper rather than callers using
   * `lengthInput.isEnabled()`
   *   Playwright's `isEnabled()` walks up the DOM looking for the
   *   `disabled` attribute / `aria-disabled="true"`. DevExtreme's
   *   `dx-number-box` propagates the form-control disabled state by
   *   adding `disabled` to the inner `<input>` (verified in
   *   `takeoff-measure.component.ts:86-97` → form-control
   *   `.disable()` flips through to the DX wrapper which forwards
   *   to the input). So `this.lengthInput.isEnabled()` IS the right
   *   check; this wrapper is here to give the spec a domain-named
   *   call site (`isLengthEnabled()` reads as intent; the raw
   *   Playwright call would force the reader to remember the
   *   length input alias points to the inner `<input>`).
   *
   * Why callers should branch on this rather than only on the grid's
   * "Takeoff Type" column
   *   The grid column and the panel's enabled state are BOTH derived
   *   from the assembly's `assemblyType` field, but the panel is the
   *   ultimate source of truth — additionally, a measure-linked
   *   takeoff can disable BOTH inputs via `isMeasureDisabled()`
   *   independent of `assemblyType` (`takeoff-measure.component.ts:`
   *   `125-147`). Reading directly from the panel covers that
   *   edge case automatically.
   *
   *   For tests that want to log / document the takeoff type they
   *   discovered, `AssembliesTabPage.getFirstResultTakeoffType()`
   *   exposes the grid column value alongside this panel-level
   *   check.
   */
  async isLengthEnabled(): Promise<boolean> {
    return this.lengthInput.isEnabled();
  }

  /**
   * Is the count input currently editable?
   *
   * Same rationale as {@link isLengthEnabled} — DevExtreme propagates
   * the form-control disabled state to the inner `<input>`, so
   * Playwright's `isEnabled()` returns the right answer; this
   * wrapper exists to give callers a domain-named helper.
   */
  async isCountEnabled(): Promise<boolean> {
    return this.countInput.isEnabled();
  }

  /**
   * Replace the description with `value`.
   *
   * Why this matters for the Estimate Assemblies tab
   *   The `<mep-estimate-assemblies-grid>` filter (`catalog === EstimateAssembly`)
   *   only surfaces assemblies that have diverged from the underlying library
   *   template — `updateAssemblyTakeoff` flips `catalog` to
   *   `Catalog.EstimateAssembly` when (and only when) the user makes a
   *   "material" edit such as the description. Editing JUST the count keeps
   *   the assembly on its original library catalog and the row never appears
   *   in the Estimate Assemblies tab, so any test that drives the re-takeoff
   *   path MUST also edit the description.
   *
   * Why we use the native textarea fill semantics here (not `pressSequentially`)
   *   The description field is a plain `<textarea>` (not a `dx-number-box`),
   *   so its model binding fires on the synchronous `input` event. A single
   *   `fill()` is both faster and more deterministic than per-key typing.
   *   The leading focus / Control+A selects any pre-populated value (assembly
   *   templates seed the description) so the new value REPLACES rather than
   *   appends.
   */
  async fillDescription(value: string): Promise<void> {
    await this.descriptionInput.click();
    await this.descriptionInput.press("Control+a");
    await this.descriptionInput.fill(value);
    // Blur so the form control commits the value before commit-button
    // click triggers form validation.
    await this.descriptionInput.press("Tab");
  }

  /**
   * Submit the assembly takeoff.
   *
   * The panel content (measure inputs + WBS select + assembly-items
   * accordion + pricing/labor section) can exceed the viewport when the
   * accordion is expanded, so the Commit button may sit below the fold
   * inside the panel's internal scroll container. Scroll it into view
   * before clicking — Playwright's actionability checks would otherwise
   * time out waiting for a button that is technically attached but
   * off-screen.
   *
   * The click fires the assembly-commit saga:
   *   `takeoffCommitted` action  →  `generateLineItem`  →
   *   (no annotations path)      →  `createAssembly`     →
   *   `POST /estimatelineitem/v2/assemblylineitem`
   *
   * Callers should register a `page.waitForResponse(...)` listener
   * BEFORE invoking this method (HON-38228 race-prevention pattern); see
   * the spec test for the canonical predicate shape.
   */
  async clickCommit(): Promise<void> {
    await this.commitButton.scrollIntoViewIfNeeded();
    await this.commitButton.click();
  }
}
