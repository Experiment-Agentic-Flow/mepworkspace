/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";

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

  /** Primary "Commit" action — submits the assembly takeoff. */
  readonly commitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.panel = page.locator("#assemblyTakeoffPanel");

    // TODO(HON-XXXXX): Replace `.dx-texteditor-input-container input`
    // with a stable `data-test-*` attribute on the inner `<input>` via
    // the DevExtreme `[inputAttr]` binding in
    // `libs/hcui/takeoff/core/feature/src/lib/components/`
    // `takeoff-measure/takeoff-measure.component.html`. Once the app
    // template binding lands the locator collapses to
    // `this.panel.locator('[data-test-input="length"] input[data-test-field]')`
    // (same shape for count). Same TODO is duplicated in
    // `create-takeoff-item-panel.page.ts` and `takeoff-panel.page.ts`
    // so a single follow-up can sweep all three POMs together.
    //
    // Why we cannot drop the inner `.locator(...)` today: the outer
    // `[data-test-input]` attribute is on the `<dx-number-box>` wrapper
    // element, not the actual `<input>`. Playwright's typing actions
    // (`pressSequentially`, `press`) target the real `<input>` — without
    // the inner navigation the locator resolves to a non-fillable
    // wrapper and the test fails with "Element is not an <input>".
    //
    // Until the follow-up lands the inner chain is the only stable
    // path. The outer `[data-test-input]` anchor is under test-author
    // control, but the inner `.dx-texteditor-input-container` is
    // DevExtreme-internal CSS and will break silently on a DevExtreme
    // major upgrade.
    //
    // Verified against DevExtreme 25.2.6 (see workspace package.json) —
    // re-check this selector chain after any DevExtreme major bump.
    this.lengthInput = this.panel
      .locator('[data-test-input="length"]')
      .locator(".dx-texteditor-input-container input");
    this.countInput = this.panel
      .locator('[data-test-input="count"]')
      .locator(".dx-texteditor-input-container input");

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
   */
  async expectVisible(): Promise<void> {
    await this.lengthInput.waitFor({ state: "visible" });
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
