/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { AssemblyTakeoffPanelPage } from "./assembly-takeoff-panel.page";
import { LibraryTakeoffPanelPage } from "./library-takeoff-panel.page";

/**
 * Canonical source-cell strings rendered by the favourites results
 * grid. Verified against
 * `libs/shared/estimating/content-provider/favorite-lists/feature/src/`
 * `lib/search-config/columns/column.factory.ts:51-56` ? the column's
 * `calculateDisplayValue` translates the row's `Catalog` enum value
 * through Transloco. The two HON-38431 paths both materialise into
 * one of these strings; any other value indicates an unhandled catalog
 * (e.g. `Catalog.Luckins` for UK licenses) and the helper throws so
 * the test surfaces the unexpected state rather than silently
 * mis-routing the takeoff click.
 */
export const FAVORITES_SOURCE_TRIMBLE_ASSEMBLIES = "Trimble Assemblies";
export const FAVORITES_SOURCE_TRADE_SERVICE = "Trade Service";
/**
 * Raw Catalog enum value that COULD appear if a Favourites item was pinned
 * via a third-party tool or an older API call using `source: "TradeService"`.
 * Items pinned by the current `addTradeServiceItemById` implementation use
 * `source: "TopazComponent"` (which the Transloco column factory translates
 * to `FAVORITES_SOURCE_TRADE_SERVICE`). This fallback is retained so that
 * `getFirstResultRowSource` remains resilient to legacy data or future
 * catalog-key changes, but it is not exercised by any current test.
 */
const FAVORITES_SOURCE_TRADE_SERVICE_RAW = "TradeService";

/**
 * Discriminator returned by {@link FavoritesTabPage.getFirstResultRowSource}.
 * Used by HON-38431 to branch the takeoff panel type after the
 * drilldown's leaf click. The discriminator deliberately mirrors the
 * Catalog-enum shape rather than the translated cell string so callers
 * cannot accidentally do equality against a locale-variant text.
 */
export type FavoritesResultSource = "TrimbleAssemblies" | "TradeService";

/**
 * Page Object Model for the **Favourites** tab content within the
 * Estimate detail page (`#favoritesTakeoff` toolbar anchor ???
 * `#favoritesTakeoffContainer`).
 *
 * Surface shape (key insight ??? verified against the failure screenshot
 * for HON-38428 plus the product code):
 *
 *   Unlike the Assemblies / Items tabs, the favourites tab DOES NOT
 *   render a free-text search input. The favourites adapter is
 *   configured with `keywordSearchSupported = false` and
 *   `filterCategoriesSupported = true`, so the unified-search
 *   container hides the search panel entirely and surfaces the
 *   left-side filter tree as a list-picker over the user's favourite
 *   lists (the "favorites lists" the user manages from
 *   My Content ??? Favorite Lists).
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
 *   1. {@link selectFavoriteList} ??? click the row in the left tree
 *      whose visible text is the favourites list name. This fires
 *      the filter-search effect; the right-side `#resultsGrid`
 *      populates with the items in that list.
 *   2. {@link selectFirstResult} ??? click the first row in
 *      `#resultsGrid`. Fires the selection event that enables the
 *      Takeoff button (`enableAddSearchItemButton$` in the
 *      action-panel template).
 *   3. {@link clickTakeoff} ??? click `#buttonAddItem`. For an assembly
 *      catalog item this opens `<mep-assembly-takeoff-panel>` ??? the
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
 *                                   (singular ??? the inner host
 *                                   rendered by `<mep-favorite-takeoff>`)
 *                                   at `libs/hcui/takeoff/favorites/`
 *                                   `feature/src/lib/container/`
 *                                   `favorite-takeoff-search.component.html:1`.
 *                                   We anchor to the OUTER container
 *                                   because the switcher gates it on
 *                                   `containerType === Favorites` so
 *                                   visibility flips reliably track
 *                                   tab activation.
 *  - Filter tree host:              `#categoryFilters` ???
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
 *   in parallel (one per tab ??? Items, Assemblies, Favourites, Estimate
 *   Assemblies). They all share the same id pool
 *   (`#categoryTreeList`, `#resultsGrid`, `#buttonAddItem`,
 *   `#begin-your-search`). Scoping every locator to
 *   `#favoritesTakeoffContainer` keeps strict-mode safe and prevents
 *   the test from accidentally driving a sibling search panel.
 *
 * Third-party selector version stamps
 *   DevExtreme internals (`.dx-data-row`, `.dx-treelist-rowsview`,
 *   `.dx-loadpanel`) ??? verified against `devextreme` 25.2.6 (see
 *   workspace `package.json`). Re-check after any DevExtreme major
 *   bump.
 */
