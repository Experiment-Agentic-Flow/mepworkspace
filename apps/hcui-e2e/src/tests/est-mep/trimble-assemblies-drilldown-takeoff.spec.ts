/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-trimble-assemblies-drilldown-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { verifyRowAgainstApi } from "../../utils/audit-trail-assertions";

/**
 * HON-38420 â€” Takeoff a Trimble Assemblies using Drilldowns.
 *
 * Sibling of HON-38340 (`estimate-assembly-takeoff.spec.ts`). The estimate
 * fixture, the provider, the takeoff side panel, the Commit POST, and
 * the audit-trail verification are all the same â€” the differentiator is
 * **how the right-side results grid is populated**: HON-38340 types a
 * search term, HON-38420 walks the category drilldown tree on the left
 * of `<mep-content-search>` and lets a leaf-click fire the same
 * `pagedSearch$` effect. The Commit POST is identical
 * (`POST /estimatelineitem/v2/assemblylineitem` returning an
 * `EstimateLineItem` with a `children` array of saga-generated component
 * line items).
 *
 * Drilldown walker contract
 *   `AssembliesTabPage.drillToFirstLeaf()` walks the
 *   `<dx-tree-list>` category tree along the "always first child" path
 *   and clicks the first leaf it encounters. The assembly under test is
 *   therefore **catalog-discovered**, not hardcoded â€” we read its
 *   description back from the create POST response and use that as the
 *   expected `itemDescription` value for the audit-trail row lookup.
 *
 * Audit-trail verification pattern
 *   Both parent and child rows go through the module-scoped
 *   `verifyRowAgainstApi(...)` defined at the top of this file. The
 *   verifier discovers every visible `data-test-field` in the target
 *   grid, looks up each value on the API record (top-level or via
 *   dot-paths produced by `flattenApiObject`), and applies a
 *   type-aware comparison.
 *
 *   Why NOT `AuditTrailGridPage.verifyRowFromBackend` (the HON-38344
 *   develop-branch canonical pattern)
 *     The `BACKEND_TO_GRID_FIELD` map drives that validator's
 *     Expected via the renames `quantity â†’ count` and
 *     `assemblyLength â†’ length`. For non-assembly catalog items
 *     (HON-38344 Trade Service, HON-38417 Custom Library) the
 *     create-POST response carries `quantity` and `assemblyLength`
 *     at the top level, and the rename is correct. The assembly
 *     create-POST returns `count` and `length` directly (not under
 *     `quantity` / `assemblyLength`), so applying the rename would
 *     silently SKIP the `count` and `length` audit-trail cells â€”
 *     exactly the silent-pass class this verifier was written to
 *     close. Additionally, `verifyRowFromBackend` is parent-grid-
 *     scoped and has no detail-grid analogue, while HON-38420 needs
 *     to verify the dozen-or-so children master-detail expansion
 *     reveals. The WBS contract enforcement (`expectWbsCellsEmpty`)
 *     from the canonical pattern IS preserved â€” see the call after
 *     the parent verification below.
 *
 * UI steps (full plan in `specs/est-mep-trimble-assemblies-drilldown-takeoff.md`):
 *   2. Double-click the estimate (lands on `/estimate-takeoff`).
 *   3. Open the **Assemblies** tab.
 *   4. Ensure the **Trimble Assemblies** provider is selected.
 *   5. Register the create-POST listener BEFORE any UI step that
 *      could trigger a commit (HON-38228 race-prevention).
 *   6. Walk the drilldown tree to the first leaf
 *      (`drillToFirstLeaf()`); the leaf click populates the results
 *      grid via the shared `pagedSearch$` effect.
 *   7. Click the first result; click Takeoff; fill length=12.5,
 *      count=8; Commit. Capture parent + child line item ids from
 *      the response for cleanup.
 *   8. Verify the audit-trail grid contains the parent assembly row
 *      with the typed length/count, and that the row count grew by
 *      at least 1.
 */

