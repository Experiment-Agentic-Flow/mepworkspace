/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { errors, expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { EstimateModalPage } from "./estimate-modal.page";

/**
 * Page Object Model for the application landing page (`/all-estimates`).
 *
 * `/all-estimates` is the post-login home for HCUI — the
 * `[Orchestration] Navigate to home` action ends with
 * `router.navigate(['all-estimates'])`. Landing here naturally absorbs the
 * post-login bootstrap chain (`SessionAcquired` → … → `setCustomerForest`
 * → `loginAndCustomerSetupDone` → `navigateToHome`), which is the
 * pre-condition the `WbsNodesResolver` on `/estimate-takeoff` needs to
 * emit a value (otherwise the resolver completes silently and Angular
 * cancels the navigation — see HON-38253 healer notes).
 *
 * This page is also used as the post-login assertion target in Login.spec.ts
 * and global-setup.ts to confirm the Cognito authentication flow completed.
 *
 * Markup landmarks (sourced from
 * `libs/hcui/estimates/feature/src/lib/components/all-estimate-grid/`):
 *   - `#allEstimatesPage`            — outermost container.
 *   - `#allEstimatesGrid`            — `mep-spinner` host while the
 *                                      `EstimateInfo[]` projection loads.
 *   - `#mepEstimateGrid`             — DevExtreme grid (`mep-estimate-grid`)
 *                                      bound to `allEstimates`.
 *   - `[data-test-field="name"]`     — the cell holding each estimate's name.
 *   - `#mainContent`                 — present once Angular and mep-layout
 *                                      have fully bootstrapped.
 *
 * Why we do NOT round-trip through `/projects`:
 *   The takeoff-suite tests only need an estimate that is reachable by
 *   double-click. Since the orchestrator can create both the project and
 *   the estimate in one POST (`isNewProject: true`), the all-estimates
 *   landing surfaces the row directly — no project selection needed.
 */
export class AllEstimatesPage extends BasePage {
  /** Landing-page container — present once Angular has bootstrapped the route. */
  readonly pageContainer: Locator;

  /** Outer grid container; carries the loading spinner while data resolves. */
  readonly gridContainer: Locator;

  /** Inner DevExtreme grid host — carries the row-double-click handler. */
  readonly grid: Locator;

  /**
   * "All Estimates" breadcrumb segment — visible only after a successful
   * login redirect lands on this page. Used as the canonical post-login
   * assertion to confirm the user is on the correct page.
   */
  readonly breadcrumb: Locator;

  /** Present in the DOM only after Angular and mep-layout have fully bootstrapped. */
  readonly mainContent: Locator;

  /** Data grid toolbar — the labelled wrapper around the action buttons. */
  readonly gridToolbar: Locator;

  /**
   * Toolbar "Create Estimate" button. Used as the **bootstrap-complete
   * gate** in {@link waitForBootstrap}: the HCUI toolbar only enables this
   * button after the post-login NgRx bootstrap chain has populated every
   * slice the wizard depends on (current user, permissions, license,
   * customer forest). This is the same gate the legacy Selenium suite uses
   * (`WaitUntilElementIsDisplayedAndEnabled`) — without it Playwright
   * tests that replay `storageState` can race past the in-memory hydration
   * because the DOM rehydrates from cached localStorage well before the
   * bootstrap effects fire.
   */
  readonly createEstimateButton: Locator;

  /**
   * Pencil icon in the grid toolbar; only enabled once a row is selected.
   *
   * The app does not expose an `aria-label` on this button, so it cannot be
   * reached via `getByRole('button', { name: 'Edit' })`. The element carries
   * the id `editEstimate` which is used as the selector, scoped to the
   * labelled Data Grid toolbar to avoid matching any same-id element elsewhere.
   *
   * TODO: File a follow-up ticket to add `aria-label="Edit"` (or
   * `data-testid="edit-estimate-btn"`) to the toolbar edit button, then
   * replace this locator with `this.gridToolbar.getByRole('button', { name: 'Edit' })`.
   */
  readonly editIconButton: Locator;

  constructor(page: Page) {
    super(page);
    this.pageContainer = page.locator("#allEstimatesPage");
    this.gridContainer = page.locator("#allEstimatesGrid");
    this.grid = page.locator("#mepEstimateGrid");
    this.mainContent = page.locator("#mainContent");
    this.breadcrumb = page
      .getByLabel("breadcrumb")
      .locator("span")
      .filter({ hasText: "All Estimates" });
    this.gridToolbar = this.mainContent.getByRole("toolbar", {
      name: "Data grid toolbar",
    });
    this.createEstimateButton = page.getByRole("button", {
      name: "Create Estimate",
      exact: true,
    });
    this.editIconButton = this.gridToolbar.locator("#editEstimate");
  }

  /**
   * Navigate to `/all-estimates`. This is also the natural target of the
   * post-login `navigateToHome` effect, so by waiting on the page
   * container we guarantee the bootstrap chain has settled before the
   * test continues.
   *
   * In addition to the page-container + bootstrap-complete gates we
   * await the **all-estimates resolver response** for this navigation
   * cycle (`GET /estimatedata/estimateinfo/allEstimates`). That call is
   * the deterministic signal that the grid's data layer has hydrated
   * the latest `EstimateInfo[]` projection — including any estimate
   * created out-of-band by the worker fixture's API path. Once this
   * response resolves, the next frame's render contains the new row,
   * so {@link waitForEstimateRow} can succeed on its first attempt
   * without polling.
   *
   * SPA guard: if the browser is already on `/all-estimates`, Angular's
   * router treats `page.goto('/all-estimates')` as a no-op (same route,
   * no re-fetch). In that case the resolver listener would never be
   * satisfied because the XHR it is waiting for already fired before
   * goto() was called. When the current pathname matches the target,
   * `page.reload()` is used instead to force a full network cycle and
   * guarantee a fresh API response.
   *
   * We previously also waited on `GET /wbsreferencedata/referencedata`
   * here. That wait was removed because the WBS bootstrap chain only
   * fires once during the initial post-Cognito login (HCUI has no
   * `ROOT_EFFECTS_INIT` re-trigger on hard reloads), so the HTTP never
   * re-issued on subsequent `goto()` calls and the listener consumed
   * its full 30 s budget every test run. The `customerForest` slice
   * the chain populates is persisted to localStorage by `loggedInContext`
   * and rehydrated on every reload, so no per-goto wait is needed.
   */
  async goto(): Promise<void> {
    // Listen for the all-estimates resolver response BEFORE issuing
    // the navigation so we never miss a fast response. We do not throw
    // on timeout here: callers gate downstream work on
    // `waitForEstimateRow` which has its own retry budget.
    const allEstimatesResponse = this.page
      .waitForResponse(
        (resp) =>
          resp.url().includes("/estimatedata/estimateinfo/allEstimates") &&
          resp.request().method() === "GET" &&
          resp.status() === 200,
        { timeout: 15_000 }
      )
      .catch(() => undefined);

    // Determine whether we are already on the target route so we can
    // reload instead of issuing a no-op SPA navigation.
    let currentPath: string;
    try {
      currentPath = new URL(this.page.url()).pathname;
    } catch {
      currentPath = "";
    }
    if (currentPath === "/all-estimates") {
      await this.page.reload();
    } else {
      await this.page.goto("/all-estimates");
    }

    await this.pageContainer.waitFor({
      state: "visible",
      timeout: 30_000,
    });

    // Final gate: wait for the toolbar "Create Estimate" button to be
    // ENABLED (not just visible). See {@link waitForBootstrap} — this
    // closes the storageState-replay gap by ensuring the in-memory
    // bootstrap chain has finished before any subsequent dblclick fires.
    await this.waitForBootstrap();

    // Settle the resolver response (or its grace timeout) so the
    // caller can rely on the grid containing the latest snapshot.
    await allEstimatesResponse;
  }

  /**
   * Wait until the post-login bootstrap chain has fully hydrated the
   * NgRx slices the takeoff route resolver depends on. Equivalent to
   * the Selenium suite's `WaitUntilElementIsDisplayedAndEnabled` on the
   * `CreateEstimate` button after `Login()` returns.
   *
   * Why a UI gate, not a network gate:
   *   The HCUI app rehydrates the DOM from cached localStorage almost
   *   immediately on context load — the toolbar renders, the grid
   *   skeleton appears, the page-container becomes visible. But the
   *   in-memory NgRx slices (auth/user identity, license, permissions,
   *   customer forest binding) are populated by login-time effects
   *   that ONLY fire when the bootstrap chain runs end-to-end. When
   *   Playwright restores `storageState`, those effects do not re-run
   *   on the next context, so the in-memory state stays empty even
   *   though localStorage looks healthy.
   *
   *   The "Create Estimate" toolbar button is bound to a disabled
   *   predicate that goes false only after the bootstrap chain finishes
   *   wiring up the slices the wizard needs. Waiting for it to be
   *   ENABLED therefore proves the in-memory state is ready — the same
   *   precondition the takeoff route resolver requires.
   *
   * Without this gate, the takeoff dblclick can fire while the resolver's
   * `combineLatest(...) → take(1) → filter(...)` pipeline is still
   * waiting for its first emission. The pipeline never emits, the
   * resolver completes silently, Angular cancels the navigation, and
   * the dblclick "did nothing" symptom appears.
   *
   * Idempotent: callers can invoke this multiple times. Once the
   * button is enabled it stays enabled for the lifetime of the page.
   *
   * @param timeoutMs - Max time to wait for the button to be enabled.
   *   Defaults to 15 s — the real bootstrap-complete signal now lives
   *   in `loggedInContext`'s `workBreakdownStructures.customerForest`
   *   localStorage wait, which runs once at worker start. By the time
   *   any test navigates to `/all-estimates`, the slice is already
   *   persisted and the button enables on the first render. A 15 s
   *   ceiling is plenty for the DOM hydration to settle while still
   *   surfacing regressions quickly (the previous 60 s default could
   *   mask a 30 s+ bootstrap stall behind a "test was just slow"
   *   reading).
   */
  async waitForBootstrap(timeoutMs: number = 15_000): Promise<void> {
    await expect(this.createEstimateButton).toBeEnabled({ timeout: timeoutMs });
  }

  /**
   * Wait for the All Estimates page to be fully rendered — both the breadcrumb
   * (proves Angular routing has settled and mep-layout has painted) and the
   * "Create Estimate" button (proves the page toolbar has mounted).
   *
   * Both waitFor calls use an explicit 60s timeout because `locator.waitFor()`
   * defaults to the actionTimeout (10s), which is too tight for the Angular
   * app's async bootstrapping and NgRx store hydration on the first cold load.
   *
   * Used by global-setup.ts and Login.spec.ts to confirm successful login.
   */
  async waitForGrid(): Promise<void> {
    await this.breadcrumb.waitFor({ state: "visible", timeout: 60_000 });
    await this.createEstimateButton.waitFor({ state: "visible", timeout: 60_000 });
  }

  /**
   * Locator for the cell that holds the estimate's name. Used both to
   * assert the row exists and as the dblclick target.
   *
   * @param name - Exact estimate name to look for in the grid.
   */
  estimateNameCell(name: string): Locator {
    return this.grid
      .locator('[data-test-field="name"]')
      .getByText(name, { exact: true });
  }

  /**
   * Alias for {@link estimateNameCell} used by tests that only care about
   * locating a row by name without semantic emphasis on it being a "cell".
   *
   * @param name - The exact estimate name to find in the grid.
   */
  estimateByName(name: string): Locator {
    return this.estimateNameCell(name);
  }

  /**
   * Locator for a grid column header whose text contains the given string.
   *
   * Scoped to `[data-test-header]` elements so it never matches data cells
   * that happen to contain the same word (e.g. "Project" in a "Not Invited to
   * Project" cell value).
   *
   * @param text - Text to match within a column header.
   */
  gridHeader(text: string): Locator {
    return this.mainContent
      .locator("[data-test-header]")
      .filter({ hasText: text });
  }

  /**
   * Locator for any element in the grid area containing the given text.
   * Use this to assert cell values. For column headers, prefer `gridHeader()`.
   *
   * @param text - Text to search for within the main content area.
   */
  gridText(text: string): Locator {
    return this.mainContent.getByText(text);
  }

  /**
   * Click the grid row matching the given estimate name. The grid uses a
   * single-select model — clicking a row highlights it and enables the
   * toolbar's Edit icon.
   *
   * @param name - Exact estimate name to select.
   */
  async selectRow(name: string): Promise<void> {
    await this.estimateByName(name).click();
  }

  /**
   * Open the Create Estimate dialog and return the dialog locator
   * (without populating any fields). Tests that need to drive the
   * full wizard flow programmatically should use this helper as the
   * entry point. The button is targeted by accessible name because
   * there is no stable test id on it yet.
   */
  async openCreateEstimateDialog(): Promise<Locator> {
    // The button must be enabled, not just visible — see {@link
    // waitForBootstrap} for the bootstrap-completion rationale.
    await expect(this.createEstimateButton).toBeEnabled({ timeout: 15_000 });
    await this.createEstimateButton.click();
    const dialog = this.page.getByRole("dialog", {
      name: "Create Estimate",
    });
    await dialog.waitFor({ state: "visible", timeout: 10_000 });
    return dialog;
  }

  /**
   * Open the Create Estimate modal and return a POM scoped to the dialog.
   *
   * The returned modal has already been awaited for visibility, so the test
   * can immediately call `fillForm()` without an explicit wait.
   */
  async openCreateModal(): Promise<EstimateModalPage> {
    // Ensure the bootstrap-complete gate has passed before clicking,
    // otherwise the disabled toolbar button may consume the click.
    await expect(this.createEstimateButton).toBeEnabled({ timeout: 15_000 });
    await this.createEstimateButton.click();
    const modal = new EstimateModalPage(this.page);
    await modal.expectVisible();
    return modal;
  }

  /**
   * Select the named row, click the toolbar's Edit icon, and return a POM
   * scoped to the resulting Edit Estimate modal.
   *
   * @param name - Exact estimate name whose row should be edited.
   */
  async openEditModalFor(name: string): Promise<EstimateModalPage> {
    await this.selectRow(name);
    await this.editIconButton.click();
    const modal = new EstimateModalPage(this.page);
    await modal.expectVisible();
    return modal;
  }

  /**
   * Wait for an estimate row created via API to surface in the grid.
   *
   * The orchestrator saga that backs `POST /estimateorchestrator/estimate`
   * persists the new estimate to the EstimateInfo projection on the
   * order of a few seconds, after which the worker fixture's
   * `Saga picked up new estimate after N polls (~5s)` log line fires —
   * confirming the row is already queryable from
   * `/estimatedata/estimateinfo/allEstimates`. {@link goto} now awaits
   * that exact resolver response, so by the time this method is called
   * the grid has already hydrated against the latest projection. The
   * common path therefore exits on the first attempt with a sub-second
   * cell wait.
   *
   * We keep a small reload loop for two residual races:
   *  1. The very first `goto` may have fired before the saga reached
   *     the EstimateInfo projection (the saga and the resolver share
   *     no synchronisation barrier). A soft reload re-runs the
   *     resolver against a fresher snapshot.
   *  2. The Trimble Connect project membership for the user can lag
   *     behind the EstimateInfo projection. While that lag is active,
   *     the row renders with a "Not Invited to Project" hint and
   *     `loadAndSelectEstimate` would silently cancel the dblclick
   *     navigation downstream. Reloading re-fetches both the estimate
   *     list and the user's projects list, giving the membership time
   *     to propagate.
   *
   * @param name - Exact estimate name to wait for.
   * @param maxAttempts - How many `goto()` reloads to attempt before
   *   giving up. Each attempt waits up to 6 s for the row to surface;
   *   beyond that we'd rather burn a fresh resolver run than keep
   *   polling a stale grid.
   */
  async waitForEstimateRow(
    name: string,
    maxAttempts = 3
  ): Promise<Locator> {
    const cell = this.estimateNameCell(name);
    // Tracks which residual race fired on the last attempt so the
    // terminal error message can describe the ACTUAL failure mode
    // ("row never appeared" vs. "row appeared but unjoinable") rather
    // than conflating both into a single inaccurate string.
    let lastFailureWasProjectPending = false;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await cell.waitFor({ state: "visible", timeout: 6_000 });

        // Project-membership lag check — see method jsdoc, case (2).
        const row = this.grid
          .locator(".dx-data-row")
          .filter({ hasText: name })
          .first();
        const notInvited = row.getByText("Not Invited to", { exact: false });
        // No `.catch(() => false)` here on purpose. Playwright's
        // `Locator.isVisible()` returns `false` for missing / detached
        // elements without throwing, so the catch wouldn't shield a
        // normal failure. The only case where it would fire is a
        // page-closed / context-destroyed mid-execution edge — but
        // we're in the HAPPY PATH (before the success return), so
        // swallowing that error and setting `projectPending = false`
        // would return the cell on a dead page. The outer
        // `catch (err)` already rethrows non-TimeoutErrors, which is
        // the right place for page-closed to surface.
        const projectPending = await notInvited.isVisible();
        if (!projectPending) {
          return cell;
        }
        lastFailureWasProjectPending = true;
      } catch (err) {
        // Only retry on a genuine "cell not visible yet" timeout. Anything
        // else (page closed, context destroyed, selector syntax error,
        // navigation aborted, etc.) is a real failure that masquerading as
        // a poll-and-reload would obscure — surface it immediately so the
        // root cause stays at the top of the stack trace.
        if (!(err instanceof errors.TimeoutError)) {
          throw err;
        }
      }
      if (attempt < maxAttempts) {
        // The resolver caches its result for the lifetime of the route
        // instance, so a re-navigation re-runs it and refreshes both
        // the estimate list and the user's projects list. `goto()`
        // also re-awaits the all-estimates resolver response, so we
        // do not need an extra delay here.
        await this.goto();
      }
    }
    throw new Error(
      `[AllEstimatesPage] Estimate "${name}" did not appear in the ` +
        `#mepEstimateGrid after ${maxAttempts} reload attempts. ` +
        (lastFailureWasProjectPending
          ? `The row was visible but showed "Not Invited to Project" ` +
            `on the last attempt — Trimble Connect project membership ` +
            `has not propagated for the test user.`
          : `The row was never visible — the orchestrator saga may not ` +
            `have persisted the estimate yet, or AllEstimatesResolverService ` +
            `returned a stale snapshot.`)
    );
  }

  /**
   * Double-click the named estimate row to open it. Mirrors the
   * production user gesture (`HcuiAllEstimateGridComponent.onRowDblClick`
   * dispatches `loadAndSelectEstimate(estimate.id)`, the orchestration
   * effect navigates to `/drawings`, the drawings resolver then routes
   * to `/estimate-takeoff` — or `/graphical-takeoff` if digital drawings
   * are present, etc.).
   *
   * Caller is responsible for ensuring the estimate row is already
   * visible — call {@link waitForEstimateRow} first if the estimate was
   * created via API after the page first loaded.
   *
   * Delegates to {@link BasePage.resilientDblClickRow} so the dblclick →
   * navigation gesture is hardened against DevExtreme spinner overlays,
   * virtual rendering and resolver/guard first-emission races. The
   * method exits once the URL matches one of the takeoff-flow routes so
   * the caller can immediately construct an `EstimatePage` and call
   * `waitForReady()`.
   *
   * @param name - Exact estimate name whose row should be opened.
   */
  async goToEstimate(name: string): Promise<void> {
    const expectedUrlPattern =
      /\/(estimate-takeoff|graphical-takeoff|takeoff-options|estimate-landing-page)/;
    // 90 s per attempt: takeoff routing on dev sometimes pays an extra
    // wait for layers-tree fetches that come back with transient CORS /
    // 5xx (observed for accounts whose data region differs from the
    // layers forest origin). The app retries before completing the
    // navigation, so we need headroom beyond the default 60 s.
    const perAttemptTimeoutMs = 90_000;
    // 2 total attempts: the orchestration effect (`loadAndSelectEstimate`)
    // can silently no-op when the resolver's first emission from
    // `selectedEstimate$` / `customerForestId$` arrives before NgRx is
    // fully hydrated. Reloading `/all-estimates` re-runs
    // `AllEstimatesResolverService` and the post-login bootstrap chain,
    // which gives the second attempt fresh state to navigate against.
    const maxAttempts = 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      // Dblclick the Name cell directly (single source of truth via
      // `estimateNameCell`, which is also what the readiness check uses).
      // DevExtreme bubbles cell-level dblclicks up to `onRowDblClick`, so
      // the production handler still fires; targeting the cell gives us a
      // tighter, name-unique locator than `.dx-data-row` filtered by text.
      //
      // No explicit `nameCell.waitFor` or `.dx-loadpanel` wait here:
      // `resilientDblClickRow` opens with the canonical preamble
      // (LoadPanel-not-visible + mep-spinner-background-hidden +
      // mep-connection-interrupted-hidden + row-toBeVisible), so a
      // duplicate local copy would double-check the same gates and
      // burn the per-attempt budget without adding coverage.
      const nameCell = this.estimateNameCell(name);

      try {
        await this.resilientDblClickRow(
          nameCell,
          expectedUrlPattern,
          `goToEstimate(${name}) attempt ${attempt}/${maxAttempts}`,
          perAttemptTimeoutMs
        );
        return;
      } catch (err) {
        if (attempt === maxAttempts) {
          throw err;
        }
        console.warn(
          `[AllEstimatesPage] goToEstimate("${name}") attempt ${attempt} ` +
            `did not navigate within ${perAttemptTimeoutMs} ms. Reloading ` +
            `/all-estimates and retrying. Underlying error: ` +
            `${err instanceof Error ? err.message : String(err)}`
        );
        await this.goto();
      }
    }
    // Unreachable on the current `maxAttempts = 2` (the loop always
    // returns on success or throws on the final attempt), but the
    // compiler can't prove that from a numeric constant. Defensive
    // throw makes the invariant explicit so a future refactor that
    // makes `maxAttempts` a parameter can't silently regress to
    // `return undefined`.
    throw new Error(
      `[AllEstimatesPage] BUG: goToEstimate("${name}") loop exited ` +
        `without navigating — check maxAttempts (currently ${maxAttempts}).`
    );
  }
}