export class FavoritesTabPage extends BasePage {
  /** Outer container wrapping the favourites takeoff panel. */
  readonly container: Locator;

  /**
   * Host div for the favourites left-side filter tree. The filter
   * panel only mounts when the active provider's adapter sets
   * `filterCategoriesSupported = true` ??? which the favourites adapter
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

  /** Results panel container ??? wraps the DevExtreme search-results grid. */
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
   * `goto()` is intentionally unsupported ??? the tab is only reachable
   * via `EstimatePage.openFavouritesTab()` after an estimate is loaded.
   *
   * @throws {Error} Always ??? enforces the navigation contract at runtime.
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
   *   1. The outer container must be visible ??? confirms the
   *      container-switcher flipped to `containerType.Favorites`.
   *      This is the gate that the previous (incorrectly modelled)
   *      revision of this POM tripped on, because it waited for a
   *      search input that the favourites tab does not render.
   *   2. At least one row in the favourites tree must be visible ???
   *      confirms the favourites adapter's `loadFilterCategories`
   *      effect resolved (the user has at least one list, which is
   *      always true since the platform seeds `Trimble
   *      Recommendations - Electrical` and `Trimble Recommendations
   *      - Mechanical` rows for every user).
   *
   * 30 s timeout matches the established pattern for grid-render
   * waits in this codebase (`EstimateAssembliesTabPage.expectVisible`
   * uses the same budget for the same reason ??? Stage latency can run
   * past the global 10 s `actionTimeout`).
   */
  async expectVisible(): Promise<void> {
    await this.container.waitFor({ state: "visible", timeout: 30_000 });
    await expect(this.favoritesTreeRows.first(), {
      message:
        "Favourites filter tree rendered zero rows. The favourites " +
        "provider's `loadFilterCategories` adapter call may have failed " +
        "or timed out ??? every user has at least two seeded rows " +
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
   *   `{{ cell.data.filterHeading }}` ??? a free text node, not an
   *   attribute. The `data-test-description` attribute IS set on
   *   the selected-row check icon, but only AFTER the row has been
   *   selected, so we cannot use it to find the row pre-click. The
   *   sibling `manage-content-list` tree (My Content ??? Favorite
   *   Lists) does set `data-test-description` unconditionally on
   *   every cell, but that tree is the My Content panel ??? NOT the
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
   *   random suffix makes the practical collision risk negligible ???
   *   but per the four-lens prompt's Lens 1, "documenting a known
   *   defect without removing it ships the defect with a
   *   more-trusted veneer", so we close it structurally.
   *
   *   The structural fix is `filter({ hasText: /^\s*X\s*$/ })` ???
   *   anchored regex matches the row's `textContent` exactly (with
   *   whitespace tolerance for DevExtreme's expand-spacer / cell-
   *   template padding). We deliberately avoid
   *   `getByText(listDescription, { exact: true })` even though
   *   that reads more cleanly ??? the `selectedListCheckMarkCellTemplate`
   *   template at `libs/shared/content/unified-search/ui/src/lib/`
   *   `default-components/search-filter-tree/`
   *   `search-filter-tree.component.html:38-54` wraps the visible
   *   text in TWO nested `<div>`s (outer with the highlighting
   *   ngClass, inner with the actual `{{ filterHeading }}` interp),
   *   and Playwright's `getByText` with `{ exact: true }` did not
   *   resolve a match against either wrapper on the live DOM
   *   (empirically reproduced ??? the locator returned zero
   *   matches even though the row was visible on screen). The
   *   regex on the row textContent sidesteps the wrapper question
   *   entirely.
   *
   * Readiness signals after the click
   *   - The "Select a List" placeholder (`#begin-your-search`)
   *     must hide. This is the post-click gate that this list HAD
   *     items ??? the placeholder stays visible only when no list is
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
        `surfaced in the user's tree ??? check that it was created with both ` +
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
        `empty ??? confirm beforeEach added an assembly to it (the ` +
        `favourites client's \`addAssemblyByDescription\` resolves the ` +
        `assembly's Topaz id and POSTs to ` +
        `\`/contentlist/lists/{listId}/items\`; check the network log if ` +
        `the assertion times out).`,
    }).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Click the first row of the search results.
   *
   * Mirrors `AssembliesTabPage.selectFirstResult` ??? same single-select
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
   * Assemblies tab uses ??? verified at
   * `libs/hcui/takeoff/favorites/feature/src/lib/container/`
   * `favorite-takeoff-search.component.ts:48-67`
   * (the `Catalog.Assemblies` / `Catalog.AssemblyLibrary` switch arms
   * both surface `<mep-assembly-takeoff-panel>`). We therefore reuse
   * `AssemblyTakeoffPanelPage` here ??? its `expectVisible` is the
   * canonical readiness gate.
   *
   * If a future favourites scenario takes off a non-assembly catalog
   * (Items / Custom Library favourite), a new helper here can return
   * a different POM type based on the row's source ??? but until then
   * the panel-type is hard-coded to the assembly panel.
   */
  async clickTakeoff(): Promise<AssemblyTakeoffPanelPage> {
    const panel = new AssemblyTakeoffPanelPage(this.page);

    // On the graphical-takeoff route, selecting a result row can trigger
    // <mep-assembly-takeoff-panel> (the HOST element) to mount and display a
    // full-screen spinner BEFORE #assemblyTakeoffPanel (the inner container)
    // is in the DOM. Clicking the Takeoff button while the spinner intercepts
    // pointer events causes a "Click Intercepted" crash.
    //
    // Two timing races existed in the previous implementation:
    //   Race 1: A hardcoded 2 s waitFor window for the spinner was too
    //     narrow for slow CI workers — if the spinner appeared at 2.1 s the
    //     code would fall through and click the Takeoff button at the exact
    //     moment the spinner intercepted it.
    //   Race 2: panelHost.isVisible() was a single DOM snapshot with no
    //     retry — a panel mid-transition returned false incorrectly.
    //
    // Fix: Playwright's .or() combinator watches BOTH the panel host AND the
    // spinner simultaneously with active retrying, so mid-transition renders
    // are handled correctly and slow CI workers get a full 5 s window.
    const panelSpinner = this.page.locator(
      'mep-assembly-takeoff-panel [data-test="mep-spinner-background"]'
    );
    const panelHost = this.page.locator("mep-assembly-takeoff-panel");

    const autoOpened = await panelHost
      .or(panelSpinner)
      .waitFor({ state: "visible", timeout: 5_000 })
      .then(() => true)
      .catch(() => false);

    if (autoOpened) {
      // Always wait for any in-flight spinner to retract. If the panel
      // opened with cached content and emitted no spinner, toBeHidden()
      // resolves on the first poll without delay.
      await expect(panelSpinner).toBeHidden({ timeout: 30_000 });
      await panel.expectVisible();
      return panel;
    }

    // Normal path: panel was not auto-opened — click the Takeoff button.
    await this.takeoffButton.click();
    await panel.expectVisible();
    return panel;
  }

