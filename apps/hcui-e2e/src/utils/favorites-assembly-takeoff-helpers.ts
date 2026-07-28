/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures/index';
import type { ISharedTakeoffEstimate, LineItemCleanupFixture } from '../fixtures/index';
import type { IEstimateLineItem } from '../core/configuration/types';
import type { AuditTrailGridPage } from '../pages/audit-trail-grid.page';
import { navigateToEstimate } from './navigate-to-estimate';
import { generateRunId } from './run-id';
import { FAVOURITE_LIST_DESCRIPTION_PREFIX } from '../apis/favorites/favorites';
import type { Favorites } from '../apis/favorites/favorites';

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
 * Parameters for {@link setUpFavoritesTestList}.
 */
export interface FavoritesListSetupParams {
  /** The `favoritesApi` test fixture. */
  readonly favoritesApi: Favorites;
  /** Exact assembly description to resolve and add to the new list. */
  readonly assemblyName: string;
  /**
   * Invoked immediately after `createList` succeeds, BEFORE
   * `addAssemblyByDescription` runs. Lets the caller stash the list id into
   * its own module-scoped `beforeEach` state right away — so that if the
   * later `addAssemblyByDescription` step throws, the caller's `afterEach`
   * can still clean up the list that WAS successfully created. This
   * preserves the robustness of the original per-spec inline implementation,
   * where the id was assigned to the cleanup variable before the
   * assembly-add call that could fail.
   */
  readonly onListCreated?: (listId: string) => void;
}

/**
 * Per-test favourites-list handle returned by {@link setUpFavoritesTestList}.
 * The caller's `beforeEach` should assign both fields into its own
 * module-scoped `let` bindings — Playwright hooks in different spec files
 * cannot share state via a helper-local closure.
 */
export interface FavoritesListHandle {
  /** Id of the list created for this test — pass to {@link tearDownFavoritesTestList}. */
  readonly favoriteListIdForCleanup: string;
  /**
   * Exact description of the list created for this test. Required by
   * `FavoritesTabPage.selectFavoriteList` — the Favourites tab is a
   * LIST-PICKER matched on visible text, so this MUST be the same string
   * used at creation time.
   */
  readonly favoriteListDescription: string;
}

/**
 * Shared `beforeEach` lifecycle for all Favourites-tab assembly takeoff
 * specs (HON-38428 length+count, HON-38426 count-only).
 *
 * Performs the same three steps every Favourites-tab takeoff spec needs
 * before the UI flow starts:
 *   1a. Prefix-scoped reset of the user's run-created favourites lists
 *       (`deleteRunCreatedListsForCurrentUser`). Performed in `beforeEach`
 *       (not `afterEach`) for two reasons: the first test in a worker has no
 *       prior `afterEach` to lean on, and a previous test's failed cleanup
 *       would otherwise leak residue into the next test. The sweep is
 *       scoped to `FAVOURITE_LIST_DESCRIPTION_PREFIX` (see Favorites.ts) so
 *       it cannot delete a concurrent sibling worker's freshly-created list
 *       — the HON-38428 review fix for the "workers > 1 in the future"
 *       forecast.
 *   1b. Create a new, unique-per-run favourites list. The description MUST
 *       start with `FAVOURITE_LIST_DESCRIPTION_PREFIX` — both ends import
 *       the same constant so drift is a compile error, not a runtime
 *       mystery.
 *   1c. Resolve `assemblyName`'s Topaz id and add it to the new list.
 *
 * @returns `{ favoriteListIdForCleanup, favoriteListDescription }` for the
 *   caller to stash into its own module-scoped `let` bindings.
 */
export async function setUpFavoritesTestList(params: FavoritesListSetupParams): Promise<FavoritesListHandle> {
  const { favoritesApi, assemblyName, onListCreated } = params;

  // Step 1a — prefix-scoped reset of the user's run-created favourites lists.
  await favoritesApi.deleteRunCreatedListsForCurrentUser();

  // Step 1b — create a unique-per-run favourites list.
  const favoriteListDescription = `${FAVOURITE_LIST_DESCRIPTION_PREFIX}${generateRunId()}`;
  const list = await favoritesApi.createList(favoriteListDescription);
  onListCreated?.(list.id);

  // Step 1c — resolve assembly id + POST the item to the list. The Favorites
  // client owns the two-step (Topaz search + content-list-management add) —
  // the caller only sees a single call.
  await favoritesApi.addAssemblyByDescription(list.id, assemblyName);

  return { favoriteListIdForCleanup: list.id, favoriteListDescription };
}

