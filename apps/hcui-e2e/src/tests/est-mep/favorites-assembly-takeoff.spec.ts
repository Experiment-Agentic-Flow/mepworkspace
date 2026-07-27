/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-favorites-assembly-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from '../../fixtures/index';
import { generateRunId } from '../../utils/run-id';
import { FAVOURITE_LIST_DESCRIPTION_PREFIX } from '../../apis/favorites/favorites';
import { runFavoritesAssemblyTakeoffFlow } from '../../utils/favorites-assembly-takeoff-helpers';
import { assertSingleAuditRowMatches, verifyAuditTrailChildren } from '../../utils/audit-trail-assertions';

/**
 * HON-38428 — Take off a length+count Trimble Assembly from the
 * Estimate's Favourites tab and verify the audit-trail row(s).
 *
 * Full flow (mirrors the ticket's 8-step plan):
 *
 *   Pre-test (API)
 *     1a. Reset every **run-created** favourites list owned by the
 *         logged-in user under the `[Estimating:Favorites, <region>]`
 *         category pair — i.e. lists whose description starts with
 *         `FAVOURITE_LIST_DESCRIPTION_PREFIX` ("FavouriteList-"). The
 *         test starts from a known-empty state with respect to lists
 *         this suite owns. Required because favourites are user-
 *         scoped persisted state that survives across test runs; a
 *         residual list from a crashed prior run would skew step-3
 *         list-picker results. Lists a human or another tool created
 *         against the same account with a different prefix are
 *         preserved.
 *     1b. Create a new favourites list named
 *         `${FAVOURITE_LIST_DESCRIPTION_PREFIX}<runId>` (unique per
 *         run — Date.now()+randomUUID suffix). The list is tagged
 *         with both categories so it surfaces in the Estimate's
 *         Favourites tab. The prefix MUST come from the shared
 *         constant — the prefix is a contract between this site and
 *         `deleteRunCreatedListsForCurrentUser` (see Favorites.ts
 *         JSDoc).
 *     1c. Resolve `1 1/2" PVC in Slab - 3 #1 THHN Copper`'s Topaz
 *         `assemblyId` via catalog search, then POST the assembly to
 *         the list via `POST /contentlist/lists/{listId}/items`
 *         (source = "Assemblies", sourceIdentifier = assemblyId).
 *
 *   Test body (UI)
 *     2.  Open the Estimate detail page via the All Estimates double-
 *         click (`EstimatePage.waitForReady`).
 *     3.  Click the Favourites tab (`openFavouritesTab`).
 *     4.  Pick the test list (`FavouriteList-<runId>`) in the left
 *         tree — the favourites tab is a LIST-PICKER, not a free-text
 *         search; verified against the failure screenshot in
 *         `dist/playwright-report/hcui-e2e/data/b791410ee7bba88aed0a3e1f6d592bedccf509ce.png`
 *         and the product code (favourites adapter sets
 *         `keywordSearchSupported = false`,
 *         `filterCategoriesSupported = true` — see
 *         `FavoritesTabPage`'s class JSDoc for the full pointer
 *         chain). Click first row, click Takeoff.
 *     5.  Click Takeoff — opens the assembly takeoff side panel.
 *     6.  Fill length=10, count=5, click Commit. Capture the create
 *         POST response (parent line item + children) BEFORE the commit
 *         dispatches by registering `page.waitForResponse(...)` first
 *         (HON-38228 race-prevention pattern).
 *     7a. Verify the audit-trail PARENT row carries length, count,
 *         origin="Manual", drawingId="No drawing", and the assembly's
 *         description. Stable-subset assertion — same shape HON-38340
 *         uses for the Assemblies-tab flow; derived columns are skipped
 *         for the same regional-formula resilience reasons documented
 *         in `estimate-assembly-takeoff.spec.ts`.
 *     7b. Expand the parent row and verify the assembly's CHILD
 *         components against the create POST's `children` payload —
 *         positional cardinality and per-row description match. This
 *         is the "verify from backend, parent + children" depth the
 *         HON-38428 reviewer asked for, scaled to what
 *         `snapshotAllAssemblyDetailRows` exposes today on develop
 *         without pulling in HON-38420's dynamic verifier (which is
 *         module-scoped to its own spec and not yet a shared helper).
 *     8.  (afterEach) Delete the created line items via API, then
 *         delete ONLY the favourites list created above (not all of
 *         them — the post-test cleanup is targeted, unlike the
 *         pre-test reset).
 *
 * Why pre-test reset is PREFIX-SCOPED, not unfiltered
 *   The first iteration of this spec used an unfiltered
 *   `deleteAllListsForCurrentUser()` modelled after the C#
 *   automation repo's `EstimationMEPTestFixture.ResetData()`. The
 *   HON-38428 review flagged the latent race: if `workers` is ever
 *   raised above 1 (forecast as suite execution time grows), the
 *   unfiltered sweep can delete a sibling worker's freshly-created
 *   list between create and select, producing flake that is nearly
 *   impossible to reproduce locally. The fix scopes the sweep to
 *   the suite's own run-prefix (`FAVOURITE_LIST_DESCRIPTION_PREFIX`),
 *   matching HON-38417's `deleteResidualLists(prefix)` pattern for
 *   Custom Libraries. The reset is now:
 *     - **Bearer-token-scoped** — only the current user's lists.
 *     - **Category-scoped** — only `[Estimating:Favorites, region]`.
 *     - **Prefix-scoped** — only lists this suite created.
 *   so a residual `FavouriteList-...` from a crashed prior run is
 *   cleaned up, but a human-curated list (or a future sibling spec's
 *   list under a different prefix) is preserved.
 *
 *   The deliberate divergence from the C# repo's unfiltered pattern
 *   means this method becomes the reference implementation for
 *   prefix-scoped cleanup; when the C# resets (Projects / Estimates /
 *   WBS / `Estimating:ItemLibrary`) are migrated, they should adopt
 *   the same shape.
 */
