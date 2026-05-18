/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { EstimateItemsTabPage } from "./estimate-items-tab.page";
import { AuditTrailGridPage } from "./audit-trail-grid.page";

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
 *   - `#estimateTakeoffSearch`     — Library / Item Search
 *   - `#favoritesTakeoff`          — Favourites
 *   - `#assembliesTakeoff`         — Assemblies
 *   - `#estimateAssembliesTakeoff` — Estimate Assemblies
 *   - `#estimateTakeoffCustomItem` — **Estimate Item** (HON-38253 enters here)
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

  /** Audit Trail tab — surfaces the grid of takeoff entries. */
  readonly auditTrailTabLink: Locator;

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
    this.estimateItemsTabLink = page.locator("#estimateTakeoffCustomItem");
    this.auditTrailTabLink = page.locator("#estimateTakeoffAuditTrail");
    this.continueWithoutDrawingsButton = page.locator("#btnNavigateAuditTrail");
  }

  /**
   * `goto()` is intentionally unsupported — see class-level docs.
   *
   * @throws {Error} Always — enforces the navigation contract at runtime.
   */
  async goto(): Promise<void> {
    throw new Error(
      "EstimatePage is not reachable via direct navigation. " +
        "Open it via ProjectsPage → /<projectId>/estimates and double-click the row."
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
    // Wait for whichever takeoff landing state appears first. Each leg is
    // wrapped in `.catch(() => null)` so the LOSING leg's eventual 60 s
    // timeout cannot surface as an unhandled rejection on a test that has
    // already moved on — `Promise.race` only forwards the first settlement
    // and the loser keeps running in the background until its waitFor
    // rejects. Resolving to `null` on rejection turns each leg into a
    // value-or-`null`, and the first non-null value tells us which
    // branch the resolver took.
    const sidebarReady = this.estimateItemsTabLink
      .waitFor({ state: "visible", timeout: 60_000 })
      .then(() => "sidebar" as const)
      .catch(() => null);
    const optionsLanding = this.continueWithoutDrawingsButton
      .waitFor({ state: "visible", timeout: 60_000 })
      .then(() => "options" as const)
      .catch(() => null);
    const winner = await Promise.race([sidebarReady, optionsLanding]);

    if (!winner) {
      const url = this.page.url();
      throw new Error(
        `[EstimatePage] Neither the takeoff sidebar (#estimateTakeoffCustomItem) ` +
          `nor the takeoff-options "Continue without drawings" button ` +
          `(#btnNavigateAuditTrail) became visible within 60 s. Current URL: ${url}.`
      );
    }

    if (winner === "options") {
      await this.continueWithoutDrawingsButton.click();
      await this.estimateItemsTabLink.waitFor({
        state: "visible",
        timeout: 30_000,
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
    if (await this.auditTrailTabLink.isVisible()) {
      await this.auditTrailTabLink.click();
    }
    await grid.expectVisible();
    return grid;
  }
}
