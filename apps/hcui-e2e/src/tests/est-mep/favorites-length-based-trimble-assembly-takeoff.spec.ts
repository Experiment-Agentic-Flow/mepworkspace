/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-favorites-length-based-trimble-assembly-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from '../../fixtures/index';
import {
  runFavoritesAssemblyTakeoffFlow,
  setUpFavoritesTestList,
  tearDownFavoritesTestList,
} from '../../utils/favorites-assembly-takeoff-helpers';
import { assertSingleAuditRowMatches, verifyAuditTrailChildren } from '../../utils/audit-trail-assertions';

/**
 * Take off a length-only Trimble Assembly from the
 * Estimate's Favourites tab and verify the audit-trail row(s).
 *
 * Sibling to `favorites-assembly-takeoff.spec.ts` (length+count) and
 * `favorites-count-based-trimble-assembly-takeoff.spec.ts` (count-only).
 * The assembly under test (`12 x 3" EB Duct Bank`) is the same length-only
 * Trimble assembly validated via the Assemblies tab in
 * `estimate-assembly-length-takeoff.spec.ts`.
 *
 * The Favourites tab flow is identical to the sibling specs; the only
 * differences are:
 *   - The assembly added to the favourites list in Step 1c is length-only
 *     (the count input is disabled on the takeoff panel).
 *   - Step 6 fills only `length` — `count` is intentionally omitted.
 *   - The audit-trail parent row's `count` cell is expected to be 0
 *     (empty cell normalised to zero).
 *
 * Full flow (mirrors the ticket's 8-step plan):
 *
 *   Pre-test (API)
 *     1a. Reset run-created favourites lists
 *         (`favoritesApi.deleteRunCreatedListsForCurrentUser`).
 *     1b. Create a new favourites list named
 *         `${FAVOURITE_LIST_DESCRIPTION_PREFIX}<runId>`.
 *     1c. Resolve the length-only assembly's Topaz `assemblyId` via
 *         catalog search, then POST the assembly to the list via
 *         `favoritesApi.addAssemblyByDescription`.
 *
 *   Test body (UI)
 *     2.  Open the Estimate detail page.
 *     3.  Open the Favourites tab.
 *     4.  Pick the test list in the left filter tree.
 *     5.  Select first result row; click Takeoff.
 *     6.  Fill length=10; click Commit (count input is disabled).
 *     7a. Verify the audit-trail PARENT row: length=10, count=0,
 *         origin="Manual", drawingId="No drawing".
 *     7b. Expand the parent row and verify child rows positionally
 *         against the create POST `children` array.
 *
 *   afterEach
 *     8a. Delete line items via `lineItemCleanup` fixture.
 *     8b. Delete the favourites list via `favoritesApi.deleteList`.
 */
