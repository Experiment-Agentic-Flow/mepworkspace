/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Shared DevExtreme widget-internal selector constants.
 *
 * Centralised so a DevExtreme major upgrade is a single-point fix instead
 * of a hunt across multiple POM files. Each constant carries its own
 * version-stamp and re-verify note inline; the POMs that consume them
 * stay focused on the surface they model.
 */

/**
 * Selector for the inner `<input>` element rendered inside a DevExtreme
 * `dxNumberBox` (or any `<dx-*-box>` whose text-editor backbone DevExtreme
 * decorates with the `dx-texteditor-input-container` chain).
 *
 * ## Usage
 *
 * Chain it onto whatever stable outer anchor (`[data-test-field="..."]`
 * or `[data-test-input="..."]`) sits on the `<dx-number-box>` host:
 *
 *   ```ts
 *   this.quantityInput = this.panel
 *     .locator('[data-test-field="quantity"]')
 *     .locator(DX_NUMBER_BOX_INPUT_SELECTOR);
 *   ```
 *
 * ## Why we anchor on this internal class
 *
 * DevExtreme renders `<dx-number-box>` wrapping a
 * `<div class="dx-texteditor-input-container">` which contains the actual
 * `<input>`. The outer `data-test-*` attribute lives on the
 * `<dx-number-box>` host — the inner `<input>` has no test attribute today
 * because the DevExtreme `[inputAttr]` binding is not wired up at the call
 * sites. Playwright's typing actions (`pressSequentially`, `press`) target
 * the real `<input>`; without this inner navigation the locator resolves
 * to a non-fillable wrapper and the test fails with
 * `"Element is not an <input>"`.
 *
 * ## Fragility / upgrade path
 *
 * The class `.dx-texteditor-input-container` is DevExtreme-internal CSS
 * and can change without notice across DevExtreme major versions.
 *
 *   - Verified against DevExtreme **25.2.6** (see workspace
 *     `package.json`).
 *   - Re-check this selector after any DevExtreme major bump.
 *
 * TODO(HON-XXXXX): Add a stable `data-test-*` attribute to the inner
 * `<input>` via the DevExtreme `[inputAttr]` binding in
 * `libs/hcui/takeoff/core/feature/src/lib/components/takeoff-measure/`
 * `takeoff-measure.component.html` (and sibling templates that mount a
 * `<dx-number-box>`). Once that lands, consumers can swap to the new
 * attribute and this constant can be deleted.
 *
 * ## Current consumers (grep target if adding a new one)
 *
 *   - `Pages/library-takeoff-panel.page.ts` — count / length inputs
 *   - `Pages/create-takeoff-item-panel.page.ts` — count / length inputs
 *   - `Pages/takeoff-panel.page.ts` — quantity input
 *   - `Pages/assembly-takeoff-panel.page.ts` — count / length inputs
 *
 * When the `[inputAttr]` follow-up lands the deletion sweep must remove
 * THIS file, the import in each POM above, and the usage in each
 * constructor.
 */
export const DX_NUMBER_BOX_INPUT_SELECTOR =
  ".dx-texteditor-input-container input";
