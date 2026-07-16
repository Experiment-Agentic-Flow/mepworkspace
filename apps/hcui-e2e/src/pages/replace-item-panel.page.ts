/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { errors, expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Page Object Model for the **Replace Item** slider panel
 * (`<mep-slider-panel id="replaceItemSlider">`) that opens when the
 * Replace toolbar button (`#replace`) is clicked in the audit-trail grid.
 *
 * The panel renders its own `<mep-content-search>` instance (distinct
 * from the main Items-tab search on `#contentSearchContainer`). Both
 * share the same inner ids (`#contentSearchInput`, `#btnSearch`,
 * `#content-sources`, `#results-panel-view`). Every locator here is
 * therefore scoped to `#replaceItemSlider` to avoid matching the
 * hidden main-page search panel.
 *
 * Visibility note
 *   The `<mep-slider-panel>` HOST element has zero layout dimensions
 *   because all its children use `position: fixed`. Playwright reports
 *   the host as "hidden" even when the panel is open. The inner
 *   `#sidePanel` div receives the `.open` class (via Renderer2) and
 *   gains `height: 300px` from `.vertical-panel-bottom.open` in the
 *   shared slider-panel SCSS. All readiness checks therefore target
 *   `#replaceItemSlider #sidePanel.open`.
 *
 * Surface mapping (verified against
 *   `libs/hcui/takeoff/estimate/feature/src/lib/components/`
 *   `takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component.html`):
 *
 *  - Panel host:            `#replaceItemSlider` (mep-slider-panel)
 *  - Open inner div:        `#replaceItemSlider #sidePanel.open`
 *  - Item-to-replace grid:  `mep-takeoff-item-to-replace-grid`
 *  - Provider dropdown:     `ng-select#content-sources` (scoped)
 *  - Search input:          `#contentSearchInput` (scoped)
 *  - Search button:         `#btnSearch` (scoped)
 *  - Results grid rows:     `#results-panel-view .dx-data-row` (scoped)
 *  - Replace Item button:   `#replaceItemButton`
 */

export class ReplaceItemPanelPage extends BasePage {
  /**
   * The open inner panel div — use this for visibility assertions.
   * The host `#replaceItemSlider` has zero layout; this child has
   * `height: 300px` when open.
   */
  readonly openPanel: Locator;

  /** Provider dropdown (`ng-select#content-sources`) scoped to this panel. */
  readonly providerDropdown: Locator;

  /** Free-text search input scoped to this panel. */
  readonly searchInput: Locator;

  /** "Search" button scoped to this panel. */
  readonly searchButton: Locator;

  /** All result rows in the search-results grid scoped to this panel. */
  readonly resultRows: Locator;

  /**
   * The "Replace Item" submit button inside the panel.
   * Disabled until a replacement item is selected from the results grid.
   */
  readonly replaceItemButton: Locator;

  /**
   * The Replace dialog's Search toolbar button.
   * The Replace panel renders a takeoff toolbar with Favorites/Search/Custom Item.
   */
  readonly searchTabButton: Locator;

  /**
   * All data rows in the **Selected Replacement** grid
   * (`#selectedReplacedItemGrid` — populated when a result row is
   * clicked in the search results). Columns: `catalogNumber`,
   * `itemDescription`, `sizeString`, `measureType`, `itemType`,
   * `manufacturer`, `netPrice`, `labor`, `priceQuantity`, `laborQuantity`.
   * Verified against `takeoff-selected-replacement-item-grid-column-definition.ts`.
   */
  readonly selectedReplacementRows: Locator;

  /**
   * Checkbox that toggles replace-all-identical behavior in the audit trail.
   */
  readonly replaceIdenticalItemsCheckbox: Locator;

  /** Container row that renders the replace-identical checkbox + text. */
  readonly replaceIdenticalItemsContainer: Locator;

  constructor(page: Page) {
    super(page);
    const host = page.locator("#replaceItemSlider");

    this.openPanel = host.locator("#sidePanel");
    this.providerDropdown = host.locator("ng-select#content-sources");
    this.searchInput = host.locator("#contentSearchInput");
    this.searchButton = host.locator("#btnSearch");
    this.resultRows = host.locator("#results-panel-view .dx-data-row");
    this.replaceItemButton = host.locator("#replaceItemButton");
    this.searchTabButton = host.locator("a.toolbar-button#estimateTakeoffSearch");
    this.selectedReplacementRows = host.locator(
      "#selectedReplacedItemGrid .dx-data-row"
    );
    this.replaceIdenticalItemsContainer = host.locator(".replace-checkbox");
    this.replaceIdenticalItemsCheckbox = this.replaceIdenticalItemsContainer.locator(
      'input[type="checkbox"], [role="checkbox"], .dx-checkbox, .dx-checkbox-icon'
    );
  }

  /** @internal Not navigable directly. */
  async goto(): Promise<void> {
    throw new Error(
      "ReplaceItemPanelPage is not directly navigable. " +
        "Open it via AuditTrailGridPage.clickReplaceItem()."
    );
  }

  /**
   * Assert the panel's inner `#sidePanel.open` div is visible —
   * called automatically by {@link AuditTrailGridPage.clickReplaceItem}
   * before returning this POM.
   */
  async expectVisible(): Promise<void> {
    await expect(this.openPanel, {
      message:
        "Replace Item slider panel (#sidePanel) " +
        "did not become visible. The mep-slider-panel host has zero layout " +
        "(fixed children) — check that the .open class was applied by " +
        "ngAfterViewInit after clicking the Replace toolbar button.",
    }).toBeVisible({ timeout: 10_000 });
  }

  /**
   * Type `term` into the search input and click the Search button.
   * Waits for the results spinner to clear before returning.
   */
  async search(term: string): Promise<void> {
    await this.searchInput.clear();
    await this.searchInput.fill(term);
    await this.searchButton.click();

    // Wait for the search spinner overlay to be hidden (resolves immediately
    // if it never appeared, or waits up to 30s if it did). This avoids a
    // separate visible-wait which could add latency on fast responses.
    const spinner = this.page
      .locator("#replaceItemSlider")
      .locator('#searchSpinner [data-test="mep-spinner-background"]');
    await spinner.waitFor({ state: "hidden", timeout: 30_000 });
  }

  /**
   * Click the first row in the search results grid to select it as the
   * replacement item.
   */
  async selectFirstResult(): Promise<void> {
    await expect(this.resultRows.first(), {
      message:
        "No result rows found in the Replace panel search results. " +
        "Ensure search() has been called and returned results.",
    }).toBeVisible({ timeout: 15_000 });
    await this.resultRows.first().click();
  }

  /**
   * Verify the **Selected Replacement** grid shows exactly one row and
   * that the row's text content contains `expectedCatalogNumber`.
   *
   * Called after {@link selectFirstResult} to assert the grid updated
   * before the Replace Item button is clicked.
   *
   * @param expectedCatalogNumber - Catalog number (or substring) that
   *   must appear in the selected-replacement row text.
   */
  async verifySelectedReplacement(expectedCatalogNumber: string): Promise<void> {
    await expect(this.selectedReplacementRows.first(), {
      message:
        "Selected Replacement grid (#selectedReplacedItemGrid) is empty. " +
        "selectFirstResult() must be called before verifySelectedReplacement().",
    }).toBeVisible({ timeout: 10_000 });

    await expect(this.selectedReplacementRows, {
      message:
        "Selected Replacement grid must contain exactly 1 row after " +
        "selecting a replacement item.",
    }).toHaveCount(1);

    await expect(this.selectedReplacementRows.first(), {
      message:
        `Selected Replacement grid row must contain catalog number ` +
        `"${expectedCatalogNumber}".`,
    }).toContainText(expectedCatalogNumber, { timeout: 5_000 });
  }

  /**
   * Click the Replace dialog's Search toolbar button to ensure the Search panel is active.
   */
  async clickSearchTab(): Promise<void> {
    await expect(this.searchTabButton, {
      message:
        "Replace Item dialog did not render the Search toolbar button. " +
        "The Replace panel toolbar must be visible before performing a search.",
    }).toBeVisible({ timeout: 10_000 });
    await this.searchTabButton.click();
  }

  /**
   * Click the "Replace Item" button to confirm the replacement.
   * Waits for it to be enabled first (requires a result row to be selected).
   */
  async clickReplaceItem(): Promise<void> {
    await expect(this.replaceItemButton, {
      message:
        "Replace Item button (#replaceItemButton) was never enabled. " +
        "A replacement item must be selected via selectFirstResult() first.",
    }).toBeEnabled({ timeout: 10_000 });
    await this.replaceItemButton.click();
  }

  /**
   * Toggle the "Replace N other identical item(s)" checkbox.
   */
  async setReplaceIdenticalItems(enabled: boolean): Promise<void> {
    const container = this.replaceIdenticalItemsContainer.first();
    await expect(container, {
      message:
        "Replace-identical-items checkbox was not found in the Replace Item panel.",
    }).toBeVisible({ timeout: 10_000 });

    const nativeInput = this.replaceIdenticalItemsCheckbox.locator(
      'input[type="checkbox"]'
    ).first();
    if (await nativeInput.count()) {
      await expect(nativeInput).toBeVisible({ timeout: 10_000 });
      const current = await nativeInput.isChecked();
      if (current !== enabled) {
        await nativeInput.setChecked(enabled);
      }
      await expect(nativeInput, {
        message:
          `Replace-identical-items checkbox did not reach expected checked state: ${enabled}.`,
      }).toBeChecked({ checked: enabled });
      return;
    }

    const uiCheckbox = this.replaceIdenticalItemsCheckbox
      .locator('[role="checkbox"], .dx-checkbox, .dx-checkbox-icon')
      .first();
    await expect(uiCheckbox, {
      message:
        "Replace-identical-items checkbox control was not found inside .replace-checkbox.",
    }).toBeVisible({ timeout: 10_000 });

    const ariaChecked = await uiCheckbox.getAttribute("aria-checked");
    const className = (await uiCheckbox.getAttribute("class")) ?? "";
    const current =
      ariaChecked === "true" || /(^|\s)dx-checkbox-checked(\s|$)/.test(className);
    if (current !== enabled) {
      await uiCheckbox.click();
    }

    // Verify via the parent container text/control region where state classes are applied.
    const containerClass = (await container.getAttribute("class")) ?? "";
    const postAria = await uiCheckbox.getAttribute("aria-checked");
    const postClass = (await uiCheckbox.getAttribute("class")) ?? "";
    const postChecked =
      postAria === "true" ||
      /(^|\s)dx-checkbox-checked(\s|$)/.test(postClass) ||
      /(^|\s)dx-checkbox-checked(\s|$)/.test(containerClass);
    expect(
      postChecked,
      `Replace-identical-items checkbox did not reach expected checked state: ${enabled}.`
    ).toBe(enabled);
  }
}
