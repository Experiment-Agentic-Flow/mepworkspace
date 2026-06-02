/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { AssemblyTakeoffPanelPage } from "./assembly-takeoff-panel.page";

/**
 * Page Object Model for the **Favourites** tab content within the
 * Estimate detail page (`#favoritesTakeoff` toolbar anchor →
 * `#favoritesTakeoffContainer`).
 *
 * Surface shape (key insight — verified against the failure screenshot
 * for HON-38428 plus the product code):
 *
 *   Unlike the Assemblies / Items tabs, the favourites tab DOES NOT
 *   render a free-text search input. The favourites adapter is
 *   configured with `keywordSearchSupported = false` and
 *   `filterCategoriesSupported = true`, so the unified-search
 *   container hides the search panel entirely and surfaces the
 *   left-side filter tree as a list-picker over the user's favourite
 *   lists (the "favorites lists" the user manages from
 *   My Content → Favorite Lists).
 *
 *   Verified at:
 *     - `libs/shared/content/unified-search/feature/src/lib/`
 *       `container/content-search/content-search.component.ts:69-75`
 *       (`showSearchPanel$` / `showSearchFilterPanel$` map to the
 *       adapter's capability flags).
 *     - The failure screenshot in
 *       `dist/playwright-report/hcui-e2e/data/b791410ee7bba88aed0a3e1f6d592bedccf509ce.png`
 *       which shows the favourites tab live: left tree of lists,
 *       "Select a List" placeholder on the right, Takeoff button
 *       disabled until both a list and an item are picked.
 *
 * Flow (matches HON-38428's 8-step plan after Step 3):
 *   1. {@link selectFavoriteList} — click the row in the left tree
 *      whose visible text is the favourites list name. This fires
 *      the filter-search effect; the right-side `#resultsGrid`
 *      populates with the items in that list.
 *   2. {@link selectFirstResult} — click the first row in
 *      `#resultsGrid`. Fires the selection event that enables the
 *      Takeoff button (`enableAddSearchItemButton$` in the
 *      action-panel template).
 *   3. {@link clickTakeoff} — click `#buttonAddItem`. For an assembly
 *      catalog item this opens `<mep-assembly-takeoff-panel>` — the
 *      same panel the Assemblies tab opens, so we reuse
 *      `AssemblyTakeoffPanelPage` directly.
 *
 * Surface mapping (verified against `libs/`):
 *
 *  - Outer container:               `#favoritesTakeoffContainer`
 *                                   (the container-switcher wrapper)
 *                                   at `libs/hcui/takeoff/estimate/`
 *                                   `feature/src/lib/components/`
 *                                   `takeoff-container-switcher/`
 *                                   `takeoff-container-switcher.component.html:3`.
 *  - Inner host:                    `#favoriteTakeoffContainer`
 *                                   (singular — the inner host
 *                                   rendered by `<mep-favorite-takeoff>`)
 *                                   at `libs/hcui/takeoff/favorites/`
 *                                   `feature/src/lib/container/`
 *                                   `favorite-takeoff-search.component.html:1`.
 *                                   We anchor to the OUTER container
 *                                   because the switcher gates it on
 *                                   `containerType === Favorites` so
 *                                   visibility flips reliably track
 *                                   tab activation.
 *  - Filter tree host:              `#categoryFilters` →
 *                                   `#categoryTreeList`
 *                                   (DevExtreme tree-list rendering
 *                                   the user's favourite lists)
 *  - Filter tree rows:              `.dx-treelist-rowsview .dx-data-row`
 *  - Results grid host:             `#resultsGrid` (DevExtreme data-
 *                                   grid)
 *  - Results rows:                  `.dx-data-row`
 *  - "Select a List" placeholder:   `#begin-your-search`
 *  - Takeoff button:                `#buttonAddItem`
 *
 * Why every locator is scoped to the outer container
 *   The takeoff page renders several `<mep-content-search>` instances
 *   in parallel (one per tab — Items, Assemblies, Favourites, Estimate
 *   Assemblies). They all share the same id pool
 *   (`#categoryTreeList`, `#resultsGrid`, `#buttonAddItem`,
 *   `#begin-your-search`). Scoping every locator to
 *   `#favoritesTakeoffContainer` keeps strict-mode safe and prevents
 *   the test from accidentally driving a sibling search panel.
 *
 * Third-party selector version stamps
 *   DevExtreme internals (`.dx-data-row`, `.dx-treelist-rowsview`,
 *   `.dx-loadpanel`) — verified against `devextreme` 25.2.6 (see
 *   workspace `package.json`). Re-check after any DevExtreme major
 *   bump.
 */