  /**
   * Click the Takeoff button and return the **Library** takeoff panel
   * POM whose readiness probe has already resolved. Used by HON-38431
   * when the drilldown's first leaf surfaces a non-assembly catalog
   * row (Trade Service today; Item Library / BuildingData in future).
   *
   * Verified against
   * `libs/hcui/takeoff/favorites/feature/src/lib/container/`
   * `favorite-takeoff-search.component.ts:48-67` ? the `default`
   * branch of `onTakeoffClicked` mounts
   * `<mep-library-takeoff-panel>` for every catalog except
   * `Assemblies` / `AssemblyLibrary` (asserted up the
   * `clickTakeoff` chain) and `Luckins` (a UK-license error path
   * that this helper deliberately does NOT handle ? callers
   * should pre-filter via {@link getFirstResultRowSource} so an
   * unhandled `Luckins` row is surfaced as a clear pre-condition
   * failure rather than a silent panel mismatch).
   *
   * Why a sibling method instead of overloading `clickTakeoff`
   *   Splitting the panel-type into two helper signatures keeps
   *   the return type concrete (`AssemblyTakeoffPanelPage` vs
   *   `LibraryTakeoffPanelPage`) rather than forcing every caller
   *   to narrow a union. HON-38428 commits exclusively against
   *   the assembly panel and would carry an unnecessary narrowing
   *   step if the signature became polymorphic.
   */
  async clickTakeoffAsLibraryItem(): Promise<LibraryTakeoffPanelPage> {
    await this.takeoffButton.click();
    const panel = new LibraryTakeoffPanelPage(this.page);
    await panel.expectVisible();
    return panel;
  }

