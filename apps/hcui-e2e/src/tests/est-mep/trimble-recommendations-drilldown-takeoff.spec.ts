/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-trimble-recommendations-drilldown-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import type { AssemblyTakeoffPanelPage } from "../../pages/assembly-takeoff-panel.page";
import type { LibraryTakeoffPanelPage } from "../../pages/library-takeoff-panel.page";
import type { FavoritesResultSource } from "../../pages/favorites-tab.page";

/**
 * HON-38431 — Drill into the platform-seeded
 * `Trimble Recommendations - Electrical` favourites root, take off the
 * first item that surfaces at the first-child-chain's leaf, and verify
 * the audit-trail row(s).
 *
 * Distinct from HON-38428 (`favorites-assembly-takeoff.spec.ts`), which
 * exercises the Favourites tab against a **user-owned** favourites
 * list created via API. HON-38431:
 *
 *   - **Needs no API setup beyond the worker-shared estimate.** The
 *     two `Trimble Recommendations` roots are seeded by the platform
 *     for every user (`isSeeded: true` on the favourites list).
 *   - **Walks a recursive drilldown** instead of selecting a flat
 *     user-owned list — the seeded recommendations roots are
 *     multi-level category trees curated by Trimble.
 *   - **Branches the takeoff panel on the row's catalog source.** A
 *     Trimble Assemblies row mounts `<mep-assembly-takeoff-panel>`;
 *     a Trade Service row mounts `<mep-library-takeoff-panel>`. The
 *     spec detects the source from the grid's `data-test-field=
 *     "source"` cell BEFORE clicking Takeoff (see
 *     `FavoritesTabPage.getFirstResultRowSource`).
 *
 * Why the walker is content-agnostic
 *   The Trimble Recommendations catalog is curated content that
 *   product reorganises ad-hoc — pinning the test to a specific
 *   "Distribution > Services > 30A 480V" path would silently break
 *   the moment the curators re-bucket the tree. The walker always
 *   picks the FIRST child at each level (`drillToFirstLeafFromRoot`
 *   on `FavoritesTabPage`) and reads the leaf description back from
 *   the create POST response, so any reorg surfaces as a clear
 *   audit-trail row-not-found failure rather than a silent green
 *   run against the wrong assembly.
 *
 * UI steps (full plan in
 * `specs/est-mep-trimble-recommendations-drilldown-takeoff.md`):
 *   2.  Navigate to Estimate detail.
 *   3.  Open the **Favourites** tab.
 *   4.  `drillToFirstLeafFromRoot("Trimble Recommendations - Electrical")`
 *       — recursively expands the first child of the seeded root
 *       until a leaf is found, then clicks the leaf to populate
 *       `#resultsGrid`.
 *   5.  Read the first result row's `Source` cell text to determine
 *       which takeoff panel to expect.
 *   6.  Select the first result; register the source-correct
 *       create-POST listener; click Takeoff; fill the enabled
 *       quantity input(s); Commit.
 *   7.  Verify the audit-trail parent row (stable subset:
 *       length / count / origin / drawingId).
 *   8.  For the Trimble Assemblies path only: expand the master-
 *       detail row and verify positional children.
 *   9.  (afterEach) Bulk-delete the parent + children via API.
 *
 * Audit-trail verification depth
 *   Stable-subset on the parent row + positional children
 *   cardinality + per-child description match. Matches the
 *   HON-38428 (`favorites-assembly-takeoff.spec.ts`) shape rather
 *   than HON-38420's dynamic `verifyRowAgainstApi` — both passes
 *   are documented in the spec plan; HON-38431 uses the stable-
 *   subset path because the catalog item is **discovered at
 *   runtime** (`drillToFirstLeafFromRoot` doesn't know what
 *   it'll land on) and the dynamic per-field verifier needs a
 *   wider survey of measure-type / catalog-shape combinations
 *   before it's safe to apply blindly. The subset path is the
 *   established convention for catalog-discovered takeoffs in
 *   this suite.
 *
 * Quantity values (length=10, count=5)
 *   Match HON-38420 / HON-38428 / HON-38421 / HON-38340 — the
 *   suite-wide "small but non-trivial" deterministic takeoff
 *   pair. Length is whole-numbered (HON-38420 explicitly
 *   exercises the decimal-precision path; HON-38431 does not
 *   need to).
 */