export class FavoritesTabPage extends BasePage {
  /** Outer container wrapping the favourites takeoff panel. */
  readonly container: Locator;

  /**
   * Host div for the favourites left-side filter tree. The filter
   * panel only mounts when the active provider's adapter sets
   * `filterCategoriesSupported = true` — which the favourites adapter
   * does. Used by {@link expectVisible} as the first readiness
   * landmark.
   */
  readonly filterPanel: Locator;

  /** DevExtreme `<dx-tree-list>` host for the favourites list-picker. */
  readonly favoritesTree: Locator;

  /**
   * Visible data rows in the favourites list-picker tree. Scoped to
   * `.dx-treelist-rowsview` to skip header rows, and to `.dx-data-row`
   * to exclude DevExtreme's `.dx-freespace-row` viewport-flusher
   * entries. Same pattern `AssembliesTabPage.drilldownRows` uses.
   */
  readonly favoritesTreeRows: Locator;

  /** Results panel container — wraps the DevExtreme search-results grid. */
  readonly resultsPanel: Locator;

  /** DevExtreme grid host that renders the items in the picked list. */
  readonly resultsGrid: Locator;

  /** All result rows in the search-results grid. */
  readonly resultRows: Locator;

  /**
   * "Select a List" placeholder shown by the results grid until the
   * user picks a list from the filter tree. We assert this is HIDDEN
   * after {@link selectFavoriteList} to confirm the click landed on a
   * real list (a no-op click on a header row would leave it visible).
   */
  readonly selectListPlaceholder: Locator;

  /**
   * Primary action button in the action panel (`#buttonAddItem`). The
   * visible label is "Takeoff" on this surface; we locate by id rather
   * than name so the test does not break on locale change.
   *
   * Disabled until a row is selected (gated by
   * `enableAddSearchItemButton$` in the action-panel template).
   */
  readonly takeoffButton: Locator;

  constructor(page: Page) {
    super(page);
    this.container = page.locator("#favoritesTakeoffContainer");

    this.filterPanel = this.container.locator("#categoryFilters");
    this.favoritesTree = this.filterPanel.locator("#categoryTreeList");
    this.favoritesTreeRows = this.favoritesTree.locator(
      ".dx-treelist-rowsview .dx-data-row"
    );

    this.resultsPanel = this.container.locator("#results-panel-view");
    this.resultsGrid = this.container.locator("#resultsGrid");
    this.resultRows = this.resultsGrid.locator(".dx-data-row");
    this.selectListPlaceholder = this.container.locator("#begin-your-search");

    this.takeoffButton = this.container.locator("#buttonAddItem");
  }