  /**
   * Walk the filter tree along the "always first child" path,
   * **starting from the named root**, and click the first leaf
   * encountered. After the leaf click, the right-side `#resultsGrid`
   * populates via the same `pagedSearch$` effect that the user-list
   * `selectFavoriteList` click uses, so callers can immediately
   * chain {@link selectFirstResult} ? {@link clickTakeoff} or
   * {@link clickTakeoffAsLibraryItem}.
   *
   * Why we anchor the walker to a named root rather than starting
   * at cursor=0
   *   The favourites tree renders BOTH user-owned lists AND the two
   *   platform-seeded recommendations roots (`Trimble Recommendations
   *   - Electrical` / `- Mechanical`). User-owned lists are LEAVES
   *   at depth 1 (no children, `aria-expanded` absent) while the
   *   seeded recommendations roots are CONTAINERS at depth 1
   *   (`aria-expanded` present, children load lazily on expand).
   *   A na�ve `cursor=0` walker on an account with user-owned lists
   *   above the seeded roots would click the wrong row entirely.
   *   Anchoring on the exact root name removes that ambiguity.
   *
   * Algorithm (mirrors `AssembliesTabPage.drillToFirstLeaf` exactly ?
   * see that POM for the full WAI-ARIA + virtualization rationale)
   *   1. Locate the row whose visible text matches `rootName` and
   *      determine its DOM-relative cursor position.
   *   2. Confirm `aria-expanded` is non-null on that row ? i.e. the
   *      named root really is a container. A null value means the
   *      caller passed a user-owned (leaf) list name; throw with a
   *      diagnostic so the test surfaces the misuse instead of
   *      mis-driving the takeoff.
   *   3. Walker step:
   *        - `aria-expanded` null   ? LEAF. Click, wait for the
   *          `#begin-your-search` placeholder to hide and at least
   *          one row to render in `#resultsGrid`. Return the leaf's
   *          textContent (trimmed).
   *        - `aria-expanded="false"` ? container, collapsed. Click,
   *          poll until `aria-expanded` flips to `"true"`, then
   *          poll until `nth(cursor+1).aria-level` equals
   *          `parentLevel + 1` (the lazy-loaded first child).
   *        - `aria-expanded="true"`  ? container, already expanded.
   *          Don't click (would collapse). Same `aria-level` poll
   *          handles the initial-render-from-cache race.
   *   4. Advance cursor by 1 and repeat.
   *
   * Safety cap
   *   Bounded to 20 cursor advances. A real Trimble Recommendations
   *   tree is 3?4 levels deep; 20 covers any plausible reorg with
   *   headroom and surfaces a clear error rather than hanging the
   *   test if the walker ever loops.
   *
   * DOM-cursor vs aria-rowindex
   *   The walker uses `favoritesTreeRows.nth(cursor)` (DOM-relative,
   *   0-based) rather than DevExtreme's `aria-rowindex` (logical,
   *   1-based). Virtualization could in principle cause divergence,
   *   but the favourites tree on a typical account is small enough
   *   (? ~20 rows when fully expanded) that DevExtreme's TreeList
   *   does NOT virtualize ? every rendered row is in the DOM and
   *   `nth(i)` maps 1:1 to logical index. If a future scenario
   *   ever drives this method against a very large favourites
   *   tree, the cursor should be re-computed from `aria-rowindex`
   *   at each iteration (read the parent's rowindex AND the first
   *   visible row's rowindex, subtract to derive the DOM offset).
   *
   * @param rootName - Exact textContent of the row at depth 1 to
   *   anchor the walker on. Whitespace-tolerant (anchored regex,
   *   matches the same shape `selectFavoriteList` uses).
   * @returns The trimmed textContent of the leaf row that was
   *   clicked. The caller typically passes this through to the
   *   audit-trail row lookup so the test never hardcodes a leaf
   *   description.
   */
  async drillToFirstLeafFromRoot(rootName: string): Promise<string> {
    // Same regex-escape pattern as `selectFavoriteList` ? the
    // current contract is alphanumeric + space + hyphen, but
    // future names with `.`, `(`, `?` etc. must not silently
    // mis-match.
    const escaped = rootName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const exactRowText = new RegExp(`^\\s*${escaped}\\s*$`);
    const rootRow = this.favoritesTreeRows
      .filter({ hasText: exactRowText })
      .first();
    await expect(rootRow, {
      message:
        `[FavoritesTabPage.drillToFirstLeafFromRoot] Could not find a tree ` +
        `row whose textContent is exactly "${rootName}". The platform-seeded ` +
        `recommendations roots ("Trimble Recommendations - Electrical" / ` +
        `"Trimble Recommendations - Mechanical") should be present on every ` +
        `account. If this assertion fails, check the user's region/industry ` +
        `pairing ? the seeded roots are filtered by the favourites adapter's ` +
        `category contract and may not surface for non-Electrical / ` +
        `non-Mechanical users.`,
    }).toBeVisible({ timeout: 15_000 });

    await rootRow.scrollIntoViewIfNeeded();

    // Determine the root's DOM-relative cursor position. Read once
    // here at the start; the walker advances by 1 each iteration
    // and we don't re-find the cursor mid-walk. See the JSDoc note
    // on "DOM-cursor vs aria-rowindex" for why this works for the
    // small favourites tree.
    let cursor = await this.favoritesTreeRows.evaluateAll(
      (rows, target) =>
        rows.findIndex(
          (r) => (r.textContent ?? "").trim() === (target as string)
        ),
      rootName
    );
    if (cursor < 0) {
      throw new Error(
        `[FavoritesTabPage.drillToFirstLeafFromRoot] Found the root row via ` +
          `the locator filter, but its DOM-relative cursor position could ` +
          `not be determined via evaluateAll. The two reads happened against ` +
          `different DOM snapshots ? likely a transient TreeList re-render. ` +
          `Re-run; if persistent, replace the evaluateAll cursor-discovery ` +
          `with a polled read.`
      );
    }

    const rootAriaExpanded = await rootRow.getAttribute("aria-expanded");
    if (rootAriaExpanded === null) {
      throw new Error(
        `[FavoritesTabPage.drillToFirstLeafFromRoot] Row "${rootName}" is a ` +
          `LEAF (aria-expanded attribute absent), not a container. This helper ` +
          `is meant for the platform-seeded recommendations roots which are ` +
          `always containers. Did the caller pass a user-owned list name? Use ` +
          `\`selectFavoriteList\` for user-owned (leaf) lists.`
      );
    }

    const MAX_ADVANCES = 20;
    for (let step = 0; step < MAX_ADVANCES; step++) {
      const rowCount = await this.favoritesTreeRows.count();
      if (cursor >= rowCount) {
        throw new Error(
          `[FavoritesTabPage.drillToFirstLeafFromRoot] Walker advanced past ` +
            `the last visible row (cursor=${cursor}, rows=${rowCount}) without ` +
            `reaching a leaf. Likely cause: a container expansion produced no ` +
            `children (empty category), or the lazy-load effect ` +
            `(SearchFilterEffects.beginLoadChildrenForCategory$) failed ` +
            `silently. Inspect the network tab for the filter adapter's ` +
            `child-categories request.`
        );
      }

      const currentRow = this.favoritesTreeRows.nth(cursor);

      // State detection via `aria-expanded` ? see
      // `AssembliesTabPage.drillToFirstLeaf` for the WAI-ARIA-vs-CSS-class
      // rationale (CSS classes proved unreliable; aria-expanded is
      // authoritative).
      const ariaExpanded = await currentRow.getAttribute("aria-expanded");

      if (ariaExpanded === null) {
        // LEAF. Click to fire the `filterSearch` action ? same effect
        // that `selectFavoriteList`'s click fires for user-owned lists.
        const leafText = ((await currentRow.textContent()) ?? "").trim();
        await currentRow.scrollIntoViewIfNeeded();
        await currentRow.click();

        // Mirror `selectFavoriteList`'s post-click readiness gates so
        // callers can immediately chain `selectFirstResult`:
        //   1. The "Select a List" placeholder retracts (signals the
        //      list-pick effect landed on the results-panel side).
        //   2. At least one row materialises in `#resultsGrid`.
        await expect(this.selectListPlaceholder, {
          message:
            `[FavoritesTabPage.drillToFirstLeafFromRoot] Clicked leaf ` +
            `"${leafText}" but the "Select a List" placeholder did not ` +
            `retract. The leaf may not have fired the \`filterSearch\` ` +
            `action ? confirm the row is actually a leaf (aria-expanded ` +
            `should be absent) and not a container whose lazy-load hasn't ` +
            `triggered yet.`,
        }).toBeHidden({ timeout: 30_000 });

        await expect(this.resultRows.first(), {
          message:
            `[FavoritesTabPage.drillToFirstLeafFromRoot] Leaf click on ` +
            `"${leafText}" did not populate the results grid. The leaf may ` +
            `have zero items for the seeded estimate's region/license ` +
            `combination, or the \`filterSearch\` action failed upstream. ` +
            `Inspect the network tab for the paged search request that ` +
            `fires from \`SearchEffects.pagedSearch$\`.`,
        }).toBeVisible({ timeout: 30_000 });

        return leafText;
      }

      if (ariaExpanded === "false") {
        const parentLevel = await currentRow.getAttribute("aria-level");
        await currentRow.scrollIntoViewIfNeeded();
        await currentRow.click();
        await expect
          .poll(async () => currentRow.getAttribute("aria-expanded"), {
            timeout: 15_000,
            message:
              "[FavoritesTabPage.drillToFirstLeafFromRoot] Container click " +
              "did not flip `aria-expanded` from false ? true. The lazy-load " +
              "effect (SearchFilterEffects.beginLoadChildrenForCategory$) " +
              "may have failed silently, or the category genuinely has no " +
              "children. The walker treats either as fatal because there " +
              "is no first-child to advance into.",
          })
          .toBe("true");

        // Wait for the first child to materialise at aria-level + 1.
        // See `AssembliesTabPage.drillToFirstLeaf` for why this is a
        // separate poll from the aria-expanded flip (aria-expanded
        // flips synchronously; children lazy-load via NgRx effect).
        const expectedChildLevel =
          parentLevel !== null ? String(Number(parentLevel) + 1) : null;
        if (expectedChildLevel !== null) {
          await expect
            .poll(
              async () =>
                this.favoritesTreeRows
                  .nth(cursor + 1)
                  .getAttribute("aria-level"),
              {
                timeout: 10_000,
                message:
                  `[FavoritesTabPage.drillToFirstLeafFromRoot] Container at ` +
                  `cursor=${cursor} (aria-level=${parentLevel}) expanded but ` +
                  `its first child never appeared at ` +
                  `aria-level=${expectedChildLevel}. The lazy-load effect ` +
                  `(SearchFilterEffects.beginLoadChildrenForCategory$) may ` +
                  `have failed or the category genuinely has no children. ` +
                  `Inspect the network tab for the filter adapter's ` +
                  `child-categories request.`,
              }
            )
            .toBe(expectedChildLevel);
        }
      } else {
        // ariaExpanded === "true" ? already expanded. Don't click
        // (would collapse). Still wait for the first child to be in
        // DOM ? see `AssembliesTabPage.drillToFirstLeaf` for the
        // cached-restore race rationale.
        const parentLevel = await currentRow.getAttribute("aria-level");
        const expectedChildLevel =
          parentLevel !== null ? String(Number(parentLevel) + 1) : null;
        if (expectedChildLevel !== null) {
          await expect
            .poll(
              async () =>
                this.favoritesTreeRows
                  .nth(cursor + 1)
                  .getAttribute("aria-level"),
              {
                timeout: 10_000,
                message:
                  `[FavoritesTabPage.drillToFirstLeafFromRoot] Already-` +
                  `expanded container at cursor=${cursor} (aria-level=` +
                  `${parentLevel}) advanced without its first child appearing ` +
                  `at aria-level=${expectedChildLevel}. The lazy-load effect ` +
                  `may still be in flight; check the network tab for the ` +
                  `filter adapter's child-categories request.`,
              }
            )
            .toBe(expectedChildLevel);
        }
      }

      cursor += 1;
    }

    throw new Error(
      `[FavoritesTabPage.drillToFirstLeafFromRoot] Walker exceeded ` +
        `MAX_ADVANCES=${MAX_ADVANCES} without reaching a leaf. The seeded ` +
        `recommendations tree should never be this deep ? likely a ` +
        `regression where a container's first-child is itself a container ` +
        `whose lazy-load fails, causing the walker to loop on the same ` +
        `aria-level. Capture the tree's DOM snapshot from the test ` +
        `artifacts to diagnose.`
    );
  }

