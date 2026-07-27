/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-favorites-count-based-trimble-assembly-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from '../../fixtures/index';
import { generateRunId } from '../../utils/run-id';
import { FAVOURITE_LIST_DESCRIPTION_PREFIX } from '../../apis/favorites/favorites';
import { runFavoritesAssemblyTakeoffFlow } from '../../utils/favorites-assembly-takeoff-helpers';
import { assertSingleAuditRowMatches, verifyAuditTrailChildren } from '../../utils/audit-trail-assertions';

/**
 * HON-38426 — Take off a count-only Trimble Assembly from the
 * Estimate's Favourites tab and verify the audit-trail row(s).
 *
 * Extends HON-38428 (`favorites-assembly-takeoff.spec.ts`) to cover
 * the **count-only** assembly path via the Favourites tab. The
 * assembly under test (`1 x 15A S/P Switch (1/2" EMT)`) is the same
 * count-only Trimble assembly validated via the Assemblies tab in
 * HON-38342 (`estimate-assembly-count-takeoff.spec.ts`).
 *
 * The Favourites tab flow is identical to HON-38428; the only differences
 * are:
 *   - The assembly added to the favourites list in Step 1c is count-only
 *     (the length input is disabled on the takeoff panel).
 *   - Step 6 fills only `count` — `length` is intentionally omitted.
 *   - The audit-trail parent row's `length` cell is expected to be 0
 *     (empty cell normalised to zero).
 *
 * Full flow (mirrors the ticket's 8-step plan):
 *
 *   Pre-test (API)
 *     1a. Reset run-created favourites lists
 *         (`favoritesApi.deleteRunCreatedListsForCurrentUser`).
 *     1b. Create a new favourites list named
 *         `${FAVOURITE_LIST_DESCRIPTION_PREFIX}<runId>`.
 *     1c. Resolve the count-only assembly's Topaz `assemblyId` via
 *         catalog search, then POST the assembly to the list via
 *         `favoritesApi.addAssemblyByDescription`.
 *
 *   Test body (UI)
 *     2.  Open the Estimate detail page.
 *     3.  Open the Favourites tab.
 *     4.  Pick the test list in the left filter tree.
 *     5.  Select first result row; click Takeoff.
 *     6.  Fill count=5; click Commit (length input is disabled).
 *     7a. Verify the audit-trail PARENT row: count=5, length=0,
 *         origin="Manual", drawingId="No drawing".
 *     7b. Expand the parent row and verify child rows positionally
 *         against the create POST `children` array.
 *
 *   afterEach
 *     8a. Delete line items via `lineItemCleanup` fixture.
 *     8b. Delete the favourites list via `favoritesApi.deleteList`.
 */
test.describe('HON-38426 — Favourites tab count-only Trimble Assembly takeoff', () => {
  // 300 s covers: API setup (deleteRunCreated + createList + addAssembly)
  // + navigate-to-estimate + Favourites tab flow + 60 s audit-trail poll.
  test.setTimeout(300_000);

  /**
   * Assembly name — populated in `beforeAll` to avoid failing test
   * discovery when the `testData` key is absent from the active env JSON.
   */
  let assemblyName: string;

  test.beforeAll(async ({ envConfig }) => {
    assemblyName = envConfig.testData.trimbleAssemblyNameCount;
  });

  /** Count to commit. No length — this is a count-only assembly. */
  const count = '5';

  let favoriteListIdForCleanup: string | undefined;
  let favoriteListDescription: string | undefined;

  test.beforeEach(async ({ favoritesApi }) => {
    favoriteListIdForCleanup = undefined;
    favoriteListDescription = undefined;

    // Step 1a — prefix-scoped reset (same rationale as HON-38428).
    await favoritesApi.deleteRunCreatedListsForCurrentUser();

    // Step 1b — create a unique-per-run favourites list.
    favoriteListDescription = `${FAVOURITE_LIST_DESCRIPTION_PREFIX}${generateRunId()}`;
    const list = await favoritesApi.createList(favoriteListDescription);
    favoriteListIdForCleanup = list.id;

    // Step 1c — add the count-only assembly to the list.
    await favoritesApi.addAssemblyByDescription(list.id, assemblyName);
  });

  test.afterEach(async ({ favoritesApi }) => {
    // Step 8b — targeted delete of the favourites list created by this test.
    if (favoriteListIdForCleanup) {
      try {
        await favoritesApi.deleteList(favoriteListIdForCleanup);
      } catch (e) {
        test.info().annotations.push({
          type: 'cleanup-warning',
          description: `[FavoritesCountTrimbleAssemblyTakeoff] Failed to delete favourites list ${favoriteListIdForCleanup}: ${e instanceof Error ? e.message : String(e)}`,
        });
      }
    }
    favoriteListIdForCleanup = undefined;
    favoriteListDescription = undefined;
  });

  test('should take off a count-only Trimble Assembly from a favourites list and record the audit trail row', async ({
    page,
    sharedTakeoffEstimate,
    lineItemCleanup,
    estimatesApi,
  }) => {
    if (!favoriteListDescription) {
      throw new Error(
        '[FavoritesCountTrimbleAssemblyTakeoff] beforeEach did not populate ' +
          '`favoriteListDescription`. This should be impossible; check ' +
          'the beforeEach for early-throw paths.'
      );
    }

    // Steps 2–7: navigate, open Favourites tab, select list, takeoff, commit.
    // `length` is intentionally omitted — this is a count-only assembly
    // whose length input is disabled on the panel.
    const { auditTrail, rowCountBefore, created, parentDescription } = await runFavoritesAssemblyTakeoffFlow({
      page,
      sharedTakeoffEstimate,
      lineItemCleanup,
      favoriteListDescription,
      assemblyName,
      count,
    });

    expect(
      parentDescription,
      "[FavoritesCountTrimbleAssemblyTakeoff] could not resolve the parent assembly's exact " +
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
    //   - count   → 5 (typed in step 6).
    //   - length  → 0 (empty cell — count-only assembly, length input disabled).
    //   - origin  → "Manual" — no graphical takeoff performed.
    //   - drawingId → "No drawing" — non-drawing estimate.
    await assertSingleAuditRowMatches(auditTrail, parentDescription, {
      text: { origin: 'Manual', drawingId: 'No drawing' },
      numeric: { length: 0, count: Number(count) },
    });

    // Step 7b — Verify child rows. This assembly decomposes into components;
    // a zero-children response is a catalog or saga regression.
    const apiChildrenSeen = Array.isArray(created.children) ? (created.children as readonly unknown[]).length : 0;
    expect(
      apiChildrenSeen,
      `[FavoritesCountTrimbleAssemblyTakeoff] Step 7b contract violation — ` +
        `the create POST returned ${apiChildrenSeen} children for "${assemblyName}". ` +
        `This count-only assembly is expected to decompose into component line items; ` +
        `a zero-children response indicates a catalog or saga regression.`
    ).toBeGreaterThan(0);

    await verifyAuditTrailChildren(auditTrail, created, parentDescription, 'FavoritesCountTrimbleAssemblyTakeoff');

    // Happy-path explicit delete proves the API works and clears the stash so
    // fixture teardown becomes a no-op.
    await lineItemCleanup.deleteAll(estimatesApi);
  });
});