test.describe('HON-38428 — Favourites tab assembly takeoff', () => {
  // Per-test budget. Mirrors HON-38340 / HON-38420 — the per-test
  // workflow comfortably exceeds the global 30 s default once the API
  // setup (reset + create list + Topaz search + add item) and the
  // worker's first-use `sharedTakeoffEstimate` provisioning are added
  // to the navigation + takeoff + audit-verification budget. 300 s
  // preserves headroom for the dblclick / search / detail-row
  // verification poll chains that can each spend tens of seconds on
  // a cold Stage worker.
  test.setTimeout(300_000);

  // The assembly under test. Matches the ticket screenshot and the
  // catalog name HON-38340 already validates against the Assemblies
  // tab flow, so the Topaz catalog id is known to be resolvable for
  // the test customer's region (US/CA Electrical NA).
  //
  // Populated in `test.beforeAll` (not eagerly at `describe` scope) so a
  // missing/blank `testData` key in the active environment JSON only fails
  // THIS spec's tests, rather than throwing while Playwright imports every
  // matching spec file during test discovery — which can abort collection
  // for unrelated spec files.
  let assemblyName: string;

  test.beforeAll(async ({ envConfig }) => {
    assemblyName = envConfig.testData.trimbleAssemblyNameLengthAndCount;
  });

  // Length + count match HON-38340's values. Aligning these is
  // intentional — if a future regression breaks the assembly takeoff
  // path in a way that depends on numeric values, both specs will
  // fail with the same expected vs actual pattern, making the
  // regression's blast radius obvious.
  const length = '10';
  const count = '5';

  // Per-test mutable state. Mirrors the pattern from
  // `estimate-assembly-takeoff.spec.ts` / `estimate-assembly-edit-and-re-takeoff.spec.ts`
  // — declared at describe scope so `beforeEach` populates them and
  // `afterEach` can clean up regardless of where in the body the test
  // throws. Set to `undefined` at the top of each beforeEach so a
  // failed afterEach in one test cannot leak ids into the next.
  //
  // `favoriteListDescription` is hoisted here (rather than computed
  // again inside the test body) because the UI step
  // (`FavoritesTabPage.selectFavoriteList`) needs the EXACT same
  // description string that the API step used when calling
  // `POST /contentlist/lists` — the favourites tree row is matched on
  // its visible text, and any drift between the two would be a silent
  // "list not found" timeout downstream.
  let favoriteListIdForCleanup: string | undefined;
  let favoriteListDescription: string | undefined;

  test.beforeEach(async ({ favoritesApi }) => {
    // Reset state from any prior test in the same worker.
    favoriteListIdForCleanup = undefined;
    favoriteListDescription = undefined;

    // Step 1a — prefix-scoped reset of the user's run-created
    // favourites lists. Performed in beforeEach (not afterEach) for
    // two reasons:
    //   - First test in a worker has no prior afterEach to lean on,
    //     so the only way to guarantee a clean start is to reset on
    //     the way IN.
    //   - If a previous test's afterEach failed (e.g. a transient
    //     500 on DELETE), the next test would inherit the residue.
    //     Resetting in beforeEach makes each test self-healing.
    //
    // The sweep is scoped to `FAVOURITE_LIST_DESCRIPTION_PREFIX`
    // (see Favorites.ts) so it cannot delete a concurrent sibling
    // worker's freshly-created list — the HON-38428 review fix for
    // the "workers > 1 in the future" forecast.
    await favoritesApi.deleteRunCreatedListsForCurrentUser();

    // Step 1b — create the favourites list. The description MUST
    // start with `FAVOURITE_LIST_DESCRIPTION_PREFIX` because
    // `deleteRunCreatedListsForCurrentUser` only sweeps lists whose
    // description carries that prefix; any drift would orphan this
    // list in the dev tenant forever. Both ends import the same
    // constant from Favorites.ts so the drift is a compile error,
    // not a runtime mystery.
    //
    // Unique-per-run name so a pathological scenario where the
    // reset above silently skipped a row still cannot collide on
    // create (`POST /contentlist/lists` enforces uniqueness within
    // a user/category scope).
    //
    // `generateRunId()` is sourced from the shared `Utils/run-id`
    // helper rather than inlined — the helper's JSDoc explicitly
    // calls out per-spec copies as a DRY trap (also confirmed by
    // sibling specs CreateProject / EstimateItemTakeoff /
    // EstimateItemTakeoffLength / EstimateCustomLibraryItemTakeoff
    // which all import the same helper). Keeping the shape unified
    // means a future worker-aware upgrade (e.g. mixing
    // `workerInfo.workerIndex` into the run-id) is a one-file
    // change across the suite.
    favoriteListDescription = `${FAVOURITE_LIST_DESCRIPTION_PREFIX}${generateRunId()}`;
    const list = await favoritesApi.createList(favoriteListDescription);
    favoriteListIdForCleanup = list.id;

    // Step 1c — resolve assembly id + POST the item to the list.
    // The Favorites client owns the two-step (Topaz search + content-
    // list-management add) — the test only sees a single call.
    await favoritesApi.addAssemblyByDescription(list.id, assemblyName);
  });

  test.afterEach(async ({ favoritesApi }) => {
    // Step 8 — delete the SPECIFIC favourites list this test
    // created, not all of them. The pre-test reset already
    // unconditionally nukes residues; the post-test delete is the
    // targeted, well-behaved cleanup. Best-effort so the run does
    // not red-flag on a transient backend hiccup.
    if (favoriteListIdForCleanup) {
      try {
        await favoritesApi.deleteList(favoriteListIdForCleanup);
      } catch (e) {
        console.error(
          `[FavoritesAssemblyTakeoff] Failed to delete favourites ` +
            `list ${favoriteListIdForCleanup}: ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    favoriteListIdForCleanup = undefined;
    favoriteListDescription = undefined;
  });

  test('takes off a length+count assembly from a favourites list and verifies the audit trail', async ({
    page,
    sharedTakeoffEstimate,
    lineItemCleanup,
    estimatesApi,
  }) => {
    if (!favoriteListDescription) {
      throw new Error(
        '[FavoritesAssemblyTakeoff] beforeEach did not populate ' +
          '`favoriteListDescription`. This should be impossible; check ' +
          'the beforeEach for early-throw paths.'
      );
    }

    // Steps 2–7: navigate, open Favourites tab, select list, takeoff, commit.
    const { auditTrail, rowCountBefore, created, parentDescription } = await runFavoritesAssemblyTakeoffFlow({
      page,
      sharedTakeoffEstimate,
      lineItemCleanup,
      favoriteListDescription,
      assemblyName,
      length,
      count,
    });

    expect(
      parentDescription,
      "[FavoritesAssemblyTakeoff] could not resolve the parent assembly's exact description text — " +
        'the row-existence poll passed but no description cell matches `assemblyName` on re-read. ' +
        'Likely a grid re-render race or a typographic mismatch (straight vs curly quote, hyphen vs en-dash).'
    ).toBeTruthy();

    // Row-count delta.
    await expect
      .poll(async () => auditTrail.itemDescriptionCells.count(), { timeout: 30_000 })
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Cardinality guard — fail loudly if MORE than one parent row carries this description.
    await auditTrail.expectExactlyOneRow(assemblyName);

    // Step 7a — Stable-subset cell assertions (length, count, origin, drawingId).
    await assertSingleAuditRowMatches(auditTrail, parentDescription, {
      text: { origin: 'Manual', drawingId: 'No drawing' },
      numeric: { length: Number(length), count: Number(count) },
    });

    // Step 7b — Verify child rows. This assembly is a count+length composite
    // that MUST decompose; a zero-children response is a regression.
    const apiChildrenSeen = Array.isArray(created.children) ? (created.children as readonly unknown[]).length : 0;
    expect(
      apiChildrenSeen,
      `[FavoritesAssemblyTakeoff] Step 7b contract violation — ` +
        `the create POST returned ${apiChildrenSeen} children for "${assemblyName}". ` +
        `This assembly is a count+length composite expected to decompose into multiple ` +
        `component line items; a zero-children response indicates a catalog or saga regression.`
    ).toBeGreaterThan(0);

    await verifyAuditTrailChildren(auditTrail, created, parentDescription, 'FavoritesAssemblyTakeoff');

    // Happy-path explicit delete proves the API works and clears the stash so
    // fixture teardown becomes a no-op.
    await lineItemCleanup.deleteAll(estimatesApi);
  });
});