/**
 * Per-row cell expectations for the audit-trail subset check.
 * Mirrors HON-38421's split-by-type shape so the same numeric-zero
 * normalisation works against the grid's `precisionTwoCell` rendering.
 */
interface AuditTrailRowExpectation {
  readonly text: Readonly<Record<string, string>>;
  readonly numeric: Readonly<Record<string, number>>;
}

/**
 * Assert that the **single** audit-trail parent row matching
 * `description` carries the expected cell values. Polls until the
 * snapshot matches within the timeout. Identical shape to HON-38421's
 * `assertSingleAuditRowMatches` — factored out here too rather than
 * shared because the two specs deliberately keep their inline
 * helpers independent (see HON-38420 / HON-38421 / HON-38428 for the
 * "don't promote until three callers agree on the contract" pattern).
 */
async function assertSingleAuditRowMatches(
  auditTrail: AuditTrailGridPage,
  description: string,
  expected: AuditTrailRowExpectation
): Promise<void> {
  const textFields = Object.keys(expected.text);
  const numericFields = Object.keys(expected.numeric);
  const allFields = [...textFields, ...numericFields];

  await expect
    .poll(
      async () => {
        const snapshot = await auditTrail.getCellValuesForRow(
          description,
          allFields
        );
        if (snapshot === null) return null;
        const normalised: Record<string, string | number> = {};
        for (const field of textFields) {
          normalised[field] = snapshot[field];
        }
        for (const field of numericFields) {
          // Empty cell normalises to 0 — same contract HON-38253 /
          // HON-38322 / HON-38340 / HON-38421 / HON-38428 use against
          // DevExtreme's `precisionTwoCell` template.
          normalised[field] =
            snapshot[field] === "" ? 0 : Number(snapshot[field]);
        }
        return normalised;
      },
      { timeout: 60_000 }
    )
    .toEqual({ ...expected.text, ...expected.numeric });
}

/**
 * Verify the audit-trail child rows of an assembly takeoff against
 * the create POST response's `children` array. Positional pairing
 * (description match per index), mirroring HON-38420 / HON-38428.
 *
 * The caller is responsible for asserting `apiChildren.length > 0`
 * BEFORE invoking this helper — for HON-38431 the Assembly source
 * always implies at least one child (every Trimble assembly in the
 * Recommendations catalog has components), so a zero-children
 * response is a regression. The pre-call guard fails fast with a
 * spec-specific message rather than letting the cardinality check
 * inside the helper conflate "regression" with "edge case".
 */
async function verifyAuditTrailChildren(
  auditTrail: AuditTrailGridPage,
  apiResponse: IEstimateLineItem,
  parentDescription: string
): Promise<void> {
  const apiChildrenRaw = Array.isArray(apiResponse.children)
    ? apiResponse.children
    : [];
  const apiChildren = apiChildrenRaw as readonly Record<string, unknown>[];

  await auditTrail.expandRowByDescription(parentDescription);

  const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

  // Cardinality first — surfaces a structural mismatch with a clear
  // diagnostic before any per-row comparison can mis-align by index.
  expect(
    detailSnapshot.length,
    `[TrimbleRecommendationsDrilldownTakeoff] Positional cardinality mismatch ` +
      `— the create POST returned ${apiChildren.length} children, but the ` +
      `audit-trail detail grid rendered ${detailSnapshot.length} rows. If the ` +
      `API is source of truth, either the grid filtered/grouped some rows (a ` +
      `product bug) or our snapshot helper missed rows below the bottom of ` +
      `the virtualised viewport (a harness bug — check ` +
      `snapshotAllAssemblyDetailRows's scroll-sweep loop).`
  ).toBe(apiChildren.length);

  // Per-row description match — positional. Catches API/grid
  // sort-order drift with a one-line diagnostic rather than the
  // N-row blast radius the full-field verifier would produce.
  for (let i = 0; i < apiChildren.length; i++) {
    const child = apiChildren[i];
    const dom = detailSnapshot[i];
    const apiDescription =
      typeof child.itemDescription === "string" ? child.itemDescription : "";
    expect(
      apiDescription,
      `[TrimbleRecommendationsDrilldownTakeoff] Child at API index ${i} is ` +
        `missing an itemDescription, which is required for the positional ` +
        `match. Child body: ${JSON.stringify(child).slice(0, 800)}`
    ).toBeTruthy();
    const expectedNormalised =
      AuditTrailGridPage.normalizeCellText(apiDescription);
    expect(
      dom.itemDescription,
      `[TrimbleRecommendationsDrilldownTakeoff:child[index=${i}]] Positional ` +
        `description mismatch — detail grid row at index ${i} renders ` +
        `"${dom.itemDescription}" but the create POST's child at the same ` +
        `index has itemDescription "${expectedNormalised}". The detail grid's ` +
        `render order has drifted from the API order — a sort-key change ` +
        `would be the most likely cause.`
    ).toBe(expectedNormalised);
  }
}

