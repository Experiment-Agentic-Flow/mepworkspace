/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from "@playwright/test";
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

/**
 * All visible cell values read from the **Selected Replacement** grid row
 * (`#selectedReplacedItemGrid`) before the Replace Item button is clicked.
 *
 * Column order is verified against
 * `takeoff-item-to-replace-grid-column-definition.ts`:
 *
 * | aria-colindex | dataField       | type    |
 * |---------------|-----------------|---------|
 * | 1             | catalogNumber   | text    |
 * | 2             | itemDescription | text    |
 * | 3             | sizeString      | text    |
 * | 4             | measureType     | text    |
 * | 5             | itemType        | text    |
 * | 6             | manufacturer    | text    |
 * | 7             | netPrice        | numeric |
 * | 8             | labor           | numeric |
 * | 9             | priceQuantity   | numeric |
 * | 10            | laborQuantity   | numeric |
 *
 * Numeric fields (`netPrice`, `labor`, `priceQuantity`, `laborQuantity`) are
 * returned as raw formatted display strings (e.g. `"1,767.30"`, `"2.531"`).
 * The caller must strip formatting (currency symbols, commas) before comparing
 * against backend numeric values.
 */
export interface SelectedReplacementCells {
  /** Catalog number, e.g. `"TP7152"`. */
  catalogNumber: string;
  itemDescription: string;
  sizeString: string;
  /** Translated measure-type label shown in the grid cell (e.g. `"Count"`). */
  measureType: string;
  itemType: string;
  manufacturer: string;
  /** Raw formatted price string, e.g. `"1,767.30"` or `"$1,767.30"`. Strip before `Number()`. */
  netPrice: string;
  /** Raw formatted labor string, e.g. `"2.531"`. */
  labor: string;
  priceQuantity: string;
  laborQuantity: string;
}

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
   * All data rows in the **Selected Replacement** grid
   * (`#selectedReplacedItemGrid` — populated when a result row is
   * clicked in the search results). Columns: `catalogNumber`,
   * `itemDescription`, `sizeString`, `measureType`, `itemType`,
   * `manufacturer`, `netPrice`, `labor`, `priceQuantity`, `laborQuantity`.
   * Verified against `takeoff-selected-replacement-item-grid-column-definition.ts`.
   */
  readonly selectedReplacementRows: Locator;

  constructor(page: Page) {
    super(page);
    const host = page.locator("#replaceItemSlider");

    this.openPanel = host.locator("#sidePanel");
    this.providerDropdown = host.locator("ng-select#content-sources");
    this.searchInput = host.locator("#contentSearchInput");
    this.searchButton = host.locator("#btnSearch");
    this.resultRows = host.locator("#results-panel-view .dx-data-row");
    this.replaceItemButton = host.locator("#replaceItemButton");
    this.selectedReplacementRows = host.locator(
      "#selectedReplacedItemGrid .dx-data-row"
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
   * Ensure the provider dropdown is set to `providerName`, opening it
   * and selecting the option if it is not already active.
   *
   * Uses the same pattern as `LibraryTabPage.ensureProvider()`.
   */
  async ensureProvider(providerName: string): Promise<void> {
    const currentValue = await this.providerDropdown
      .locator(".ng-value-container .ng-value")
      .first()
      .innerText()
      .catch(() => "");

    if (currentValue.trim() === providerName) return;

    await this.providerDropdown.locator(".ng-select-container").click();
    const option = this.page
      .getByRole("listbox")
      .getByText(providerName, { exact: true });
    await expect(option, {
      message: `"${providerName}" provider option not found in the Replace panel's #content-sources dropdown.`,
    }).toBeVisible({ timeout: 10_000 });
    await option.click();
    await expect(
      this.providerDropdown.locator(".ng-value-container .ng-value").first(),
      { message: `Provider dropdown did not switch to "${providerName}".` }
    ).toHaveText(providerName, { timeout: 5_000 });
  }

  /**
   * Type `term` into the search input and click the Search button.
   * Waits for the results spinner to clear before returning.
   */
  async search(term: string): Promise<void> {
    await this.searchInput.clear();
    await this.searchInput.fill(term);
    await this.searchButton.click();

    // Wait for the search spinner overlay to disappear
    const spinner = this.page
      .locator("#replaceItemSlider")
      .locator('#searchSpinner [data-test="mep-spinner-background"]');
    await spinner
      .waitFor({ state: "visible", timeout: 5_000 })
      .catch(() => {/* spinner may never appear on instant results */});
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
   * Read the `itemDescription` cell text from the Selected Replacement
   * grid row. Call this AFTER {@link verifySelectedReplacement} so the
   * row is guaranteed to be present.
   *
   * The grid columns are: catalogNumber | itemDescription | size |
   * itemIs | itemType | manufacturer | price | labor | priceUnit | laborUnit
   * (verified against `takeoff-selected-replacement-item-grid-column-definition.ts`).
   *
   * We locate via `aria-colindex="2"` (DevExtreme stamps 1-based
   * `aria-colindex` on every `<td>` in data rows — colindex 2 = the
   * second data column = itemDescription). This is more reliable than
   * `.nth(N)` which counts ALL `<td>` elements including hidden command
   * cells and can shift when the grid has selection/expand columns.
   *
   * @returns The trimmed inner text of the itemDescription cell.
   */
  async readSelectedReplacementDescription(): Promise<string> {
    await expect(this.selectedReplacementRows.first(), {
      message:
        "Selected Replacement grid is empty — call verifySelectedReplacement() first.",
    }).toBeVisible({ timeout: 5_000 });
    // aria-colindex is 1-based: 1=catalogNumber, 2=itemDescription
    const descCell = this.selectedReplacementRows
      .first()
      .locator('td[aria-colindex="2"]');
    await expect(descCell, {
      message:
        "itemDescription cell (aria-colindex=2) not found in " +
        "#selectedReplacedItemGrid row within 10s.",
    }).toBeVisible({ timeout: 10_000 });
    const text = (await descCell.innerText()).trim();
    if (!text) {
      throw new Error(
        "readSelectedReplacementDescription: itemDescription cell " +
          "(aria-colindex=2) in #selectedReplacedItemGrid is empty."
      );
    }
    return text;
  }

  /**
   * Read the text content of **every visible cell** in the Selected Replacement
   * grid row and return it as a {@link SelectedReplacementCells} object.
   *
   * All ten cells are read in parallel via `Promise.all` for speed.
   * Call this after {@link verifySelectedReplacement} so the row is confirmed
   * visible before reading.
   *
   * Because the replace API (`POST .../components/replace`) returns an empty
   * body, this method is the **only reliable source** for the replacement
   * item's catalog attributes before the request fires.
   */
  async readSelectedReplacementCells(): Promise<SelectedReplacementCells> {
    const row = this.selectedReplacementRows.first();
    await expect(row, {
      message:
        "Selected Replacement grid is empty — call verifySelectedReplacement() first.",
    }).toBeVisible({ timeout: 5_000 });

    const cell = (idx: number): Promise<string> =>
      row
        .locator(`td[aria-colindex="${idx}"]`)
        .innerText()
        .then((t) => t.trim());

    const [
      catalogNumber,
      itemDescription,
      sizeString,
      measureType,
      itemType,
      manufacturer,
      netPrice,
      labor,
      priceQuantity,
      laborQuantity,
    ] = await Promise.all([
      cell(1),
      cell(2),
      cell(3),
      cell(4),
      cell(5),
      cell(6),
      cell(7),
      cell(8),
      cell(9),
      cell(10),
    ]);

    return {
      catalogNumber,
      itemDescription,
      sizeString,
      measureType,
      itemType,
      manufacturer,
      netPrice,
      labor,
      priceQuantity,
      laborQuantity,
    };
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
}
