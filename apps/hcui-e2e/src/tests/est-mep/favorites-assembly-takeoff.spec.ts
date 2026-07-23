/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-favorites-assembly-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import type { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { generateRunId } from "../../utils/run-id";
import { FAVOURITE_LIST_DESCRIPTION_PREFIX } from "../../apis/favorites/favorites";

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
test.describe("HON-38428 — Favourites tab assembly takeoff", () => {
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
    assemblyName = envConfig.testData.trimbleAssemblyNameLength;
  });

  // Length + count match HON-38340's values. Aligning these is
  // intentional — if a future regression breaks the assembly takeoff
  // path in a way that depends on numeric values, both specs will
  // fail with the same expected vs actual pattern, making the
  // regression's blast radius obvious.
  const length = "10";
  const count = "5";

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
  let estimateIdForCleanup: string | undefined;
  let lineItemIdsForCleanup: readonly string[] | undefined;
  let favoriteListIdForCleanup: string | undefined;
  let favoriteListDescription: string | undefined;

  test.beforeEach(async ({ favoritesApi, sharedTakeoffEstimate }) => {
    // Reset state from any prior test in the same worker.
    estimateIdForCleanup = undefined;
    lineItemIdsForCleanup = undefined;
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

    // Capture the worker-scoped estimate id BEFORE any UI step so
    // afterEach can delete line items even if navigation fails.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;
  });

  test.afterEach(async ({ estimatesApi, favoritesApi }) => {
    // Step 8a — delete line items. Best-effort: log the failure but
    // do not throw, so the favourites-list delete below still runs.
    if (
      lineItemIdsForCleanup &&
      lineItemIdsForCleanup.length > 0 &&
      estimateIdForCleanup
    ) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          lineItemIdsForCleanup
        );
      } catch (e) {
        // Match the log shape `estimate-assembly-takeoff.spec.ts` uses
        // so log-scraping tooling can dedupe identical failure modes
        // across the suite.
        console.error(
          `[FavoritesAssemblyTakeoff] Failed to delete line items ` +
            `${JSON.stringify(lineItemIdsForCleanup)} from estimate ` +
            `${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    lineItemIdsForCleanup = undefined;
    estimateIdForCleanup = undefined;

    // Step 8b — delete the SPECIFIC favourites list this test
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
            `list ${favoriteListIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    favoriteListIdForCleanup = undefined;
    favoriteListDescription = undefined;
  });

  test("takes off a length+count assembly from a favourites list and verifies the audit trail", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    // Step 2 — Navigate to the Estimate detail page. Same orchestration
    // chain HON-38340 / HON-38420 document at length.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Pre-takeoff baseline — capture the audit-trail row count BEFORE
    // the commit so the post-commit row-count assertion measures a
    // delta. Worker-scoped `sharedTakeoffEstimate` may carry residue
    // from a previous test's afterEach failure; delta-vs-baseline is
    // more robust than an absolute count.
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    // Step 3 — Open the Favourites tab.
    const favouritesTab = await estimatePage.openFavouritesTab();

    // Register the commit POST listener BEFORE any UI step that could
    // trigger the request — HON-38228 race-prevention pattern. URL
    // anchor pinned to end-of-path (`?` or end-of-string) to disqualify
    // the sibling `assemblylineitem/calculate-pricelabor` /
    // `assemblylineitem/update` POSTs that the panel may fire before
    // the commit click. See `estimate-assembly-takeoff.spec.ts` for the
    // full rationale on the anchor.
    const commitResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    // Step 4 — Pick the test list in the left filter tree.
    //
    // The Favourites tab is a list-PICKER, not a free-text search —
    // see the class JSDoc on `FavoritesTabPage` for the product-code
    // pointer chain. We click the row whose visible text equals the
    // exact description the API step used (the random suffix keeps
    // it unique on the user's tree even across crash-recovery runs).
    if (!favoriteListDescription) {
      throw new Error(
        "[FavoritesAssemblyTakeoff] beforeEach did not populate " +
          "`favoriteListDescription`. This should be impossible; check " +
          "the beforeEach for early-throw paths."
      );
    }
    await favouritesTab.selectFavoriteList(favoriteListDescription);

    // Step 5 — Click first result, click Takeoff.
    await favouritesTab.selectFirstResult();
    const panel = await favouritesTab.clickTakeoff();

    // Step 6 — Fill length first, then count. Order matters: the
    // `calculateAssemblyPriceLabor$` effect debounces with `debounceTime(100)`
    // — typing length then count in that order coalesces both edits
    // into ONE recalculate round-trip rather than two. See
    // `assembly-takeoff.effects.ts`.
    await panel.fillLength(length);
    await panel.fillCount(count);

    // Click Commit and unpack the response.
    await panel.clickCommit();

    const createResponse = await commitResponse;
    if (!createResponse.ok()) {
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[FavoritesAssemblyTakeoff] POST /estimatelineitem/v1/<estimateId>/assemblies/create ` +
          `returned ${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const createdRawBody = await createResponse.json();
    // v1 endpoint returns { header: {...}, components: [...] }; normalise to flat shape.
    const created = (
      createdRawBody?.header != null
        ? { ...createdRawBody.header, children: createdRawBody.components ?? [] }
        : createdRawBody
    ) as IEstimateLineItem;
    expect(
      created.id,
      `POST /estimatelineitem/v1/<estimateId>/assemblies/create must return a parent line item id for cleanup. Actual body: ${JSON.stringify(
        createdRawBody
      ).slice(0, 2000)}`
    ).toBeTruthy();

    // Stash ids for afterEach cleanup. Mirrors HON-38340's loose-cast
    // pattern for `children` — the develop-branch `IEstimateLineItem`
    // interface intentionally keeps the wire shape open-ended via its
    // `[key: string]: unknown` index signature, and HON-38421's
    // `children` field type narrowing has not landed on develop yet.
    // The cast is local to the cleanup-id collection step and does not
    // leak typing concerns into the audit-trail verification below.
    const childItems = Array.isArray(created.children)
      ? (created.children as readonly { id?: unknown }[])
      : [];
    const childIds = childItems
      .map((c) => (typeof c.id === "string" ? c.id : null))
      .filter((id): id is string => id !== null);
    lineItemIdsForCleanup = [created.id, ...childIds];

    // Stability gate — confirm the panel auto-closes once the create
    // succeeds, so subsequent navigation does not race against stale
    // DOM. The favourites takeoff panel auto-closes on
    // `takeoffFinished$` the same way the assemblies-tab panel does
    // (both surface `<mep-assembly-takeoff-panel>`).
    await expect(panel.panel).toBeHidden({ timeout: 30_000 });

    // Step 7a — Verify the audit-trail PARENT row. Open the tab to
    // refresh the grid against the post-commit server state.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate.
    await expect
      .poll(
        async () => auditTrail.rowByDescription(assemblyName).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);

    // Row-count delta — at least one new row.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Cardinality guard — fail loudly if MORE than one parent row
    // carries this description.
    //
    // Why
    //   The `findIndex` reader the cell-snapshot poll uses (and the
    //   `expandRowByDescription` call in Step 7b) bind to the FIRST
    //   exact text match. Without this guard, two real failure modes
    //   silently pass:
    //     - HON-38340 (`estimate-assembly-takeoff.spec.ts`) uses the
    //       SAME `assemblyName` and shares the SAME worker-scoped
    //       estimate (`sharedTakeoffEstimate` is `scope: "worker"`).
    //       If HON-38340 runs first in the worker and its afterEach
    //       fails to delete its line items, residue carries into this
    //       test — the `find(... === assemblyName)` would silently
    //       resolve to the stale row, the cell snapshot would happen
    //       to match (length=10/count=5 are the same constants), and
    //       the child verification would expand the wrong row.
    //     - A retried takeoff (`generateLineItem$` saga emitting
    //       twice) would produce two parent rows with identical
    //       descriptions; we'd validate only the first.
    //   `expectExactlyOneRow` surfaces both as a clear "expected 1,
    //   found N" diagnostic. Sibling spec
    //   `TrimbleAssembliesDrilldownTakeoff` adopts the same guard for
    //   the same reasons (line 927). Added during the post-push
    //   review pass after the reviewer flagged the silent-bind risk.
    await auditTrail.expectExactlyOneRow(assemblyName);

    // Resolve the exact description on the cell (defends against an
    // i18n / typography divergence between the search term and the
    // rendered cell text — same defence HON-38340 documents).
    const allDescriptions =
      await auditTrail.itemDescriptionCells.allInnerTexts();
    const parentDescription =
      allDescriptions.map((s) => s.trim()).find((t) => t === assemblyName) ??
      "";
    expect(
      parentDescription,
      "[FavoritesAssemblyTakeoff] could not resolve the parent assembly's exact description text — the row-existence poll above passed but no description cell matches `assemblyName` on re-read. Likely a grid re-render race between the two reads, or a typographic mismatch (straight vs curly quote, hyphen vs en-dash) introduced by an i18n pipe."
    ).toBeTruthy();

    // Stable-subset cell assertions for the parent row. Same shape
    // HON-38340 uses for the Assemblies-tab flow:
    //   - length / count come from what we typed.
    //   - origin = "Manual" — no graphical takeoff was performed.
    //   - drawingId = "No drawing" — same.
    // Derived columns (netPrice, priceTotal, laborTotal, etc.) are
    // intentionally skipped because the formulas shift between
    // regions and locale formatters.
    const expectedTextCells: Readonly<Record<string, string>> = {
      origin: "Manual",
      drawingId: "No drawing",
    };
    const expectedNumericCells: Readonly<Record<string, number>> = {
      length: Number(length),
      count: Number(count),
    };
    const textFields = Object.keys(expectedTextCells);
    const numericFields = Object.keys(expectedNumericCells);
    const allFields = [...textFields, ...numericFields];

    await expect
      .poll(
        async () => {
          const snapshot = await auditTrail.getCellValuesForRow(
            parentDescription,
            allFields
          );
          if (snapshot === null) return null;
          const normalized: Record<string, string | number> = {};
          for (const field of textFields) {
            normalized[field] = snapshot[field];
          }
          for (const field of numericFields) {
            // Empty numeric cell → 0 mirrors HON-38253 / HON-38322 /
            // HON-38340 (an empty numeric cell means "no value",
            // which we treat as numeric zero so the diff stays
            // readable).
            normalized[field] =
              snapshot[field] === "" ? 0 : Number(snapshot[field]);
          }
          return normalized;
        },
        { timeout: 60_000 }
      )
      .toEqual({ ...expectedTextCells, ...expectedNumericCells });

    // Step 7b — Verify the audit-trail CHILD rows against the create
    // POST's `children`. The depth here matches what
    // `snapshotAllAssemblyDetailRows` exposes on develop today:
    // positional cardinality + per-row description match. A future
    // ticket can layer dynamic cell-by-cell verification on top
    // (HON-38420 already has a candidate `verifyRowAgainstApi`
    // helper that should be promoted to a shared utility before
    // this spec adopts it — out of scope for HON-38428).
    //
    // Enforce HON-38428's contract that the chosen assembly DOES
    // decompose into children BEFORE delegating to the verifier.
    // `verifyAuditTrailChildren` keeps a generic "0 children → log
    // and skip" fallback so it stays reusable, but for this spec
    // the absence of children IS a regression: the assembly under
    // test (`1 1/2" PVC in Slab - 3 #1 THHN Copper`) is a count+
    // length composite that the Topaz catalog has always returned
    // with multiple components. A silent skip here would downgrade
    // Step 7b to parent-only verification and pass the test —
    // exactly the Lens 1 silent-pass shape the pre-commit prompt
    // forbids.
    const apiChildrenSeen = Array.isArray(created.children)
      ? (created.children as readonly unknown[]).length
      : 0;
    expect(
      apiChildrenSeen,
      `[FavoritesAssemblyTakeoff] Step 7b contract violation — ` +
        `the create POST returned ${apiChildrenSeen} children for ` +
        `"${assemblyName}". This assembly is a count+length composite and ` +
        `is expected to decompose into multiple component line items; a ` +
        `zero-children response indicates either a catalog regression or a ` +
        `saga regression (the assembly composer skipped expansion). ` +
        `Inspect the POST body before silencing this assertion.`
    ).toBeGreaterThan(0);

    await verifyAuditTrailChildren(auditTrail, created, assemblyName);
  });
});

/**
 * Expand the assembly's master-detail row and assert the audit-trail
 * detail grid matches the create POST's `children` array positionally.
 *
 * Verification scope (intentionally narrower than HON-38420's dynamic
 * verifier):
 *   1. Cardinality — `detailSnapshot.length === apiChildren.length`.
 *      A divergence here means either the grid filtered/grouped some
 *      rows (a product bug) or the snapshot helper missed rows below
 *      the bottom of the virtualised viewport (a harness bug).
 *   2. Per-row description — `detailSnapshot[i].itemDescription ===
 *      apiChildren[i].itemDescription`. The detail grid renders in
 *      stable `aria-rowindex` order which matches the create POST's
 *      child array order; mismatches indicate the grid's render
 *      order has drifted from the API's child order.
 *
 * Why we don't pull HON-38420's dynamic verifier
 *   That helper lives module-scoped in
 *   `trimble-assemblies-drilldown-takeoff.spec.ts` and is tightly coupled
 *   to a `BACKEND_TO_GRID_FIELD` map authored against the drilldown
 *   scenario. Importing it here would create a cross-spec dependency
 *   that the suite has not yet adopted. The right move is to promote
 *   it to a shared helper (likely under `pages/audit-trail-grid.page.ts`
 *   or a new `helpers/audit-trail-verifier.ts`) and then have BOTH
 *   specs consume it — that promotion is its own ticket, out of scope
 *   here.
 */
async function verifyAuditTrailChildren(
  auditTrail: AuditTrailGridPage,
  apiResponse: IEstimateLineItem,
  parentDescription: string
): Promise<void> {
  // The wire shape carries `children` as an open-ended field on the
  // `[key: string]: unknown` index signature; narrow defensively the
  // same way the cleanup-id collection above does.
  const apiChildren = Array.isArray(apiResponse.children)
    ? (apiResponse.children as readonly {
        readonly itemDescription?: unknown;
      }[])
    : [];

  if (apiChildren.length === 0) {
    // An assembly with zero children would be unusual but not
    // necessarily a regression. Surface as a console.warn so the run
    // log makes the no-op visible, and skip the detail grid steps —
    // the master-detail expansion would mount an empty detail grid
    // and `snapshotAllAssemblyDetailRows` would throw on the "no
    // rendered description cells" guard.
    console.warn(
      `[FavoritesAssemblyTakeoff] Create POST returned ` +
        `${apiChildren.length} children — skipping detail-grid verification. ` +
        `If the assembly under test is expected to decompose into components, ` +
        `investigate the server-side saga.`
    );
    return;
  }

  await auditTrail.expandRowByDescription(parentDescription);

  const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

  // Cardinality first — surfaces a structural mismatch with a clear
  // diagnostic before any per-row comparison can mis-align by index.
  expect(
    detailSnapshot.length,
    `[FavoritesAssemblyTakeoff] Positional cardinality mismatch — the create POST returned ${apiChildren.length} children, but the audit-trail detail grid rendered ${detailSnapshot.length} rows. If the API is source of truth, either the grid filtered/grouped some rows (a product bug) or our snapshot helper missed rows below the bottom of the virtualised viewport (a harness bug — check snapshotAllAssemblyDetailRows's scroll-sweep loop).`
  ).toBe(apiChildren.length);

  // Per-row description match. Stops at the first mismatch so the
  // diagnostic points at the FIRST drifting row (not the count of
  // drifting rows, which would force the developer to scroll the
  // log to find row 0).
  for (let i = 0; i < apiChildren.length; i++) {
    const apiChild = apiChildren[i];
    const expectedDescription =
      typeof apiChild.itemDescription === "string"
        ? apiChild.itemDescription
        : "";
    const domRow = detailSnapshot[i];
    expect(
      domRow.itemDescription,
      `[FavoritesAssemblyTakeoff:child[index=${i}]] Positional description mismatch — the detail grid row at index ${i} renders "${domRow.itemDescription}" but the create POST's child at the same index has itemDescription "${expectedDescription}". The detail grid's render order has drifted from the API's child order, OR the API response did not carry a string itemDescription on child[${i}].`
    ).toBe(expectedDescription);
  }
}
