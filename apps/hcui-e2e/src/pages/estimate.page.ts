/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { EstimateItemsTabPage } from './estimate-items-tab.page';
import { AuditTrailGridPage } from './audit-trail-grid.page';
import { AssembliesTabPage } from './assemblies-tab.page';
import { EstimateAssembliesTabPage } from './estimate-assemblies-tab.page';
import { FavoritesTabPage } from './favorites-tab.page';
import { LibraryTabPage } from './library-tab.page';
import { OVERLAY_WAIT_TIMEOUT_MS } from '../utils/timeouts';

/**
 * Page Object Model for the Estimate detail page (`/estimate-takeoff`).
 *
 * The Estimate page is reached by double-clicking an estimate row from the
 * project's `/estimates` listing — there is no direct route that takes an
 * estimate id, so this POM is not constructed via `goto()`. The estimate is
 * loaded into NgRx state on row double-click, then the router navigates to
 * `/estimate-takeoff`.
 *
 * Tab structure (left sidebar — see
 * `automation/apps/hcui-e2e/hcui-e2e/Pages/AuditTrail/AuditTrailPage.cs`
 * for the original Selenium ID inventory):
 *   - `#estimateTakeoffSearch`     — **Items** (catalog search; HON-38344
 *                                    enters here. The toolbar template
 *                                    uses `{{ t('library') }}` which
 *                                    resolves to "Items" in en-US — see
 *                                    `apps/hcui/src/assets/i18n/en-US.json`
 *                                    key `library`. The internal codename
 *                                    is "library" but the user-facing tab
 *                                    label is "Items", which is why
 *                                    HON-38344's ticket calls this the
 *                                    "Items" tab even though the POM is
 *                                    named `LibraryTabPage`.)
 *   - `#favoritesTakeoff`          — Favourites
 *   - `#assembliesTakeoff`         — Assemblies
 *   - `#estimateAssembliesTakeoff` — Estimate Assemblies
 *   - `#estimateTakeoffCustomItem` — **Estimate Items** (HON-38253 enters
 *                                    here — labeled `estimateItemText`
 *                                    which resolves to "Estimate Items").
 *                                    NOT the same as `#estimateTakeoffSearch`
 *                                    above — that one renders the catalog
 *                                    search panel (HON-38344), this one
 *                                    renders the per-estimate local items
 *                                    grid + Create/Takeoff buttons.
 *   - `#estimateTakeoffAuditTrail` — **Audit Trail** (HON-38253 verifies here)
 *
 * Why no `goto()`?
 *   The estimate-takeoff route depends on `selectedEstimate` state being
 *   populated. Direct navigation skips the resolver chain and lands on the
 *   home page; tests must arrive here by double-clicking a grid row.
 */
export class EstimatePage extends BasePage {
  /** Estimate Item tab — opens the items panel where new items are created. */
  readonly estimateItemsTabLink: Locator;

  /**
   * Items tab — opens the catalog-search panel where existing catalog items
   * (Trade Service, Building Data, Item Library, etc.) are searched and
   * taken off. The internal codename is "library" but the user-facing
   * label is "Items"; see the class JSDoc above for the i18n mapping.
   */
  readonly itemsTabLink: Locator;

  /** Audit Trail tab — surfaces the grid of takeoff entries. */
  readonly auditTrailTabLink: Locator;

  /**
   * Assemblies tab — surfaces the library search for assemblies that can be
   * taken off into the estimate (HON-38340).
   *
   * The anchor lives inside a `dxi-toolbar-item` template; DevExtreme
   * sometimes wraps the element in an extra `<div>` based on toolbar-overflow
   * state, but the `id` attribute survives wrapping so locator-by-id stays
   * stable.
   */
  readonly assembliesTabLink: Locator;

  /**
   * Favourites tab — surfaces the favourites takeoff search panel
   * (HON-38428). User clicks here to take off an item from a
   * pre-curated favourites list (any catalog source — Trimble
   * Assemblies, Item Library, etc., flattened across the user's
   * lists). HON-38431 uses the same surface to drill into the
   * platform-seeded `Trimble Recommendations - Electrical` list.
   *
   * Same toolbar-anchor mechanics as `assembliesTabLink` — id-by-locator
   * survives DevExtreme's overflow-wrapper transforms.
   */
  readonly favoritesTabLink: Locator;

  /**
   * Estimate Assemblies tab — lists every assembly already taken off into
   * the current estimate, with a toolbar Takeoff button that re-takes off
   * the selected assembly using its existing definition as the template
   * (HON-38421).
   */
  readonly estimateAssembliesTabLink: Locator;

  /**
   * "Continue" button on the takeoff-options landing page that appears when
   * an estimate has no drawings yet (`/<estimateId>/takeoff-options`-ish).
   * Routes to `/estimate-takeoff` so the takeoff sidebar can render.
   */
  readonly continueWithoutDrawingsButton: Locator;

