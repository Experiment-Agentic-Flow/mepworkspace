/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { AssemblyTakeoffPanelPage } from "./assembly-takeoff-panel.page";

/**
 * Page Object Model for the **Estimate Assemblies** tab on the Estimate
 * detail page (`#estimateAssembliesTakeoff` toolbar anchor →
 * `#estimateAssembliesTakeoffContainer`).
 *
 * Distinct from `AssembliesTabPage`
 *   `AssembliesTabPage` covers the **Assemblies** tab — a content-search
 *   surface that lets the user browse the Trimble Assemblies catalog and
 *   take off a brand-new assembly. THIS POM covers the **Estimate
 *   Assemblies** tab — a per-estimate grid that lists every assembly
 *   already taken off into the current estimate. Selecting a row and
 *   clicking the toolbar's "Takeoff" button RE-takes off that assembly
 *   (creates a fresh assembly line item using the existing assembly's
 *   definition as the template). Verified against
 *   `libs/hcui/takeoff/estimate-assemblies/feature/src/lib/components/`
 *   `containers/estimate-assemblies-takeoff-container/`
 *   `estimate-assemblies-takeoff-container.component.html`.
 *
 * Surface mapping (verified against product code; see comments below):
 *
 *  - Container:          `#estimateAssembliesTakeoffContainer`
 *  - Grid:               `#estimateAssembliesTakeoffGrid` (DevExtreme
 *                        `mep-grid` configured with
 *                        `selection.mode = 'single'` +
 *                        `showRowSelector: true`). In single-select
 *                        mode DevExtreme does NOT render a leftmost
 *                        checkbox column. Selection is bound to row
 *                        clicks — but only on cells that do NOT enter
 *                        cell-edit mode. The `itemDescription` column
 *                        has `allowEditing = true` AND the grid runs
 *                        `editing.mode = 'cell'` with
 *                        `selectTextOnEditStart = true`, so clicking
 *                        the description cell opens the inline editor
 *                        and never fires `onSelectionChanged`. The two
 *                        date columns (`createdDate`, `lastUpdatedDate`)
 *                        are explicitly `allowEditing = false` and are
 *                        tagged with `cssClass: 'read-only-cell'` — we
 *                        click one of those. See
 *                        `selectRowByDescription` for the click-target
 *                        rationale. Verified against
 *                        `libs/hcui/takeoff/estimate-assemblies/`
 *                        `feature/src/lib/components/`
 *                        `estimate-assemblies-grid/`
 *                        `estimate-assemblies-grid.component.ts:129-147`
 *                        and the column definitions at
 *                        `configuration/`
 *                        `estimate-assemblies-grid-column-definition.ts:22-78`.
 *  - Takeoff button:     scoped `#createButton` — the toolbar item is
 *                        `defaultCreateToolbarItem` (no id override) and
 *                        `getLeftCreateToolbarItem`'s template emits
 *                        `<button id="{{ action.id ? action.id : 'createButton' }}">`
 *                        inside `<div id="createContainer">`. Verified
 *                        against
 *                        `libs/shared/user-interface/mep-toolbar/src/lib/`
 *                        `components/mep-toolbar/templates/`
 *                        `toolbar-templates.component.html` lines 64-79
 *                        and the toolbar config in
 *                        `estimate-assemblies-grid.component.ts:152`.
 *                        The button is disabled until a row is selected
 *                        (`disableItem$` is fed by
 *                        `selectedRows.asObservable()`); we wait for it
 *                        to enable before clicking.
 *  - Takeoff panel:      `<mep-assembly-takeoff-panel>` (id
 *                        `assemblyTakeoffPanel`) — SAME panel component
 *                        the create-takeoff flow opens, so we reuse
 *                        `AssemblyTakeoffPanelPage` rather than
 *                        duplicating the panel POM.
 *
 * Why every locator is scoped to the container
 *   `#createButton` is the **default** id the toolbar template emits for
 *   any `createAction` toolbar item that does not explicitly override
 *   the id field. Multiple grids on the page (the audit-trail grid's
 *   own toolbar, the estimate-items toolbar, etc.) will collide if we
 *   ever locate it page-globally. Scoping to
 *   `#estimateAssembliesTakeoffContainer` makes the locator strict-mode
 *   safe and decouples the POM from id-collision changes elsewhere.
 *
 * Third-party selector version stamp
 *   `.dx-data-row` — verified against `devextreme` 25.2.6 (workspace
 *   `package.json`). The `.read-only-cell` class is product-owned (set
 *   via the column definition's `cssClass`), so it does not need a
 *   DevExtreme version stamp; re-check only if the column definition
 *   stops setting `cssClass: 'read-only-cell'` on the date columns.
 */