test.describe("Trimble Recommendations Drilldown Takeoff (UI)", () => {
  // Same 300 s budget as the sibling assembly takeoff specs. The
  // drilldown walker adds at most one or two clicks per tree level
  // (expand container, settle lazy-load), well within budget.
  test.setTimeout(300_000);

  /**
   * Aggregated ids of every line item created during the test, so
   * the `afterEach` bulk-delete covers both the Trimble Assemblies
   * (parent + N children) and the Trade Service (single parent) paths.
   */
  let createdLineItemIds: readonly string[] | undefined;
  let estimateIdForCleanup: string | undefined;

  // Defensive reset — see HON-38340 / HON-38420 / HON-38428 for the
  // belt-and-braces rationale. A future test that throws before
  // assigning these vars cannot inherit a stale id set from a
  // previous test in the same worker.
  test.beforeEach(() => {
    createdLineItemIds = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (
      createdLineItemIds &&
      createdLineItemIds.length > 0 &&
      estimateIdForCleanup
    ) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          createdLineItemIds
        );
      } catch (e) {
        // `console.error` rather than `console.warn` — CI dashboards
        // collapse warn lines but surface error lines. Cleanup failures
        // must be visible without failing the test result. Established
        // suite convention; see HON-38340's afterEach for the full
        // rationale.
        console.error(
          `[TrimbleRecommendationsDrilldownTakeoff] Failed to delete line ` +
            `items ${JSON.stringify(createdLineItemIds)} from estimate ` +
            `${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemIds = undefined;
    estimateIdForCleanup = undefined;
  });

  test("drill into Trimble Recommendations - Electrical, take off the first leaf's first item, and verify the audit trail", async ({
    page,
    envConfig,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete
    // the line items if the test throws during navigation.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // Constants — collected here so reviewers can see the test's
    // data shape in one place.
    //
    //   - `seededRootName` anchors the drilldown to the
    //     platform-seeded Electrical recommendations root. Every
    //     Electrical-industry user has this row in their favourites
    //     tree; if it's missing the test fails as a pre-condition
    //     failure (account region mismatch) rather than a takeoff
    //     failure.
    //   - `assemblyLength` / `assemblyCount` are the values the test
    //     types into whichever quantity inputs the panel exposes as
    //     ENABLED. Suite-wide convention values.
    //   - `LIBRARY_FILL_LENGTH` / `LIBRARY_FILL_COUNT` are the same
    //     numerics tagged with the Library-panel context for the
    //     Trade Service path (only one input is mounted at a time
    //     on that panel; the test detects which and fills that
    //     value).
    const seededRootName = envConfig.testData.trimbleRecommendationsRootName;
    const assemblyLength = "10";
    const assemblyCount = "5";
    const LIBRARY_FILL_LENGTH = assemblyLength;
    const LIBRARY_FILL_COUNT = assemblyCount;

    // Step 2 — Navigate to the Estimate detail page.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Pre-takeoff baseline — capture the audit-trail row count BEFORE
    // the commit so the post-takeoff assertion can measure a delta.
    // Worker-scoped `sharedTakeoffEstimate` could in theory carry
    // residue from a previous test in the same worker if its cleanup
    // failed; delta-comparison is more robust than asserting
    // "rows after == 1". Mirrors HON-38340 / HON-38420.
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    // Step 3 — Open the Favourites tab.
    const favoritesTab = await estimatePage.openFavouritesTab();

    // Step 4 — Walk the drilldown tree from the seeded root to its
    // first leaf. The walker internally waits for each lazy-load
    // round-trip and ends with the results grid populated.
    const leafDescription = await favoritesTab.drillToFirstLeafFromRoot(
      seededRootName
    );
    console.log(
      `[TrimbleRecommendationsDrilldownTakeoff] Drilldown landed on leaf ` +
        `"${leafDescription}".`
    );

    // Step 5 — Read the first result row's Source cell to determine
    // which panel will mount after Takeoff. Branches the rest of the
    // test's commit pipeline.
    const resultSource: FavoritesResultSource =
      await favoritesTab.getFirstResultRowSource();
    console.log(
      `[TrimbleRecommendationsDrilldownTakeoff] First result row's Source ` +
        `cell resolved to "${resultSource}".`
    );

    // Step 6 — Select the first row. `selectFirstResult` waits for
    // the LoadPanel to detach and the Takeoff button to enable, so
    // the subsequent click is safe.
    await favoritesTab.selectFirstResult();

    // Step 6a — Register the source-correct commit-POST listener
    // BEFORE the Takeoff click (HON-38228 race-prevention). The two
    // endpoints differ but both return an `IEstimateLineItem`-shaped
    // body so the post-await flow is unified.
    //
    // URL anchors
    //   Assembly: `/v1/<estimateId>/assemblies/create(?:\?|$)` — same
    //     anchor as HON-38420 / HON-38421 / HON-38428. The `(?:\?|$)`
    //     keeps the listener from matching any sibling POSTs that share
    //     the prefix.
    //   Library: `/v1/<estimateId>/components/create(?:\?|$)` — the
    //     component-create endpoint that `<mep-library-takeoff-panel>`
    //     calls. The `(?:\?|$)` likewise guards against any sibling
    //     POSTs that share the prefix.
    //
    // Match URL + method only (NOT status). We assert `.ok()` AFTER
    // the await so a 4xx surfaces the server's real body instead of
    // a generic listener timeout. Identical pattern to every other
    // commit-await in this suite.
    const commitResponsePromise =
      resultSource === "TrimbleAssemblies"
        ? page.waitForResponse(
            (resp) =>
              /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(
                resp.url()
              ) && resp.request().method() === "POST",
            { timeout: 60_000 }
          )
        : page.waitForResponse(
            (resp) =>
              /\/estimatelineitem\/v1\/[^/]+\/components\/create(?:\?|$)/.test(
                resp.url()
              ) && resp.request().method() === "POST",
            { timeout: 60_000 }
          );

    // Step 7 — Click Takeoff, fill the enabled quantity input(s),
    // and Commit. The two branches diverge here because the panel
    // shapes are different (assembly panel exposes BOTH inputs with
    // independent enabled-state; library panel mounts EXACTLY ONE
    // input at a time based on the measure-type dropdown).
    //
    // We declare these locally and track which values landed for the
    // audit-trail assertion further down — both panels can take off
    // with EITHER length or count or both, so the audit-trail
    // assertion must reflect the actual filled values rather than
    // the constants.
    let filledLength = 0;
    let filledCount = 0;
    let commitPanel: AssemblyTakeoffPanelPage | LibraryTakeoffPanelPage;

    if (resultSource === "TrimbleAssemblies") {
      const panel = await favoritesTab.clickTakeoff();
      commitPanel = panel;

      // Probe the panel's enabled state. Branch fill exactly as
      // HON-38420 does — covers Count-only, Length-only, and
      // Count & Length assemblies in one shape.
      const lengthEnabled = await panel.isLengthEnabled();
      const countEnabled = await panel.isCountEnabled();
      expect(
        lengthEnabled || countEnabled,
        `[TrimbleRecommendationsDrilldownTakeoff] Assembly panel opened for ` +
          `"${leafDescription}" but BOTH length and count inputs are disabled. ` +
          `The walker may have landed on a measure-linked assembly that ` +
          `requires a graphical takeoff; this test is intended for ` +
          `manually-enterable Count / Length / Count & Length assemblies. ` +
          `If the curators added a measure-linked assembly as the first ` +
          `child of the Recommendations tree, file a follow-up to either ` +
          `exclude that branch or extend the test to drive the graphical ` +
          `takeoff path.`
      ).toBeTruthy();

      // Fill length first (when enabled) so a single coalesced
      // calculate-price-labor debounced effect fires for both edits
      // — HON-38420 / HON-38340 rationale.
      if (lengthEnabled) {
        await panel.fillLength(assemblyLength);
        filledLength = Number(assemblyLength);
      }
      if (countEnabled) {
        await panel.fillCount(assemblyCount);
        filledCount = Number(assemblyCount);
      }

      await panel.clickCommit();
    } else {
      // resultSource === "TradeService"
      const panel = await favoritesTab.clickTakeoffAsLibraryItem();
      commitPanel = panel;

      // The library panel mounts EXACTLY ONE input at a time, gated
      // by the measure-type dropdown's current value (defaults to the
      // catalog item's `measureType`). Detect which input is in the
      // DOM via `.count()` rather than `isVisible()` — `count()`
      // reads the DOM as-is and does not poll, but the panel's
      // `expectVisible()` already gated on the measure-type
      // dropdown being mounted, so either the count or length
      // input must be present by this point. If neither is, the
      // assertion below fails with a diagnostic pointing to the
      // measure-type dropdown's current value.
      const countMounted = (await panel.countInput.count()) > 0;
      const lengthMounted = (await panel.lengthInput.count()) > 0;

      expect(
        countMounted || lengthMounted,
        `[TrimbleRecommendationsDrilldownTakeoff] Library takeoff panel ` +
          `opened for "${leafDescription}" but neither the count nor the ` +
          `length numeric input is mounted in the DOM. The measure-type ` +
          `dropdown may be in an unexpected state (the panel mounts ` +
          `EXACTLY ONE input based on \`measureForm.controls.measureType.value\` ` +
          `being 'length' or 'count'). Inspect the dropdown's current ` +
          `value via the panel screenshot.`
      ).toBeTruthy();

      if (countMounted) {
        await panel.fillCount(LIBRARY_FILL_COUNT);
        filledCount = Number(LIBRARY_FILL_COUNT);
      } else {
        await panel.fillLength(LIBRARY_FILL_LENGTH);
        filledLength = Number(LIBRARY_FILL_LENGTH);
      }

      await panel.clickCommit();
    }

    // Capture and validate the commit response. Both paths return a
    // 2xx with an `IEstimateLineItem`-shaped JSON body, so the
    // post-await flow is shared.
    const commitResponse = await commitResponsePromise;
    if (!commitResponse.ok()) {
      const body = await commitResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[TrimbleRecommendationsDrilldownTakeoff] Commit POST (source=` +
          `${resultSource}) returned ${commitResponse.status()} ` +
          `${commitResponse.statusText()} — ${body}`
      );
    }
    const commitRawBody = await commitResponse.json();
    // v1 assembly endpoint returns { header: {...}, components: [...] };
    // library endpoint returns a flat shape. Normalise both to IEstimateLineItem.
    const created = (
      commitRawBody?.header != null
        ? { ...commitRawBody.header, children: commitRawBody.components ?? [] }
        : commitRawBody
    ) as IEstimateLineItem;
    expect(
      created.id,
      `[TrimbleRecommendationsDrilldownTakeoff] Commit POST must return a ` +
        `parent line item id for cleanup. Actual body: ${JSON.stringify(
          commitRawBody
        ).slice(0, 2000)}`
    ).toBeTruthy();
    expect(
      created.itemDescription,
      `[TrimbleRecommendationsDrilldownTakeoff] Commit POST must return a ` +
        `non-empty itemDescription so the audit-trail row lookup can use it ` +
        `as the row key. Actual body: ${JSON.stringify(commitRawBody).slice(0, 2000)}`
    ).toBeTruthy();
    const assemblyDescription = created.itemDescription as string;

    // Capture the children (if any) — populated for the assembly
    // path and empty for the library path. The `Set<string>` shape
    // dedupes against a partial-failure scenario where the same id
    // appears twice (e.g. orchestrator retry that wrote the parent
    // twice into the response). Identical pattern to HON-38421's
    // `stashIdsForCleanup`.
    const childrenRaw = Array.isArray(created.children)
      ? (created.children as readonly Record<string, unknown>[])
      : [];
    const childIds = childrenRaw
      .map((c) => (typeof c.id === "string" ? c.id : null))
      .filter((id): id is string => id !== null);
    createdLineItemIds = [created.id, ...childIds];

    // Stability gate — confirm the panel auto-closes once the create
    // succeeds. The takeoff-core `takeoffFinished$` action drives the
    // panel-hidden flip on both panel surfaces.
    await expect(commitPanel.panel).toBeHidden({ timeout: 30_000 });

    // Step 8 — Verify the audit-trail parent row's stable subset.
    // Re-open the Audit Trail tab so the grid re-renders against the
    // post-commit server state.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate first — produces a clearer error if the
    // parent row never surfaces, before the subset poll starts
    // diffing field-by-field.
    await expect
      .poll(
        async () => auditTrail.rowByDescription(assemblyDescription).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);

    // Row-count delta — at least one new row. Asserting a delta
    // guards against a stale row left over from a failed
    // previous-run cleanup masking a missing new row. Mirrors
    // HON-38340 / HON-38420.
    await expect
      .poll(async () => auditTrail.itemDescriptionCells.count(), {
        timeout: 30_000,
      })
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Cardinality guard — hard-fail if more than one parent row
    // carries this description. Stale duplicates would silently let
    // the cell-snapshot poll bind to the wrong row otherwise.
    await auditTrail.expectExactlyOneRow(assemblyDescription);

    // Stable-subset assertion. `length` / `count` reflect the values
    // we ACTUALLY filled (which depended on which inputs were
    // enabled / mounted), not the constants — so the assertion
    // works for Count-only, Length-only, Count & Length assemblies,
    // and for Trade Service items in either measure-type mode.
    const expectedParent: AuditTrailRowExpectation = {
      text: { origin: "Manual", drawingId: "No drawing" },
      numeric: { length: filledLength, count: filledCount },
    };
    await assertSingleAuditRowMatches(
      auditTrail,
      assemblyDescription,
      expectedParent
    );

    // Step 9 — For the Trimble Assemblies path only, expand the
    // master-detail row and verify positional children. The Trade
    // Service path commits a single line item with no children
    // (the create POST's `children` array is empty/absent), so
    // there's nothing to expand.
    if (resultSource === "TrimbleAssemblies") {
      // Explicit assertion BEFORE delegating to the helper —
      // matches HON-38428's structural fix from the four-lens
      // pre-push review (a zero-children Assembly takeoff is a
      // regression for the Recommendations catalog, never an
      // edge case, and silently passing on it would defeat the
      // point of the child verification step).
      expect(
        childIds.length,
        `[TrimbleRecommendationsDrilldownTakeoff] Trimble Assemblies takeoff ` +
          `returned zero children. Every Trimble assembly in the ` +
          `Recommendations catalog has at least one component — a ` +
          `zero-children response indicates a server-side regression in the ` +
          `assembly create saga, NOT a catalog edge case. Inspect the ` +
          `create POST response body for the empty/missing children array.`
      ).toBeGreaterThan(0);

      await verifyAuditTrailChildren(auditTrail, created, assemblyDescription);
    }
  });
});