/**
 * Parameters for {@link tearDownFavoritesTestList}.
 */
export interface FavoritesListTeardownParams {
  /** The `favoritesApi` test fixture. */
  readonly favoritesApi: Favorites;
  /**
   * Id of the list to delete, as returned by {@link setUpFavoritesTestList}.
   * `undefined` is treated as a no-op — guards the case where `beforeEach`
   * threw before the list was ever created.
   */
  readonly favoriteListIdForCleanup: string | undefined;
  /**
   * Spec-specific tag included in the cleanup-failure annotation (e.g.
   * `"FavoritesAssemblyTakeoff"`, `"FavoritesCountTrimbleAssemblyTakeoff"`)
   * so a failure is traceable to its originating spec in the HTML report.
   */
  readonly logPrefix: string;
}

/**
 * Shared `afterEach` lifecycle for all Favourites-tab assembly takeoff specs.
 *
 * Targeted delete of ONLY the list this test created — the pre-test reset in
 * {@link setUpFavoritesTestList} already unconditionally sweeps residues, so
 * this is the well-behaved, specific cleanup. Best-effort: a delete failure
 * is recorded via `test.info().annotations.push(...)` (visible in the
 * Playwright HTML report) rather than thrown, so a transient backend hiccup
 * on cleanup never fails the test result.
 */
export async function tearDownFavoritesTestList(params: FavoritesListTeardownParams): Promise<void> {
  const { favoritesApi, favoriteListIdForCleanup, logPrefix } = params;
  if (!favoriteListIdForCleanup) return;

  try {
    await favoritesApi.deleteList(favoriteListIdForCleanup);
  } catch (e) {
    test.info().annotations.push({
      type: 'cleanup-warning',
      description: `[${logPrefix}] Failed to delete favourites list ${favoriteListIdForCleanup}: ${e instanceof Error ? e.message : String(e)}`,
    });
  }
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
  // When a dimension is omitted, assert the panel actually disabled the
  // corresponding input rather than silently trusting the assembly's catalog
  // classification — without this guard, a regression that wrongly
  // re-enables a disabled input would go unnoticed by the flow itself (only
  // an incidental follow-on assertion elsewhere might catch it).
  if (length !== undefined) {
    await panel.fillLength(length);
  } else {
    expect(
      await panel.isLengthEnabled(),
      '[FavoritesAssemblyTakeoffFlow] `length` was omitted (count-only assembly) but the panel ' +
        'reports the length input as ENABLED. Expected it to be disabled for this assembly.'
    ).toBe(false);
  }
  if (count !== undefined) {
    await panel.fillCount(count);
  } else {
    expect(
      await panel.isCountEnabled(),
      '[FavoritesAssemblyTakeoffFlow] `count` was omitted (length-only assembly) but the panel ' +
        'reports the count input as ENABLED. Expected it to be disabled for this assembly.'
    ).toBe(false);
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

  // Row-existence gate — poll until at least one row matches `assemblyName`.
  // `rowByDescription` performs SUBSTRING matching (see its JSDoc in
  // audit-trail-grid.page.ts), so a strict-mode `.waitFor()` directly on the
  // locator would throw if a shared test environment ever renders more than
  // one matching row — a real, previously-tolerated scenario. `.poll(...count())`
  // tolerates that and matches the pattern used everywhere else in the suite
  // (see docs/playwright-testing/assertions.md).
  await expect
    .poll(async () => auditTrail.rowByDescription(assemblyName).count(), { timeout: 60_000 })
    .toBeGreaterThan(0);

  // Resolve the parent row's EXACT description text. Exact-equality match
  // defends against typography drift (straight vs curly quote, en-dash, etc.)
  // between the search term and the rendered cell text.
  const allDescriptions = await auditTrail.itemDescriptionCells.allInnerTexts();
  const parentDescription = allDescriptions.map((s) => s.trim()).find((t) => t === assemblyName) ?? '';

  return { auditTrail, rowCountBefore, created, parentDescription };
}
