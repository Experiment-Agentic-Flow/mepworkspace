/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Page } from '@playwright/test';
import { expect } from '../fixtures/index';
import type { ISharedTakeoffEstimate, LineItemCleanupFixture } from '../fixtures/index';
import type { IEstimateLineItem } from '../core/configuration/types';
import type { AuditTrailGridPage } from '../pages/audit-trail-grid.page';
import { navigateToEstimate } from './navigate-to-estimate';

/**
 * Parameters for {@link runFavoritesAssemblyTakeoffFlow}.
 *
 * `favoriteListDescription` is the EXACT list name that was used when calling
 * `favoritesApi.createList(description)` in `beforeEach` — the Favourites tab
 * is a LIST-PICKER (not a free-text search), so the helper selects the list by
 * matching its visible text. Any drift between the API creation name and this
 * parameter would be a silent "list not found" timeout.
 *
 * `length` / `count` mirror the panel inputs:
 *   - For a length+count assembly (HON-38428): supply both.
 *   - For a count-only assembly (HON-38426): supply `count` only.
 *   - For a length-only assembly: supply `length` only.
 */
export interface FavoritesAssemblyTakeoffFlowParams {
  /** Playwright Page belonging to the worker-scoped logged-in context. */
  readonly page: Page;
  /** Worker-scoped seeded estimate (project + estimate ids and names). */
  readonly sharedTakeoffEstimate: ISharedTakeoffEstimate;
  /**
   * Per-test cleanup fixture. The helper calls `setEstimateId` and `stashIds`
   * so the test never has to manage line-item cleanup bookkeeping directly.
   * The caller is responsible for calling `deleteAll` on the happy path
   * (or relying on the fixture's teardown on failure).
   */
  readonly lineItemCleanup: LineItemCleanupFixture;
  /**
   * Exact description of the favourites list created in `beforeEach` via
   * `favoritesApi.createList(description)`. Used by
   * `FavoritesTabPage.selectFavoriteList` to click the matching tree row.
   * Must be the same string (including run-id suffix) used at creation time.
   */
  readonly favoriteListDescription: string;
  /**
   * Exact assembly description to search for and take off. Used both as the
   * item to locate in the results grid and as the description to resolve in
   * the audit-trail after commit.
   */
  readonly assemblyName: string;
  /**
   * Length value to type into the panel's length input.
   * Omit for count-only assemblies.
   */
  readonly length?: string;
  /**
   * Count value to type into the panel's count input.
   * Omit for length-only assemblies.
   */
  readonly count?: string;
}

/**
 * Values returned by {@link runFavoritesAssemblyTakeoffFlow} for use in the
 * post-commit assertions inside the spec.
 */
export interface FavoritesAssemblyTakeoffFlowResult {
  /** Open audit-trail grid page ready for assertions. */
  readonly auditTrail: AuditTrailGridPage;
  /**
   * Audit-trail row count captured BEFORE the commit so specs can assert a
   * delta (rowCountAfter >= rowCountBefore + 1) rather than an absolute count.
   */
  readonly rowCountBefore: number;
  /**
   * Normalised create POST response. Required by child-verification callers
   * (`verifyAuditTrailChildren`) which need the `children` array from the
   * API, and by the `expect(apiChildrenSeen).toBeGreaterThan(0)` guard that
   * precedes that call.
   */
  readonly created: IEstimateLineItem;
  /**
   * Exact description text of the parent assembly row as read from the
   * audit-trail grid after the commit. Resolved by exact-equality match on
   * `assemblyName`. If the grid renders the assembly name with characters
   * that differ from the search term (typographic quote, en-dash, etc.)
   * this will be the empty string and the caller's
   * `expect(parentDescription).toBeTruthy()` will fail with a targeted
   * message.
   */
  readonly parentDescription: string;
}

/**
 * Shared UI test-body flow for all Favourites-tab assembly takeoff specs.
 *
 * Encapsulates the steps shared by HON-38428 (length+count assembly) and
 * HON-38426 (count-only assembly), leaving only the post-commit assertions
 * in each spec. Analogous to `runAssemblyTakeoffFlow` for the Assemblies tab.
 *
 * Steps performed:
 *   1. `lineItemCleanup.setEstimateId` — register estimate id for teardown
 *      before any side-effecting UI step.
 *   2. Navigate to `/all-estimates`; wait for and double-click the seeded
 *      estimate row.
 *   3. Capture the audit-trail row count baseline (`rowCountBefore`).
 *   4. Open the Favourites tab.
 *   5. `selectFavoriteList(favoriteListDescription)` — click the tree row
 *      whose visible text matches the list created in `beforeEach`.
 *   6. `selectFirstResult()` → `clickTakeoff()` — open the assembly panel.
 *   7. `fillLength(length)` if provided; `fillCount(count)` if provided.
 *      Order matters: `calculateAssemblyPriceLabor$` debounces with
 *      `debounceTime(100)` — length-then-count coalesces both edits into a
 *      single recalculate round-trip.
 *   8. Register the commit POST listener immediately before `clickCommit`
 *      (HON-38228 race-prevention pattern). The `/assemblies/create` POST
 *      is only dispatched by the commit click itself, so registering here
 *      preserves the full 60 s budget for the earlier UI steps.
 *   9. `clickCommit()` — capture + validate + normalise the API response.
 *  10. `lineItemCleanup.stashIds(created)` — register parent + children ids.
 *  11. Confirm the panel auto-closes.
 *  12. Open the Audit Trail tab; poll for row existence; resolve
 *      `parentDescription`.
 *
 * @returns `{ auditTrail, rowCountBefore, created, parentDescription }`
 */