export class EstimateAssembliesTabPage extends BasePage {
  /** Outer container wrapping the grid + the takeoff side panel. */
  readonly container: Locator;

  /** The DevExtreme grid listing every assembly already in the estimate. */
  readonly grid: Locator;

  /** All data rows in the grid. */
  readonly rows: Locator;

  /**
   * Primary "Takeoff" toolbar button. Disabled until a row is selected
   * (`disableItem$` on the toolbar item — see class JSDoc for the wire-up).
   */
  readonly takeoffButton: Locator;

  constructor(page: Page) {
    super(page);
    this.container = page.locator("#estimateAssembliesTakeoffContainer");
    this.grid = this.container.locator("#estimateAssembliesTakeoffGrid");
    this.rows = this.grid.locator(".dx-data-row");
    this.takeoffButton = this.container.locator("#createButton");
  }

  /**
   * `goto()` is intentionally unsupported — the tab is only reachable via
   * `EstimatePage.openEstimateAssembliesTab()` after an estimate is loaded.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "EstimateAssembliesTabPage is not reachable via direct navigation. " +
        "Open via EstimatePage.openEstimateAssembliesTab()."
    );
  }

  /**
   * Wait for the tab content to be ready for interaction.
   *
   * Visible-grid probe rather than visible-takeoff-button: when the tab
   * first opens the grid renders without any selected row, so the
   * Takeoff button starts disabled. Waiting for it to be ENABLED would
   * stall the test on a healthy tab that just happens to have no
   * selection yet. The grid being visible is the proper readiness
   * signal — selection-driven button enablement is verified inside
   * `clickTakeoff()` after the row select.
   *
   * Timeout
   *   Explicit 30 s — the global Playwright `actionTimeout` is 10 s,
   *   which is the same value that motivated the 60 s POST timeouts on
   *   `Estimates.createEstimate` / `Projects.createProject`. On a loaded
   *   Stage worker the Estimate Assemblies tab can take longer than
   *   10 s to hydrate after the tab-link click (grid wires up an
   *   estimate-scoped data source, mounts column definitions, then
   *   renders the row layer). 30 s matches the grid-render waits used
   *   elsewhere in this codebase (see `AuditTrailGridPage` and
   *   `EstimateItemsTabPage`).
   */
  async expectVisible(): Promise<void> {
    await this.grid.waitFor({ state: "visible", timeout: 30_000 });
  }

  /**
   * Locator for a row whose textContent includes `description`.
   *
   * Locator strategy
   *   We anchor on `.dx-data-row` + `hasText` rather than chaining
   *   `filter({ has: <description cell> })`. DevExtreme sometimes splits
   *   the description cell across the main and fixed column tables, so
   *   the row that owns the leftmost `.dx-command-select` cell is not
   *   always the structural ancestor of the
   *   `data-test-field="itemDescription"` cell. The `hasText` variant
   *   resolves the correct row in both layouts.
   */
  rowByDescription(description: string): Locator {
    return this.rows.filter({ hasText: description });
  }