  constructor(page: Page) {
    super(page);
    // IDs are stable in the HCUI takeoff sidebar (Priority 1 of the locator
    // hierarchy), so we use them directly rather than role+name to avoid
    // ambiguity with translated labels in non-English locales.
    this.estimateItemsTabLink = page.locator('#estimateTakeoffCustomItem');
    this.itemsTabLink = page.locator('#estimateTakeoffSearch');
    this.auditTrailTabLink = page.locator('#estimateTakeoffAuditTrail');
    this.assembliesTabLink = page.locator('#assembliesTakeoff');
    this.favoritesTabLink = page.locator('#favoritesTakeoff');
    this.estimateAssembliesTabLink = page.locator('#estimateAssembliesTakeoff');
    this.continueWithoutDrawingsButton = page.locator('#btnNavigateAuditTrail');
  }

  /**
   * `goto()` is intentionally unsupported — see class-level docs.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      'EstimatePage is not reachable via direct navigation. ' +
        'Open it via AllEstimatesPage.goToEstimate(estimateName) — the resilient ' +
        'dblclick + resolver chain primes selectedEstimate state before the ' +
        'router lands on /estimate-takeoff.'
    );
  }

  /**
   * Wait for the takeoff sidebar to render (signals the estimate finished
   * loading and the resolver chain finished).
   *
   * For an estimate that already has drawings, the drawings resolver routes
   * straight to `/estimate-takeoff` and the sidebar renders within a few
   * seconds. For a brand-new estimate (no drawings — what
   * `sharedTakeoffEstimate` provisions), the resolver instead lands on the
   * takeoff-options landing page that asks the user to choose between
   * "Take off with drawings" and "Take off without drawings". HON-38253 is
   * a count-only flow that does not need drawings, so we click the second
   * button (`#btnNavigateAuditTrail`) which routes to `/estimate-takeoff`.
   *
   * Either way, this method exits once the Estimate Item tab is visible.
   */
  async waitForReady(): Promise<void> {
    // Wait for whichever takeoff landing state appears first.
    //
    // We use `Promise.any` rather than `Promise.race` because the two
    // legs are NOT plain "first-to-settle wins": each leg's `.waitFor`
    // can timeout, and we only want the FIRST FULFILLED non-null result
    // to decide the branch. With `Promise.race`, a leg that timed out
    // first (settling to `null` via the `.catch` wrapper) would beat
    // a leg that was about to fulfill, producing a spurious "neither
    // became visible" throw. `Promise.any` waits past null/rejected
    // settlements and only rejects when ALL legs have failed.
    //
    // The `.then(v => { if (!v) throw ... })` is what converts the
    // `null`-sentinel-on-timeout pattern (which the original Promise.race
    // shape relied on to silence unhandled-rejection warnings on the
    // losing leg) into a rejection that Promise.any then ignores in
    // favour of the still-pending leg.
    //
    // Adds the structural fix called for in pre-commit-review-prompts.md
    // Lens 1 ("Promise.race losing-leg rejections swallowed") — the
    // previous comment acknowledged the false-negative window but left
    // the structural defect in place; switching to Promise.any closes
    // it. Does NOT protect against the case where both legs genuinely
    // time out — that still surfaces as the AggregateError caught
    // below and reported with a diagnostic-rich message.
    const sidebarReady = this.estimateItemsTabLink
      .waitFor({ state: 'visible', timeout: 60_000 })
      .then(() => 'sidebar' as const);
    const optionsLanding = this.continueWithoutDrawingsButton
      .waitFor({ state: 'visible', timeout: 60_000 })
      .then(() => 'options' as const);

    // Attach rejection swallowers BEFORE the `await Promise.any(...)`
    // below so the losing leg's eventual rejection has a handler in
    // place by the time the await suspends. Attaching AFTER the await
    // leaves a microtask-sized window between Promise.any settling and
    // the next line executing during which the losing leg could (in
    // theory) reject without a user-attached handler. In practice the
    // losing leg has ~55 s of `waitFor` budget remaining when the
    // winner resolves, so an unhandled-rejection in that window is
    // essentially impossible — but the ordering is the structurally
    // correct shape regardless, and it's free.
    // `Promise.any` doesn't cancel the loser; it just ignores it. The
    // leg is still running on the page and will eventually reject when
    // its 60 s `.waitFor` budget elapses.
    sidebarReady.catch(() => undefined);
    optionsLanding.catch(() => undefined);

    let winner: 'sidebar' | 'options' | null;
    try {
      winner = await Promise.any([sidebarReady, optionsLanding]);
    } catch {
      // Promise.any rejects with an AggregateError only when BOTH legs
      // rejected (i.e. both `.waitFor`s timed out). The caller's error
      // message below is the same shape it was under Promise.race, so
      // downstream triage scripts that grep for "neither became
      // visible" keep matching.
      winner = null;
    }

    if (!winner) {
      const url = this.page.url();
      throw new Error(
        `[EstimatePage] Neither the takeoff sidebar (#estimateTakeoffCustomItem) ` +
          `nor the takeoff-options "Continue without drawings" button ` +
          `(#btnNavigateAuditTrail) became visible within 60 s. Current URL: ${url}.`
      );
    }

    if (winner === 'options') {
      await this.continueWithoutDrawingsButton.click();
      // Match the main race's diagnostic-rich pattern: a bare 30 s
      // timeout here would surface as "Locator.waitFor: Timeout 30000ms
      // exceeded" with no context about which transition failed. Wrap
      // with the same URL-aware error shape.
      await this.estimateItemsTabLink.waitFor({ state: 'visible', timeout: 30_000 }).catch(() => {
        const url = this.page.url();
        throw new Error(
          `[EstimatePage] After clicking "Continue without drawings" ` +
            `(#btnNavigateAuditTrail), the takeoff sidebar ` +
            `(#estimateTakeoffCustomItem) did not appear within 30 s. ` +
            `Current URL: ${url}. The /estimate-takeoff resolver chain may ` +
            `be stalled — check NgRx state for the selected estimate.`
        );
      });
    }
  }