export async function runFavoritesAssemblyTakeoffFlow(
  params: FavoritesAssemblyTakeoffFlowParams
): Promise<FavoritesAssemblyTakeoffFlowResult> {
  const { page, sharedTakeoffEstimate, lineItemCleanup, favoriteListDescription, assemblyName, length, count } = params;

  // Navigate to the seeded estimate; registers estimate id for cleanup before
  // any side-effecting UI step (delegated to navigateToEstimate).
  const estimatePage = await navigateToEstimate(page, sharedTakeoffEstimate, lineItemCleanup);

  // Capture the audit-trail row count baseline BEFORE the commit.
  const auditTrailBefore = await estimatePage.openAuditTrailTab();
  const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

  // Open the Favourites tab.
  const favouritesTab = await estimatePage.openFavouritesTab();

  // Select the test list in the left filter tree. The Favourites tab is a
  // LIST-PICKER (keywordSearchSupported = false, filterCategoriesSupported = true)
  // — selection is by visible list name, not free-text search.
  await favouritesTab.selectFavoriteList(favoriteListDescription);

  // Select first result and open the takeoff panel.
  await favouritesTab.selectFirstResult();
  const panel = await favouritesTab.clickTakeoff();

  // Fill length then count (order matters — see debounce note in JSDoc).
  if (length !== undefined) {
    await panel.fillLength(length);
  }
  if (count !== undefined) {
    await panel.fillCount(count);
  }

  // Register the commit POST listener immediately before clickCommit.
  // The URL anchor (?|$) excludes sibling POSTs (calculate-pricelabor, update)
  // that share the same base path but fire earlier.
  const commitResponsePromise = page.waitForResponse(
    (resp) =>
      /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(resp.url()) &&
      resp.request().method() === 'POST',
    { timeout: 60_000 }
  );

  await panel.clickCommit();

  const createResponse = await commitResponsePromise;
  if (!createResponse.ok()) {
    const body = await createResponse.text().catch(() => '<unreadable body>');
    throw new Error(
      `[FavoritesAssemblyTakeoffFlow] POST /estimatelineitem/v1/<estimateId>/assemblies/create ` +
        `returned ${createResponse.status()} ${createResponse.statusText()} — ${body}`
    );
  }

  const createdRawBody = await createResponse.json();
  // v1 endpoint returns { header: {...}, components: [...] }; normalise to flat IEstimateLineItem shape.
  const created = (
    createdRawBody?.header != null
      ? { ...createdRawBody.header, children: createdRawBody.components ?? [] }
      : createdRawBody
  ) as IEstimateLineItem;

  expect(
    created.id,
    `[FavoritesAssemblyTakeoffFlow] POST /estimatelineitem/v1/<estimateId>/assemblies/create ` +
      `must return a parent line item id for cleanup. ` +
      `Actual body: ${JSON.stringify(createdRawBody).slice(0, 2000)}`
  ).toBeTruthy();

  // Stash parent + child ids via the lineItemCleanup fixture.
  lineItemCleanup.stashIds(created);

  // Confirm the panel auto-closes once the create succeeds so subsequent
  // navigation does not race against stale DOM.
  await expect(panel.panel).toBeHidden({ timeout: 30_000 });

  // Open the Audit Trail tab to reflect post-commit server state.
  const auditTrail = await estimatePage.openAuditTrailTab();

  // Row-existence gate — waits for the specific row locator to be visible before
  // attempting the description resolution below. Using waitFor is more resilient
  // than a count poll: it auto-retries on the locator level and avoids the
  // non-deterministic count-greater-than-zero flakiness pattern.
  await auditTrail.rowByDescription(assemblyName).waitFor({ state: 'visible', timeout: 60_000 });

  // Resolve the parent row's EXACT description text. Exact-equality match
  // defends against typography drift (straight vs curly quote, en-dash, etc.)
  // between the search term and the rendered cell text.
  const allDescriptions = await auditTrail.itemDescriptionCells.allInnerTexts();
  const parentDescription = allDescriptions.map((s) => s.trim()).find((t) => t === assemblyName) ?? '';

  return { auditTrail, rowCountBefore, created, parentDescription };
}