  /**
   * Select the estimate-assemblies row whose description matches.
   *
   * Why we click a read-only date cell, not the description cell
   *   The grid runs `editing.mode = 'cell'` with
   *   `selectTextOnEditStart = true` and the `itemDescription` column
   *   has `allowEditing = true`. Clicking the description cell opens
   *   the inline editor (the cell renders as an `<input>` and the
   *   text gets selected); it does NOT fire `onSelectionChanged`, so
   *   the Takeoff toolbar item stays disabled. The two date columns
   *   (`createdDate`, `lastUpdatedDate`) are explicitly
   *   `allowEditing = false` and the column definition tags them
   *   with `cssClass: 'read-only-cell'`. Clicking a `.read-only-cell`
   *   cell triggers DevExtreme's row-click selection path instead of
   *   cell-edit, which dispatches `onSelectionChanged` → enables the
   *   Takeoff button.
   *
   * The Takeoff toolbar button's `disableItem$` is fed by the grid's
   * `selectedRows` stream, so once selection flips on the row the
   * button enables synchronously on the next change-detection tick.
   * Callers can chain straight to `clickTakeoff()` afterwards.
   *
   * @param description - Exact text the row's `itemDescription` cell
   *   must render.
   */
  async selectRowByDescription(description: string): Promise<void> {
    const row = this.rowByDescription(description);
    await expect(row, {
      message:
        `No estimate-assemblies row found whose textContent includes ` +
        `"${description}". Did the assembly takeoff actually succeed? ` +
        `Check the audit-trail row count delta before this step.`,
    }).toBeVisible({ timeout: 15_000 });

    // `.first()` on the row keeps the chain strict-mode safe in case
    // the textContent substring resolves to more than one row;
    // `.first()` on the read-only cell deterministically picks the
    // createdDate column (the first read-only column in the
    // definition order).
    await row.first().locator(".read-only-cell").first().click();

    // Stability gate — the Takeoff toolbar item becomes enabled
    // once `onSelectionChanged` fires. Waiting for it here surfaces
    // a selection-not-applied bug with a clear message instead of
    // bubbling up as a "Takeoff button not enabled" failure two
    // calls later.
    await expect(this.takeoffButton, {
      message:
        `Selected row "${description}" but the Estimate Assemblies ` +
        `toolbar Takeoff button never became enabled — ` +
        `onSelectionChanged likely did not fire (DevExtreme grid not ` +
        `interactive?). If the click landed on the description cell ` +
        `instead of a .read-only-cell, the inline editor will have ` +
        `swallowed the selection.`,
    }).toBeEnabled({ timeout: 10_000 });
  }

  /**
   * Click the **Takeoff** toolbar button and return the
   * `AssemblyTakeoffPanelPage` whose readiness probe has resolved.
   *
   * Callers must select a row first (via
   * {@link selectRowByDescription}) — the button starts disabled and
   * the click would otherwise be swallowed by Playwright's
   * actionability checks. We assert it is enabled before clicking so
   * the failure mode is descriptive rather than a generic
   * "click timed out" error.
   *
   * The button click dispatches the toolbar item's `itemClicked`
   * handler which emits `takeoffAssemblyClicked(selectedAssembly)`
   * through the grid's output; the container's
   * `onTakeoffAssemblyClicked` then mounts the
   * `<mep-assembly-takeoff-panel>` side panel — see the
   * `@if (isTakeoffPanelVisible)` guard in
   * `estimate-assemblies-takeoff-container.component.html`. The
   * returned POM waits for the panel's length input to mount before
   * handing control back.
   */
  async clickTakeoff(): Promise<AssemblyTakeoffPanelPage> {
    await expect(this.takeoffButton, {
      message:
        "Estimate Assemblies Takeoff button never enabled. The grid's " +
        "toolbar gates the button on `selectedRows.length > 0` — a row " +
        "must be selected (via the leftmost row-selector cell) BEFORE " +
        "calling clickTakeoff().",
    }).toBeEnabled({ timeout: 10_000 });
    await this.takeoffButton.click();

    const panel = new AssemblyTakeoffPanelPage(this.page);
    await panel.expectVisible();
    return panel;
  }
}