  /**
   * Read the `Source` cell of the first row in the results grid and
   * return the takeoff-discriminator. Used by HON-38431 to branch the
   * panel type after Takeoff.
   *
   * Implementation
   *   Reads `data-test-field="source"` on the first row ? verified
   *   against `libs/shared/estimating/content-provider/favorite-lists/`
   *   `feature/src/lib/search-config/columns/column.factory.ts:51`
   *   (column `dataField: 'source'`) and the `mep-grid` cell template
   *   which stamps `data-test-field` from the column's `dataField`
   *   (verified at `libs/shared/user-interface/mep-grid/src/lib/`
   *   `components/mep-grid/templates/mep-grid-cell.component.ts:15`).
   *
   *   The cell text is the translated source label, which the column
   *   factory derives via `getTranslatedSource(rowData.source)` from
   *   the row's `Catalog` enum value. We match against the canonical
   *   English strings (Stage / dev test users run en-US) and throw
   *   on anything else so an unhandled catalog (`Luckins` for UK
   *   licenses, future enum additions) surfaces as a clear error
   *   rather than silently routing to the wrong panel.
   *
   * @returns The catalog discriminator suitable for picking the
   *   correct `click*` helper.
   * @throws {Error} If the source cell text is neither
   *   `"Trimble Assemblies"` nor `"Trade Service"`.
   */
  async getFirstResultRowSource(): Promise<FavoritesResultSource> {
    const firstRow = this.resultRows.first();
    await expect(firstRow, {
      message:
        "[FavoritesTabPage.getFirstResultRowSource] No result row to read " +
        "the Source cell from. Did the caller forget to invoke " +
        "`drillToFirstLeafFromRoot` (or `selectFavoriteList`) before this " +
        "method?",
    }).toBeVisible({ timeout: 15_000 });

    const sourceCell = firstRow.locator('[data-test-field="source"]');
    await expect(sourceCell, {
      message:
        "[FavoritesTabPage.getFirstResultRowSource] First result row does " +
        "not render a `[data-test-field=\"source\"]` cell. The favourites " +
        "results grid column factory may have changed ? verify against " +
        "`libs/shared/estimating/content-provider/favorite-lists/feature/` " +
        "`src/lib/search-config/columns/column.factory.ts:51`.",
    }).toBeVisible({ timeout: 10_000 });

    const rawText = ((await sourceCell.textContent()) ?? "").trim();
    if (rawText === FAVORITES_SOURCE_TRIMBLE_ASSEMBLIES) {
      return "TrimbleAssemblies";
    }
    if (
      rawText === FAVORITES_SOURCE_TRADE_SERVICE ||
      rawText === FAVORITES_SOURCE_TRADE_SERVICE_RAW
    ) {
      return "TradeService";
    }
    throw new Error(
      `[FavoritesTabPage.getFirstResultRowSource] Unrecognised source cell ` +
        `text "${rawText}". HON-38431 currently handles only ` +
        `"${FAVORITES_SOURCE_TRIMBLE_ASSEMBLIES}" and ` +
        `"${FAVORITES_SOURCE_TRADE_SERVICE}". If the catalog adds a new ` +
        `source (e.g. \`Catalog.Luckins\` for UK licenses, \`BuildingData\`, ` +
        `\`ItemLibrary\`), extend \`FavoritesResultSource\` + this ` +
        `discriminator AND add a matching \`clickTakeoffAs<Source>\` ` +
        `helper before driving the takeoff. Routing to the wrong panel ` +
        `would silently break the audit-trail verification.`
    );
  }