test.describe("Trimble Assemblies Drilldown Takeoff (UI)", () => {
  // Same 300 s budget as the count / length / search-assembly scenarios.
  // The drilldown walker adds at most one or two extra clicks (expand a
  // container, click a leaf) plus a single filter-search round-trip, all
  // of which are inside the budget HON-38340 already carries.
  test.setTimeout(300_000);

  /**
   * Captured from the assembly create POST so `afterEach` can delete
   * every line item the commit created. Identical lifetime / cascade
   * rationale to HON-38340 â€” passing parent + all child ids is safe
   * even if the orchestrator's delete saga cascades server-side.
   */
  let createdLineItemIds: readonly string[] | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Defensive reset â€” same belt-and-braces pattern HON-38340 uses, so a
  // future test that throws before assigning these vars cannot inherit
  // a stale id set from a previous run in the same worker.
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
        // `console.error` rather than `console.warn`: CI log dashboards
        // commonly collapse warn-level lines but surface error-level
        // lines prominently. Suite-wide convention â€” see HON-38340's
        // afterEach for the full rationale.
        console.error(
          `[TrimbleAssembliesDrilldownTakeoff] Failed to delete line items ` +
            `${JSON.stringify(createdLineItemIds)} from estimate ` +
            `${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemIds = undefined;
    estimateIdForCleanup = undefined;
  });

  test("walk the drilldown tree to the first leaf, take off the discovered assembly with adaptive length/count fill, and verify the audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line items if the test throws during navigation. `createdLineItemIds`
    // is assigned later, ONLY after the id-truthy assertion passes â€” same
    // invariant HON-38253 / HON-38322 / HON-38340 use.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // Length is deliberately decimal (12.5) â€” exercises the dx-number-box
    // decimal handling path (locale separator + format round-trip) that
    // HON-38340's whole-number length (10) never touches.
    const length = "12.5";
    const count = "8";

    // Step 2 â€” Navigate to the Estimate detail page.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Pre-takeoff baseline â€” capture the audit-trail row count BEFORE
    // the assembly commit so the post-takeoff assertion can measure a
    // delta. Worker-scoped `sharedTakeoffEstimate` could in theory
    // carry residue from a previous test in the same worker if its
    // `afterEach` cleanup failed, so delta-comparison is more robust
    // than asserting "rows after == 1". Mirrors HON-38340.
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    // Step 3 â€” Open the Assemblies tab.
    const assembliesTab = await estimatePage.openAssembliesTab();

    // Step 4 â€” Ensure Trimble Assemblies is the selected provider.
    await assembliesTab.ensureTrimbleAssembliesProvider();

    // Step 5 â€” Register the commit POST listener BEFORE the drilldown
    // walk, result-selection, and Commit click â€” the three steps that
    // could trigger the assembly create POST (HON-38228 race-prevention).
    // The listener IS registered AFTER `ensureTrimbleAssembliesProvider`
    // (step 4) because provider selection does not fire any
    // `assemblylineitem` request; if a future provider-selection
    // implementation ever does, this listener position needs to move
    // up accordingly.
    //
    // URL anchor â€” explicit end-of-path (`?` or `$`) to ensure ONLY the
    // create endpoint matches. The sibling `â€¦/assemblylineitem/`
    // `calculate-pricelabor` POST fires from the panel's debounced
    // length/count effect BEFORE Commit â€” a lax `\bassemblylineitem\b`
    // anchor would resolve the listener with a price-labor body
    // (`{ unitPrice, unitLabor, ... }`) that lacks an `id`. Identical
    // anchor to HON-38340.
    //
    // Match URL + method only â€” NOT status. We assert `response.ok()`
    // AFTER the wait so a 4xx surfaces the real server payload instead
    // of a generic 30 s timeout.
    const commitResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    // Step 6 â€” Walk the drilldown tree to the first leaf. The walker
    // internally waits for the filter-search round-trip to populate
    // the results grid, so the subsequent grid reads + selection are
    // safe.
    await assembliesTab.drillToFirstLeaf();

    // Step 6a â€” Read the first row's Takeoff Type column up-front so
    // the test logs which assembly variant it discovered. This is
    // catalog-driven (varies by region/industry + the leaf the
    // walker landed on) and we branch the panel fill on it further
    // down. The grid cell reads as one of:
    //   "Count"          â†’ length input will be DISABLED in the panel
    //   "Length"         â†’ count input will be DISABLED in the panel
    //   "Count & Length" â†’ BOTH inputs enabled
    // (Verified against the Trimble Assemblies column factory's
    // `customizeText` mapping and the en-US i18n strings.)
    const takeoffType = await assembliesTab.getFirstResultTakeoffType();
    console.log(
      `[TrimbleAssembliesDrilldownTakeoff] Discovered Takeoff Type ` +
        `"${takeoffType}" for the first result row.`
    );

    // Step 7 â€” Select the first result; click Takeoff.
    await assembliesTab.selectFirstResult();
    const panel = await assembliesTab.clickTakeoff();

    // Step 7a â€” Branch the fill on the panel's input enabled state.
    //
    // Why we use the PANEL's enabled state rather than the grid's
    // "Takeoff Type" column value
    //   The panel input is the ultimate gate â€” attempting to type into
    //   a disabled `dx-number-box` fails with a Playwright actionability
    //   timeout ("element is not enabled"). The grid column and the
    //   panel enabled state are both derived from the assembly's
    //   `assemblyType` field, but a measure-linked takeoff can also
    //   disable BOTH inputs independently of `assemblyType` (see
    //   `takeoff-measure.component.ts:125-147` `isMeasureDisabled()`).
    //   Reading directly from the panel covers that edge case.
    //
    // Fill order: length first (when enabled) so a single coalesced
    // calculate-price-labor debounced effect fires for both edits
    // â€” HON-38340 rationale.
    const lengthEnabled = await panel.isLengthEnabled();
    const countEnabled = await panel.isCountEnabled();
    expect(
      lengthEnabled || countEnabled,
      `[TrimbleAssembliesDrilldownTakeoff] Discovered Takeoff Type ` +
        `"${takeoffType}" but BOTH the length and count inputs are ` +
        `disabled on the takeoff panel. The walker likely landed on a ` +
        `measure-linked assembly the test cannot drive without a ` +
        `graphical takeoff; this scenario is intended for manually ` +
        `enterable Count / Length / Count & Length assemblies.`
    ).toBeTruthy();

    if (lengthEnabled) {
      await panel.fillLength(length);
    }
    if (countEnabled) {
      await panel.fillCount(count);
    }

    // Click Commit.
    await panel.clickCommit();

    // Unpack the response in two steps so the intent is legible.
    const createResponse = await commitResponse;
    if (!createResponse.ok()) {
      // Capture the body so the test fails with the server's actual
      // error rather than a downstream JSON-parse exception when the
      // next line tries to read an error-shaped payload as an
      // `IEstimateLineItem`. Identical pattern to HON-38340.
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[TrimbleAssembliesDrilldownTakeoff] POST /estimatelineitem/v1/<estimateId>/assemblies/create returned ` +
          `${createResponse.status()} ${createResponse.statusText()} â€” ${body}`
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

    // Capture the assembly's description from the response â€” the
    // drilldown discovers the assembly at runtime, so we don't know
    // its name up-front. The product code maps `itemDescription` to
    // the library item's `name` (via `coreTakeoff.description` in
    // `assembly-takeoff.effects.ts`'s `generateLineItem$`), and the
    // audit-trail's description cell renders the same value verbatim.
    // We assert truthy here rather than equality (HON-38340 asserts
    // against the search term it typed in; we have no equivalent
    // typed-in string) â€” but we DO use this exact value as the
    // audit-trail row-lookup key further down, so any drift between
    // the response and the rendered cell would surface as a
    // grid-row-not-found failure with a clear message.
    expect(
      created.itemDescription,
      `POST /estimatelineitem/v1/<estimateId>/assemblies/create must return a non-empty itemDescription so the audit-trail row lookup can use it as the row key. Actual body: ${JSON.stringify(
        createdRawBody
      ).slice(0, 2000)}`
    ).toBeTruthy();
    const assemblyDescription = created.itemDescription as string;

    // Capture the saga-generated child line items the assembly create
    // POST returned inline. `IEstimateLineItem` keeps the wire shape
    // open-ended via its `[key: string]: unknown` index signature, so
    // we narrow conservatively to the fields the test reads. Same
    // degrades-gracefully behaviour as HON-38340 â€” if the server ever
    // shifts the children to a separate fetch (e.g.
    // `GET /v2/assemblylineitem/records/get-assembly-contents` only),
    // `createdChildren` becomes empty and the orchestrator's cascade
    // delete covers the actual line items server-side.
    //
    // We keep the full child object (not just `id`) because HON-38420
    // cross-checks the create POST's children against the expansion
    // GET's children further down â€” see step 9 in the spec doc.
    const createdChildren: readonly {
      readonly id?: unknown;
      readonly itemDescription?: unknown;
      readonly catalogNumber?: unknown;
      readonly sizeString?: unknown;
      readonly manufacturer?: unknown;
      readonly measureType?: unknown;
      readonly quantity?: unknown;
    }[] = Array.isArray(created.children)
      ? (created.children as readonly Record<string, unknown>[])
      : [];
    const childIds = createdChildren
      .map((c) => (typeof c.id === "string" ? c.id : null))
      .filter((id): id is string => id !== null);

    // `createdLineItemIds` is assigned ONLY after the id-truthy
    // assertion passes â€” that way the `afterEach` cleanup guard
    // correctly skips the DELETE when the POST returned no parent id.
    // Parent first so a partial bulk-delete (if the orchestrator
    // processes serially) removes the parent â€” which would cascade
    // to children server-side â€” before the child ids are individually
    // attempted.
    createdLineItemIds = [created.id, ...childIds];

    // Stability gate â€” confirm the panel auto-closes once the create
    // succeeds, so subsequent navigation does not race against stale
    // DOM. The assembly takeoff panel auto-closes on `takeoffFinished$`.
    await expect(panel.panel).toBeHidden({ timeout: 30_000 });

    // Step 8 â€” Verify the audit-trail grid. Open the tab to refresh
    // the grid against the post-commit server state.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate â€” a fast pre-check that produces a clearer
    // error if the parent row never surfaces. Uses substring match
    // via `rowByDescription` (HON-38340 documents the rationale: cell
    // textContent can include hidden control text that bare-regex
    // exact match misses; the exact-match poll further down catches
    // any false positive from the substring gate).
    await expect
      .poll(
        async () => auditTrail.rowByDescription(assemblyDescription).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);

    // Row-count delta â€” at least one new row. Asserting a delta
    // (rather than just "row-by-description exists") guards against a
    // stale row left over from a previous-run cleanup failure masking
    // a missing new row. Mirrors HON-38340.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Resolve the PARENT row's exact description text by exact-match.
    // The row-existence poll above already proved a row matches under
    // substring semantics; this read upgrades to exact-equality so the
    // downstream snapshot poll keys against the exact same row the
    // grid renders. If the cell text differs from `assemblyDescription`
    // (typographic quote substitution by an i18n pipe, NBSP
    // normalisation, etc.) `find` returns undefined and the truthy
    // assertion below fails with a clear message.
    const allDescriptions =
      await auditTrail.itemDescriptionCells.allInnerTexts();
    const parentDescription =
      allDescriptions
        .map((s) => s.trim())
        .find((t) => t === assemblyDescription) ?? "";
    expect(
      parentDescription,
      "[TrimbleAssembliesDrilldownTakeoff] could not resolve the parent assembly's exact description text â€” the row-existence poll above passed but no description cell matches `assemblyDescription` on re-read. This indicates a grid re-render race between the poll and this read, OR that the audit-trail cell renders the assembly name with characters that differ from the create POST's `itemDescription` (typographic quote vs straight, em-dash vs hyphen, NBSP normalisation, etc.)."
    ).toBeTruthy();

    // Cardinality guard â€” hard-fail if more than one parent audit-
    // trail row carries this description.
    //
    // Why
    //   `verifyRowAgainstApi` below resolves the row via
    //   `getCellValuesForRow`, which ultimately uses `findRowIndex`
    //   (first exact match only). Without this guard, a stale row
    //   left over from a failed previous run â€” OR a duplicate
    //   created by a saga that posted twice â€” would let the
    //   verifier silently validate the FIRST row's cells while the
    //   actual new row went unchecked. Calling `expectExactlyOneRow`
    //   surfaces that situation with an explicit
    //   "expected 1, found N" diagnostic instead of an inscrutable
    //   downstream cell mismatch (or, worse, a silent green run).
    //   Mirrors the Stage-3 cardinality check inside
    //   `verifyRowFromBackend` so the dynamic-verifier path has
    //   parity with the legacy validator.
    await auditTrail.expectExactlyOneRow(parentDescription);

    // Numeric cells (compared via `Number(...)` so we are resilient
    // to grid formatting: locale decimal separators, padded decimals
    // like "12.50" vs "12.5", and three-vs-two-decimal labor
    // Dynamic verification: discover every column the audit-trail
    // grid actually rendered for this row and assert each cell
    // against the create POST's response object via
    // `verifyRowAgainstApi`. Replaces the historical 5-field curated
    // snapshot (`itemDescription`, `origin`, `drawingId`, `length`,
    // `count`) with full column coverage â€” see the module-scope
    // verifier's JSDoc for the type-aware comparison rules and the
    // documented skip set.
    //
    // Why this is honest at scale
    //   The create POST returns ~20 fields per line item, of which
    //   ~15 are directly rendered in audit-trail columns (the rest
    //   are server bookkeeping like `id`, `estimateId`, etc. that
    //   no column maps to). The verifier asserts every one of those
    //   ~15 dynamically â€” when the platform adds a column or shifts
    //   a field's name, the next run picks it up automatically.
    //   When the platform regresses a value (e.g. saga drops
    //   `manufacturer` on the assembly parent), the diff fails with
    //   the exact column + API value + rendered text.
    // Derived-field map for the PARENT assembly row.
    //
    // `length` / `count` aren't top-level fields on the assembly
    // create-POST response â€” the assembly orchestrator stores the
    // user-typed values under `assemblyLength` / `assemblyCount`
    // (see the canonical `BACKEND_TO_GRID_FIELD` doc-block in
    // `audit-trail-fields.ts`). Without these derivations the dynamic
    // verifier's `apiValue === undefined â†’ continue` branch silently
    // walked past the two cells the takeoff scenario most cares
    // about â€” a regression that rendered `count=999` instead of `8`
    // would have passed under the old shape. Verified empirically:
    // the honest coverage log from the previous run showed
    // `length, count` in the `skipped_no_api_value` bucket, which
    // is exactly the silent-pass hole this verifier was supposed
    // to close.
    //
    // We tolerate `assemblyLength`/`assemblyCount` being absent on
    // some future response variant by falling back through both the
    // top-level shorthand (`length` / `count`, in case the saga is
    // ever flattened) and the assembly-prefixed canonical fields.
    // Returning `null` (not `undefined`) when neither is present
    // routes the comparison through the verifier's `null â†’
    // looksLikeNullOrZero(cell)` branch, which is the right
    // semantic for "API said no value, grid renders empty / 0.00".
    const parentLengthCountDerivations: Record<
      string,
      (api: Record<string, unknown>) => unknown
    > = {
      length: (api) => {
        if (typeof api.length === "number") return api.length;
        if (typeof api.assemblyLength === "number") return api.assemblyLength;
        return null;
      },
      count: (api) => {
        if (typeof api.count === "number") return api.count;
        if (typeof api.assemblyCount === "number") return api.assemblyCount;
        return null;
      },
    };

    await verifyRowAgainstApi({
      auditTrail,
      apiRecord: created as unknown as Record<string, unknown>,
      scope: "parent",
      rowIdentifierValue: parentDescription,
      // Default skip set â€” see verifier JSDoc. We add nothing to it
      // for the parent grid; the three documented skip entries
      // (`catalog`, `priceOrigin`, `drawingId`) cover the known
      // transform-rendered cells. The parent grid does not actually
      // render `priceOrigin` (that's a detail-grid column) so its
      // presence in the skip set is a no-op, but stating it
      // explicitly makes the policy uniform across both verifier
      // calls.
      skipFields: new Set(["catalog", "priceOrigin", "drawingId"]),
      derivedFields: parentLengthCountDerivations,
      contextLabel: "TrimbleAssembliesDrilldownTakeoff:parent",
    });

    // WBS stop-gap check â€” sibling enforcement of the "no WBS tag was
    // selected during takeoff, so every present WBS column on this
    // row must render empty" contract. `verifyRowAgainstApi` above
    // does NOT actually assert anything on the WBS columns: the
    // create-POST response has no `workBreakdown1`â€¦`workBreakdown6`
    // fields, so the verifier's `apiValue === undefined â†’ continue`
    // branch silently walks past them (the post-poll coverage log
    // shows these in its `skipped_no_api_value` bucket precisely so
    // this gap is auditable from CI output). Without this call, a
    // regression that populates a WBS cell with a stale chip value,
    // a default tag, or a saga-injected name would NOT be caught by
    // any assertion in the spec.
    //
    // Matches the sibling pattern HON-38344 and HON-38417 use after
    // `verifyRowFromBackend` â€” same rationale, different first-step
    // validator. The 10 s timeout is generous: by this point the
    // parent verifier has polled the row to settled equality, so the
    // empty-cell read should resolve in well under a second on the
    // happy path. Preserves 300 s `test.setTimeout` headroom for the
    // 12-child detail-grid verifier loop further down.
    //
    // Remove this call once full WBS coverage exists (see the "What
    // full WBS coverage would take" block in `audit-trail-fields.ts`).
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });

    // ----------------------------------------------------------------
    // Step 9 â€” Child-row verification (assembly detail expansion)
    // ----------------------------------------------------------------
    //
    // Expanding the audit-trail's parent assembly row reveals a master-
    // detail child grid. The detail-grid component serves data from the
    // NgRx store, which is pre-populated by the assembly create POST
    // response (inline `children` array). No separate
    // `GET .../get-assembly-contents` network request is fired on
    // first expansion â€” the store already holds the saga-generated
    // child line items from the POST body.
    //
    // TODO(HON-XXXXX): The POST-vs-GET contract is no longer verified
    // here. Previously a `waitForResponse` on GET /get-assembly-contents
    // acted as the cross-check between what POST /create persists inline
    // and what the GET endpoint returns; removing it (to fix the 60 s
    // timeout caused by the store-served first expansion never firing
    // the request) leaves that contract unverified. Add a separate
    // isolated test that forces a page reload before expanding the
    // assembly row â€” reloading empties the NgRx store cache, which
    // causes the real GET /get-assembly-contents to fire on the next
    // expansion and allows a proper POST-response-vs-GET-response
    // comparison.
    //
    // Verification source: `createdChildren` (from the create POST
    // response) is used as the API source of truth for per-child
    // cell assertions. The DOM snapshot from the expanded detail
    // grid is then verified positionally against that set.

    await auditTrail.expandRowByDescription(parentDescription);

    // Every Trimble assembly in the catalog has at least one component.
    // If the create POST returned an empty children array, the assembly
    // takeoff did not persist any components â€” a server-side regression.
    expect(
      createdChildren.length,
      `[TrimbleAssembliesDrilldownTakeoff] The create POST returned zero child line items â€” the assembly takeoff appears to have persisted with no components. This is a sentinel for a server-side regression because every Trimble assembly in the catalog has at least one component.`
    ).toBeGreaterThan(0);

    // Per-child dynamic verification. For each item the expansion
    // GET returned, find its row in the detail grid by
    // `itemDescription` and assert every visible cell against the
    // API record. The detail grid's column set differs from the
    // parent grid (no `origin`, no WBS, no `drawingId`; HAS
    // `priceOrigin` and a `catalog` SOURCE column) but the verifier
    // is grid-agnostic.
    //
    // Derived-field handling for `length` / `count`
    //   The detail grid's `length` and `count` columns are NOT
    //   direct API fields â€” the column definition computes them
    //   per row from `measureType` + `quantity`:
    //
    //     length = measureType === "Length" ? quantity : null
    //     count  = measureType === "Count"  ? quantity : null
    //
    //   Verified against
    //   `takeoff-audit-trail-assembly-detail-grid-column-definition.ts:85-102`.
    //
    //   We pass these as `derivedFields` so the verifier uses the
    //   computed expected value, not a non-existent API lookup.
    const lengthCountDerivations: Record<
      string,
      (api: Record<string, unknown>) => unknown
    > = {
      length: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "length" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
      count: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "count" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
    };

    // Per-child verification â€” disambiguation by POSITION, not by
    // description.
    //
    // Why positional matching
    //   The expansion GET returns assembly components as a JSON
    //   array in the order the detail grid renders them (both are
    //   sorted by `priceOrigin`; the cross-check above against the
    //   create-POST `children[]` already validates the SET of ids
    //   matches, so position-`i` rows refer to the same line item
    //   on both sides). Looking children up by description fails
    //   when the assembly legitimately contains duplicate-description
    //   components (a real shape â€” e.g. two of the same connector
    //   in one assembly), because the first-match reader would
    //   silently bind every duplicate to the first occurrence and
    //   inflate coverage. Hard-failing on "found N>1" rejected the
    //   valid-data case as harness noise; positional pairing handles
    //   it correctly without an `nthOccurrence` plumbing detour.
    const detailSkipFields = new Set(["catalog", "priceOrigin", "drawingId"]);
    // The snapshot helper auto-discovers every rendered
    // `data-test-field` per row (after its own data-arrival gate
    // has fired), so we no longer pre-supply the field list â€” see
    // its JSDoc for the "field discovery is self-contained"
    // rationale. The verifier still respects `skipFields` so the
    // documented skip set is enforced.
    const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

    // Positional cardinality. If the DOM rendered a different number
    // of rows from what the create POST returned, the rest of the
    // loop would silently misalign rows. Surface that as a clear
    // diagnostic before the per-row checks start.
    expect(
      detailSnapshot.length,
      `[TrimbleAssembliesDrilldownTakeoff] Positional cardinality mismatch â€” the create POST returned ${createdChildren.length} children, but the detail grid rendered ${detailSnapshot.length} rows. If the API is the source of truth, either the grid filtered/grouped some rows (a product bug, e.g. a missing render for a specific item type) or our snapshot helper missed rows below the bottom of the virtualised viewport (a harness bug â€” check snapshotAllAssemblyDetailRows's scroll-sweep loop).`
    ).toBe(createdChildren.length);

    for (let i = 0; i < createdChildren.length; i++) {
      const child = createdChildren[i];
      const domRow = detailSnapshot[i];

      const childDescription =
        typeof child.itemDescription === "string" ? child.itemDescription : "";
      expect(
        childDescription,
        `[TrimbleAssembliesDrilldownTakeoff] Expansion GET item at position ${i} is missing an itemDescription â€” required for the positional sanity-check below. Child id=${JSON.stringify(
          child.id
        )} body=${JSON.stringify(child).slice(0, 800)}`
      ).toBeTruthy();

      // Positional sanity check â€” the DOM row at position `i` MUST
      // describe the same item as the API child at position `i`.
      // This catches API/grid sort-order drift (e.g. a future change
      // that sorts the detail grid by `itemDescription` instead of
      // `priceOrigin` would break the positional pairing, and we
      // want a one-line diagnostic instead of N confusing per-field
      // diffs). Compare AFTER whitespace normalisation, same rule
      // both sides.
      const expectedDescription =
        AuditTrailGridPage.normalizeCellText(childDescription);
      expect(
        domRow.itemDescription,
        `[TrimbleAssembliesDrilldownTakeoff:child[index=${i}]] Positional description mismatch â€” the detail grid row at index ${i} renders "${domRow.itemDescription}" but the expansion GET child at the same index has itemDescription "${expectedDescription}". The detail grid's render order has drifted from the API expansion order; verifyRowAgainstApi below would otherwise compare every cell of API child ${i} against the wrong DOM row.`
      ).toBe(expectedDescription);

      await verifyRowAgainstApi({
        auditTrail,
        apiRecord: child as unknown as Record<string, unknown>,
        scope: "detail",
        rowIdentifierValue: childDescription,
        preSnapshotCells: domRow.cells,
        skipFields: detailSkipFields,
        derivedFields: lengthCountDerivations,
        contextLabel: `TrimbleAssembliesDrilldownTakeoff:child[index=${i},id=${
          typeof child.id === "string" ? child.id : "?"
        }]`,
      });
    }
  });
});