  /**
   * Click the Estimate Item tab and return its POM.
   * Awaits visibility of the tab content's primary action button so callers
   * can immediately use the returned POM without an extra wait.
   */
  async openEstimateItemsTab(): Promise<EstimateItemsTabPage> {
    await this.estimateItemsTabLink.click();
    const items = new EstimateItemsTabPage(this.page);
    await items.expectVisible();
    return items;
  }

  /**
   * Click the Assemblies tab and return its POM (HON-38340).
   *
   * Mirrors {@link openEstimateItemsTab}: clicks the toolbar anchor and
   * awaits the tab content's readiness probe before handing the POM back,
   * so callers can immediately drive search / select / takeoff without an
   * extra wait.
   *
   * The Assemblies tab content is provided by `<mep-assembly-takeoff>`
   * which wraps a `<mep-takeoff-search>` (id `assemblyTakeoffSearch`,
   * `data-test="assembly-search"`) and — once Takeoff is clicked — a
   * `<mep-assembly-takeoff-panel>` (id `assemblyTakeoffPanel`). See
   * `AssembliesTabPage` and `AssemblyTakeoffPanelPage` for the POMs that
   * cover those surfaces.
   */
  async openAssembliesTab(): Promise<AssembliesTabPage> {
    await this.assembliesTabLink.click();
    const assemblies = new AssembliesTabPage(this.page);
    await assemblies.expectVisible();
    return assemblies;
  }

  /**
   * Click the Favourites tab and return its POM (HON-38428).
   *
   * Mirrors {@link openAssembliesTab}: clicks the toolbar anchor and
   * awaits the tab content's readiness probe before handing the POM
   * back, so callers can immediately drive search / select / takeoff
   * without an extra wait.
   *
   * The Favourites tab content is provided by `<mep-favorite-takeoff>`
   * which wraps `<mep-takeoff-search id="favoritesTakeoffSearch">`. When
   * Takeoff is clicked on an assembly favourite, the same
   * `<mep-assembly-takeoff-panel>` opens that the Assemblies tab uses —
   * see `FavoritesTabPage.clickTakeoff` for the cross-POM wiring.
   */
  async openFavouritesTab(): Promise<FavoritesTabPage> {
    await this.favoritesTabLink.click();
    const favorites = new FavoritesTabPage(this.page);
    await favorites.expectVisible();
    return favorites;
  }

  /**
   * Click the Estimate Assemblies tab and return its POM (HON-38421).
   *
   * Mirrors {@link openAssembliesTab} — clicks the toolbar anchor and
   * awaits the tab content's readiness probe (grid visible) before
   * handing the POM back. The tab content is provided by
   * `<mep-estimate-assemblies-takeoff-container>` (id
   * `estimateAssembliesTakeoffContainer`), which wraps the per-estimate
   * grid (`#estimateAssembliesTakeoffGrid`) and a conditionally-mounted
   * `<mep-assembly-takeoff-panel>` for re-takeoff. See
   * `EstimateAssembliesTabPage` for the row-select + Takeoff flow.
   */
  async openEstimateAssembliesTab(): Promise<EstimateAssembliesTabPage> {
    await this.estimateAssembliesTabLink.click();
    const estimateAssemblies = new EstimateAssembliesTabPage(this.page);
    await estimateAssemblies.expectVisible();
    return estimateAssemblies;
  }