  /**
   * Read the concrete item description from the first row of `#resultsGrid`.
   *
   * The favourites results grid stamps `data-test-field` from each column's
   * `dataField` (via `mep-grid-cell.component.ts`). The description column
   * uses `dataField: 'description'` in the column factory at
   * `libs/shared/estimating/content-provider/favorite-lists/feature/src/lib/
   * search-config/columns/column.factory.ts`.
   *
   * Distinct from the `leafDescription` returned by
   * `drillToFirstLeafFromRoot` — that value is a category label (e.g.
   * "Distribution") from the filter tree, while this value is the concrete
   * item name (e.g. "30A 480V Disconnect") that the audit trail records as
   * `itemDescription` after commit. Using this value as a 4th fingerprint
   * field in Stage-2 audit-trail scans makes the fingerprint run-scoped,
   * preventing cross-worker collisions if the suite is ever scaled beyond
   * `workers=1`.
   *
   * Returns an empty string if the `[data-test-field="description"]` cell
   * is absent (e.g. the column factory has changed). Callers that use this
   * value as a fingerprint filter should treat an empty return as a signal
   * to fall back to the 3-field fingerprint rather than failing immediately.
   *
   * Must be called BEFORE `selectFirstResult` while the row is still
   * in its unselected state (the same constraint as `getFirstResultRowSource`).
   */
  async getFirstResultRowDescription(): Promise<string> {
    const firstRow = this.resultRows.first();
    await expect(firstRow, {
      message:
        "[FavoritesTabPage.getFirstResultRowDescription] No result row to " +
        "read the description from. Did the caller forget to invoke " +
        "`drillToFirstLeafFromRoot` (or `selectFavoriteList`) before this " +
        "method?",
    }).toBeVisible({ timeout: 15_000 });

    const descriptionCell = firstRow.locator('[data-test-field="description"]');
    const isVisible = await descriptionCell.isVisible();
    if (!isVisible) {
      // The column may be absent on some grid configurations; return empty
      // so callers can fall back to the 3-field fingerprint gracefully.
      console.warn(
        "[FavoritesTabPage.getFirstResultRowDescription] " +
          "[data-test-field=\"description\"] cell is not visible on the first " +
          "result row. The column factory may have changed (see " +
          "`favorite-lists/feature/src/lib/search-config/columns/" +
          "column.factory.ts`). Returning empty string — Stage-2 fingerprint " +
          "will fall back to 3-field mode (catalog + count + drawingId)."
      );
      return "";
    }
    return ((await descriptionCell.textContent()) ?? "").trim();
  }
}