test.describe('Favourites tab length-only Trimble Assembly takeoff', () => {
  // 300 s covers: API setup (deleteRunCreated + createList + addAssembly)
  // + navigate-to-estimate + Favourites tab flow + 60 s audit-trail poll.
  test.setTimeout(300_000);

  /**
   * Assembly name — populated in `beforeAll` to avoid failing test
   * discovery when the `testData` key is absent from the active env JSON.
   */
  let assemblyName: string;

  test.beforeAll(async ({ envConfig }) => {
    assemblyName = envConfig.testData.trimbleAssemblyNameDuct;
  });

  /** Length to commit. No count — this is a length-only assembly. */
  const length = '10';

  let favoriteListIdForCleanup: string | undefined;
  let favoriteListDescription: string | undefined;

  test.beforeEach(async ({ favoritesApi }) => {
    favoriteListIdForCleanup = undefined;
    favoriteListDescription = undefined;

    // Steps 1a-1c (prefix-scoped reset, create list, add assembly) are
    // shared with the sibling specs — see `setUpFavoritesTestList`'s JSDoc in
    // `favorites-assembly-takeoff-helpers.ts` for the full rationale.
    // `onListCreated` stashes the id as soon as the list exists so `afterEach`
    // can still clean it up if a later setup step (e.g. adding the assembly)
    // throws.
    const result = await setUpFavoritesTestList({
      favoritesApi,
      assemblyName,
      onListCreated: (listId) => {
        favoriteListIdForCleanup = listId;
      },
    });
    favoriteListIdForCleanup = result.favoriteListIdForCleanup;
    favoriteListDescription = result.favoriteListDescription;
  });

  test.afterEach(async ({ favoritesApi }) => {
    // Step 8b — targeted delete of the favourites list created by this test.
    // Shared with the sibling specs — see `tearDownFavoritesTestList`'s JSDoc.
    await tearDownFavoritesTestList({
      favoritesApi,
      favoriteListIdForCleanup,
      logPrefix: 'FavoritesLengthTrimbleAssemblyTakeoff',
    });
    favoriteListIdForCleanup = undefined;
    favoriteListDescription = undefined;
  });

  test('should take off a length-only Trimble Assembly from a favourites list and record the audit trail row', async ({
    page,
    sharedTakeoffEstimate,
    lineItemCleanup,
    estimatesApi,
  }) => {
    if (!favoriteListDescription) {
      throw new Error(
        '[FavoritesLengthTrimbleAssemblyTakeoff] beforeEach did not populate ' +
          '`favoriteListDescription`. This should be impossible; check ' +
          'the beforeEach for early-throw paths.'
      );
    }

    // Steps 2–7: navigate, open Favourites tab, select list, takeoff, commit.
    // `count` is intentionally omitted — this is a length-only assembly
    // whose count input is disabled on the panel.
    const { auditTrail, rowCountBefore, created, parentDescription } = await runFavoritesAssemblyTakeoffFlow({
      page,
      sharedTakeoffEstimate,
      lineItemCleanup,
      favoriteListDescription,
      assemblyName,
      length,
    });

    expect(
      parentDescription,
      "[FavoritesLengthTrimbleAssemblyTakeoff] could not resolve the parent assembly's exact " +
        'description text — the row-existence poll passed but no description cell matches ' +
        '`assemblyName` on re-read. Likely a grid re-render race or a typographic mismatch ' +
        '(straight vs curly quote, hyphen vs en-dash).'
    ).toBeTruthy();

    // Row-count delta — at least one new audit-trail row.
    await expect
      .poll(async () => auditTrail.itemDescriptionCells.count(), { timeout: 30_000 })
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Cardinality guard — fail loudly if more than one parent row carries this description.
    await auditTrail.expectExactlyOneRow(assemblyName);

    // Step 7a — Stable-subset cell assertions.
    //   - length → 10 (typed in step 6).
    //   - count  → 0 (empty cell — length-only assembly, count input disabled).
    //   - origin → "Manual" — no graphical takeoff performed.
    //   - drawingId → "No drawing" — non-drawing estimate.
    await assertSingleAuditRowMatches(auditTrail, parentDescription, {
      text: { origin: 'Manual', drawingId: 'No drawing' },
      numeric: { length: Number(length), count: 0 },
    });

    // Step 7b — Verify child rows. This assembly decomposes into components;
    // a zero-children response is a catalog or saga regression.
    const apiChildrenSeen = Array.isArray(created.children) ? (created.children as readonly unknown[]).length : 0;
    expect(
      apiChildrenSeen,
      `[FavoritesLengthTrimbleAssemblyTakeoff] Step 7b contract violation — ` +
        `the create POST returned ${apiChildrenSeen} children for "${assemblyName}". ` +
        `This length-only assembly is expected to decompose into component line items; ` +
        `a zero-children response indicates a catalog or saga regression.`
    ).toBeGreaterThan(0);

    await verifyAuditTrailChildren(auditTrail, created, parentDescription, 'FavoritesLengthTrimbleAssemblyTakeoff');

    // Happy-path explicit delete proves the API works and clears the stash so
    // fixture teardown becomes a no-op.
    await lineItemCleanup.deleteAll(estimatesApi);
  });
});