  /**
   * `goto()` is intentionally unsupported — the tab is only reachable
   * via `EstimatePage.openFavouritesTab()` after an estimate is loaded.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "FavoritesTabPage is not reachable via direct navigation. " +
        "Open via EstimatePage.openFavouritesTab()."
    );
  }

  /**
   * Wait for the tab content to be ready for interaction.
   *
   * Two-stage probe:
   *   1. The outer container must be visible — confirms the
   *      container-switcher flipped to `containerType.Favorites`.
   *      This is the gate that the previous (incorrectly modelled)
   *      revision of this POM tripped on, because it waited for a
   *      search input that the favourites tab does not render.
   *   2. At least one row in the favourites tree must be visible —
   *      confirms the favourites adapter's `loadFilterCategories`
   *      effect resolved (the user has at least one list, which is
   *      always true since the platform seeds `Trimble
   *      Recommendations - Electrical` and `Trimble Recommendations
   *      - Mechanical` rows for every user).
   *
   * 30 s timeout matches the established pattern for grid-render
   * waits in this codebase (`EstimateAssembliesTabPage.expectVisible`
   * uses the same budget for the same reason — Stage latency can run
   * past the global 10 s `actionTimeout`).
   */
  async expectVisible(): Promise<void> {
    await this.container.waitFor({ state: "visible", timeout: 30_000 });
    await expect(this.favoritesTreeRows.first(), {
      message:
        "Favourites filter tree rendered zero rows. The favourites " +
        "provider's `loadFilterCategories` adapter call may have failed " +
        "or timed out — every user has at least two seeded rows " +
        "(`Trimble Recommendations - Electrical`, `Trimble " +
        "Recommendations - Mechanical`) so an empty tree always " +
        "indicates a load failure, not a clean account.",
    }).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Click the favourite list with the given visible description in
   * the left tree, and wait for the right-side results grid to
   * populate with that list's items.
   *
   * Why text matching rather than a stable attribute
   *   The favourites tree's cell template renders the list name as
   *   `{{ cell.data.filterHeading }}` — a free text node, not an
   *   attribute. The `data-test-description` attribute IS set on
   *   the selected-row check icon, but only AFTER the row has been
   *   selected, so we cannot use it to find the row pre-click. The
   *   sibling `manage-content-list` tree (My Content → Favorite
   *   Lists) does set `data-test-description` unconditionally on
   *   every cell, but that tree is the My Content panel — NOT the
   *   takeoff tab. The takeoff tab uses `SearchFilterTreeComponent`
   *   which does not attach the attribute to unselected rows.
   *   Verified at `libs/shared/content/unified-search/ui/src/lib/`
   *   `default-components/search-filter-tree/`
   *   `search-filter-tree.component.html:38-54`.
   *
   * Why anchored-regex matching (NOT plain `hasText`, NOT
   * `getByText(..., { exact: true })`)
   *   The favourites tree shows BOTH the user's own lists AND the
   *   platform-seeded "Trimble Recommendations - Electrical/Mechanical"
   *   parent rows. `filter({ hasText: X })` with a plain string is
   *   substring + case-insensitive, so a future user list named
   *   e.g. `FavouriteList-mqzpzqys-d94f-Extended` would substring-
   *   match a spec looking for `FavouriteList-mqzpzqys-d94f` and
   *   `.first()` would silently grab the longer row. The unique
   *   random suffix makes the practical collision risk negligible —
   *   but per the four-lens prompt's Lens 1, "documenting a known
   *   defect without removing it ships the defect with a
   *   more-trusted veneer", so we close it structurally.
   *
   *   The structural fix is `filter({ hasText: /^\s*X\s*$/ })` —
   *   anchored regex matches the row's `textContent` exactly (with
   *   whitespace tolerance for DevExtreme's expand-spacer / cell-
   *   template padding). We deliberately avoid
   *   `getByText(listDescription, { exact: true })` even though
   *   that reads more cleanly — the `selectedListCheckMarkCellTemplate`
   *   template at `libs/shared/content/unified-search/ui/src/lib/`
   *   `default-components/search-filter-tree/`
   *   `search-filter-tree.component.html:38-54` wraps the visible
   *   text in TWO nested `<div>`s (outer with the highlighting
   *   ngClass, inner with the actual `{{ filterHeading }}` interp),
   *   and Playwright's `getByText` with `{ exact: true }` did not
   *   resolve a match against either wrapper on the live DOM
   *   (empirically reproduced — the locator returned zero
   *   matches even though the row was visible on screen). The
   *   regex on the row textContent sidesteps the wrapper question
   *   entirely.
   *
   * Readiness signals after the click
   *   - The "Select a List" placeholder (`#begin-your-search`)
   *     must hide. This is the post-click gate that this list HAD
   *     items — the placeholder stays visible only when no list is
   *     selected, so its retraction means the list-pick effect
   *     reached the results-panel side.
   *   - At least one row in `#resultsGrid` must materialise. If the
   *     list was empty (which shouldn't happen for HON-38428 since
   *     beforeEach explicitly adds an item), this would surface as
   *     a deterministic timeout with the message below, not a
   *     mysterious "no results" downstream.
   */
  async selectFavoriteList(listDescription: string): Promise<void> {
    // Escape regex metacharacters in the description before injecting
    // into the anchored pattern. The current contract is
    // `FavouriteList-<runId>` (alphanumeric + hyphen) which contains
    // no regex specials, but a future caller passing a description
    // with `.`, `(`, `?`, etc. would otherwise silently match
    // something other than what they intended.
    const escaped = listDescription.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const exactRowText = new RegExp(`^\\s*${escaped}\\s*$`);
    const row = this.favoritesTreeRows
      .filter({ hasText: exactRowText })
      .first();
    await expect(row, {
      message:
        `[FavoritesTabPage.selectFavoriteList] Could not find a tree row ` +
        `with text "${listDescription}". The favourites list may not have ` +
        `surfaced in the user's tree — check that it was created with both ` +
        `the \`Estimating:Favorites\` and the user's region categories on ` +
        `\`POST /contentlist/lists\` (the favourites search adapter filters ` +
        `by that exact pair), and that the tree had time to refresh after ` +
        `the create. If the list IS there but the row hasn't materialised, ` +
        `extend the timeout below; otherwise inspect the network log for ` +
        `the favourites adapter's filter-categories request.`,
    }).toBeVisible({ timeout: 15_000 });

    await row.scrollIntoViewIfNeeded();
    await row.click();

    // The placeholder retracts the moment the list-pick effect lands
    // on the results-panel side. We assert hidden FIRST so a stale
    // results grid from a previous test in the worker cannot satisfy
    // the row-existence gate below before the new render kicks in.
    await expect(this.selectListPlaceholder, {
      message:
        `[FavoritesTabPage.selectFavoriteList] "Select a List" placeholder ` +
        `did not retract after clicking "${listDescription}". The click may ` +
        `have landed on a parent/seeded group row rather than a leaf list. ` +
        `Inspect the tree to confirm the row is a leaf (no expand chevron) ` +
        `before the click.`,
    }).toBeHidden({ timeout: 30_000 });

    await expect(this.resultRows.first(), {
      message:
        `[FavoritesTabPage.selectFavoriteList] Picked list "${listDescription}" ` +
        `but the results grid never rendered any rows. The list is likely ` +
        `empty — confirm beforeEach added an assembly to it (the ` +
        `favourites client's \`addAssemblyByDescription\` resolves the ` +
        `assembly's Topaz id and POSTs to ` +
        `\`/contentlist/lists/{listId}/items\`; check the network log if ` +
        `the assertion times out).`,
    }).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Click the first row of the search results.
   *
   * Mirrors `AssembliesTabPage.selectFirstResult` — same single-select
   * click-to-select mechanics, same `enableAddSearchItemButton$` gate
   * on the Takeoff button.
   */
  async selectFirstResult(): Promise<void> {
    const firstRow = this.resultRows.first();
    await expect(firstRow, {
      message:
        "[FavoritesTabPage.selectFirstResult] No favourites results rendered. " +
        "Did the caller forget to invoke `selectFavoriteList(listDescription)` " +
        "first? The results grid stays empty (with the `Select a List` " +
        "placeholder visible) until a list is picked.",
    }).toBeVisible({ timeout: 15_000 });

    // DevExtreme grid resiliency: wait for the LoadPanel overlay to
    // detach before clicking, so the click is not swallowed by the
    // in-flight render. Scoped to `this.resultsPanel` so the wait
    // does not see another grid's overlay on the same page.
    await expect(
      this.resultsPanel.locator(".dx-loadpanel").first()
    ).not.toBeVisible({ timeout: 15_000 });

    await firstRow.scrollIntoViewIfNeeded();
    await firstRow.click();

    // The action-panel's Takeoff button only enables after the
    // results-panel's selection event fires. Wait for that signal so
    // callers can immediately click without a follow-on race.
    await expect(this.takeoffButton).toBeEnabled({ timeout: 10_000 });
  }

  /**
   * Click the Takeoff button and return the assembly takeoff panel
   * POM whose readiness probe has already resolved.
   *
   * The favourites takeoff routes ASSEMBLY items into the same
   * `<mep-assembly-takeoff-panel>` (`#assemblyTakeoffPanel`) the
   * Assemblies tab uses — verified at
   * `libs/hcui/takeoff/favorites/feature/src/lib/container/`
   * `favorite-takeoff-search.component.ts:48-67`
   * (the `Catalog.Assemblies` / `Catalog.AssemblyLibrary` switch arms
   * both surface `<mep-assembly-takeoff-panel>`). We therefore reuse
   * `AssemblyTakeoffPanelPage` here — its `expectVisible` is the
   * canonical readiness gate.
   *
   * If a future favourites scenario takes off a non-assembly catalog
   * (Items / Custom Library favourite), a new helper here can return
   * a different POM type based on the row's source — but until then
   * the panel-type is hard-coded to the assembly panel.
   */
  async clickTakeoff(): Promise<AssemblyTakeoffPanelPage> {
    await this.takeoffButton.click();
    const panel = new AssemblyTakeoffPanelPage(this.page);
    await panel.expectVisible();
    return panel;
  }
}