  /**
   * Click the Items (catalog search) tab and return its POM.
   *
   * The Items tab is the catalog-search surface that HON-38344's flow
   * enters: provider dropdown (Trade Service is the default), search
   * input, results grid, Takeoff button. Awaits visibility of the
   * search-component anchor so callers can immediately interact with
   * the returned POM.
   *
   * NOT to be confused with `openEstimateItemsTab()` above — that one
   * opens `#estimateTakeoffCustomItem` (the "Estimate Items" local-items
   * grid). See the class-level JSDoc for the full id/label mapping.
   */
  async openLibraryTab(): Promise<LibraryTabPage> {
    await this.itemsTabLink.click();
    const items = new LibraryTabPage(this.page);
    await items.expectVisible();
    return items;
  }

  /**
   * Surface the Audit Trail grid and return its POM.
   *
   * Two takeoff layouts ship in the codebase. The legacy `mep-takeoff-
   * container` (rare in dev/stg today) renders the audit trail behind a
   * toolbar tab (`#estimateTakeoffAuditTrail`) — clicking it switches the
   * `<router-outlet>` to the audit-trail view. The current `mep-adaptive-
   * layout-takeoff-container` (default for `/estimate-takeoff`) embeds the
   * audit-trail grid in a permanent bottom split-pane with `[showAuditTrail]
   * ="false"` on its toolbar — so the tab is never rendered, but the grid
   * (`#auditTrailGrid`) is already on screen.
   *
   * This method handles both: if the tab is present, click it; otherwise
   * fall through directly to the grid POM. Either way callers can assert
   * against rows / cells immediately on the returned POM.
   */
  async openAuditTrailTab(): Promise<AuditTrailGridPage> {
    const grid = new AuditTrailGridPage(this.page);

    // Drain any active overlays before interacting with the layout.
    // In the adaptive split-pane layout these locators are absent from the
    // DOM, so all three waitFor({ state: "hidden" }) calls resolve immediately
    // (Playwright treats a non-existent element as hidden). In the legacy tab
    // layout they prevent the spinner from intercepting the tab click.
    await this.page
      .locator('.mep-spinner-background')
      .first()
      .waitFor({ state: 'hidden', timeout: OVERLAY_WAIT_TIMEOUT_MS });
    await this.page.locator('.dx-loadpanel').first().waitFor({ state: 'hidden', timeout: OVERLAY_WAIT_TIMEOUT_MS });
    await this.page
      .locator('mep-connection-interrupted')
      .first()
      .waitFor({ state: 'hidden', timeout: OVERLAY_WAIT_TIMEOUT_MS });

    const usedTab = await this.auditTrailTabLink.isVisible();
    if (usedTab) {
      // The tab link carries a `.disabled` CSS class while the toolbar is in
      // a transitional state (e.g. immediately after a canvas commit). That
      // class sets `pointer-events: none`, causing the parent
      // `dx-toolbar-item-content` wrapper to intercept the click. Wait for
      // the class to be removed before clicking.
      //
      // Use a regex so the guard tests for 'disabled' as a word within the
      // full class-attribute string — Playwright's toHaveClass with a plain
      // string performs a full-attribute comparison rather than a
      // classList.contains check in some versions, making the string form
      // ineffective as a class-membership guard.
      //
      // 120 s ceiling: graphical orchestrators are async (202) and can take
      // up to 120 s to materialise the first audit-trail row (which is what
      // enables this tab). Matches the Stage-1 poll budget used in the
      // graphical takeoff specs.
      await expect(this.auditTrailTabLink).not.toHaveClass(/\bdisabled\b/, {
        timeout: 120_000,
      });
      // force:true dispatches the click event directly to the element,
      // bypassing the DevExtreme toolbar-item wrapper that intercepts pointer
      // events during the disabled → enabled transition.
      await this.auditTrailTabLink.click({ force: true });
    }
    // Diagnostic-rich error matching `waitForReady`'s shape. A bare
    // `expectVisible()` failure here would surface as a generic
    // `Locator.waitFor: Timeout` with no context. Include the layout
    // branch we took so a triage developer knows whether the click
    // landed (legacy tab layout) or whether the split-pane should have
    // had the grid mounted already (adaptive layout).
    await grid.expectVisible().catch(() => {
      const url = this.page.url();
      throw new Error(
        `[EstimatePage] #auditTrailGrid did not appear within the expected ` +
          `timeout. Current URL: ${url}. Layout branch: ` +
          `${usedTab ? 'legacy tab (clicked #estimateTakeoffAuditTrail)' : 'adaptive split-pane (no tab click)'}. ` +
          `Ensure waitForReady() completed before calling openAuditTrailTab().`
      );
    });
    return grid;
  }
}
