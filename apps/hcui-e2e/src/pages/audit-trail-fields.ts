/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Backend → grid field mapping for audit-trail row verification.
 *
 * @remarks
 * This module is the **single source of truth** for which `IEstimateLineItem`
 * fields the `AuditTrailGridPage.verifyRowFromBackend` validator compares
 * against the audit-trail DevExtreme grid. Adding or removing a key here is
 * the only edit needed to change verification coverage — there is no
 * per-spec inline field list.
 *
 * ## Coverage policy (HON-38344 — count-based Trade Service items)
 *
 * The validator is **strictly backend-driven**: every Expected value comes
 * from the `IEstimateLineItem` returned by
 * `POST /estimatelineitem/v1/{estimateId}/components/create`. No test-side
 * formulas are computed.
 *
 * Behaviour when the backend value is `null` or `undefined`:
 *
 *   - **Text-typed fields** (anything NOT in {@link NUMERIC_GRID_FIELDS})
 *     are asserted as `""`. The grid renders null text backend values
 *     as empty cells, and the validator makes that contract a hard
 *     assertion rather than silently skipping. If the UI ever starts
 *     rendering null as `"N/A"`, `"(blank)"`, `"null"`, or any other
 *     placeholder, the assertion fails loudly.
 *   - **Numeric-typed fields** are silently skipped. We do not yet have
 *     a probe-verified contract for how the grid renders null backend
 *     numerics (it could be `""`, `"0"`, `"0.00"`, `"$0.00"`, etc.).
 *     Until a future probe-run confirms the rendering, treating null
 *     numeric as "unverified" prevents a silent pass against an
 *     inferred zero. To start asserting a previously-null numeric
 *     column, either populate it via the test setup or promote it to
 *     {@link SETUP_INVARIANT_EXPECTATIONS} once the rendering is
 *     known.
 *
 * Consequences:
 *
 *   - Coverage scales naturally with the backend's response shape. If
 *     the backend starts populating a new field, no test change is
 *     required — the column begins being verified automatically the
 *     next run.
 *   - For text fields, coverage REMAINS in place even when the backend
 *     value goes null. The "null → empty cell" rendering rule is
 *     itself verified. (Note: this is stricter than the original
 *     "skip on null/undefined" policy. See the History section below.)
 *   - Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
 *     `discountMultiplier`) ARE verified because the backend supplies
 *     them in the response. Previously these were excluded with the
 *     rationale "the formula varies by region"; that rationale no
 *     longer applies because we read the post-formula value directly
 *     from the backend instead of re-computing it in the test.
 *
 * ## Silent-pass risk and how it is contained
 *
 * The numeric skip rule above introduces a narrow coverage gap: if the
 * backend regresses and starts returning `null` for a previously-populated
 * numeric field, the test will silently stop verifying that column. This
 * is acceptable because:
 *
 *   1. The cardinality guard (`expectExactlyOneRow`) and existence gate
 *      ensure the row itself is present and unique — a wholesale failure
 *      can never silently pass.
 *   2. `AuditTrailGridPage.getCellValuesForRow` returns `null` (not a
 *      partial map with `""`) when a requested grid column is absent
 *      altogether. So if a column DISAPPEARS from the grid, the diff
 *      surfaces a `Received: null` failure rather than a silent pass.
 *   3. The text-field side, which previously had the same gap, now
 *      actively verifies the empty-cell rendering.
 *
 * If a future ticket needs to assert a literal value for a column
 * regardless of what the backend returns, route it through
 * {@link SETUP_INVARIANT_EXPECTATIONS} or `opts.extraInvariants` on
 * `verifyRowFromBackend`.
 *
 * ## History
 *
 * The original "skip on null/undefined" rule applied uniformly to all
 * fields. It was tightened (May 2026) to assert `""` for null text
 * fields because the user observed empirically that the grid renders
 * null text backend values as empty cells — making "null → empty"
 * a verifiable rendering contract rather than an untested
 * coincidence. The numeric side kept the original skip-on-null rule
 * pending empirical evidence of how the grid renders null numerics.
 *
 * ## Source data (HON-38344 probe run — May 2026)
 *
 * The mapping below was authored against an actual create-POST response
 * captured during the HON-38344 implementation probe run for catalog
 * item `TP7102` (Trade Service). Reproduce by re-adding the temporary
 * `console.log(JSON.stringify(created, null, 2))` immediately after the
 * `createResponse.json()` call in
 * `estimate-trade-service-item-takeoff.spec.ts` and running the spec once.
 *
 * @see audit-trail-grid.page.ts — `verifyRowFromBackend` consumes this map.
 * @see estimate-trade-service-item-takeoff.spec.ts
 * @see replace-item-trade-service-item.spec.ts
 */
export const BACKEND_TO_GRID_FIELD: Readonly<Record<string, string>> = {
  // Identity mappings — same name on both sides.
  itemDescription: "itemDescription",
  catalogNumber: "catalogNumber",
  manufacturer: "manufacturer",
  sizeString: "sizeString",
  unitPrice: "unitPrice",
  labor: "labor",
  priceQuantity: "priceQuantity",
  laborQuantity: "laborQuantity",
  netPrice: "netPrice",
  priceTotal: "priceTotal",
  laborTotal: "laborTotal",
  discountMultiplier: "discountMultiplier",
  origin: "origin",

  // Nested backend fields — flat dotted attribute names in the DOM
  // (e.g. `<td data-test-field="componentProperties.material">`).
  // The validator's `getDottedField` helper traverses these paths
  // on the response object.
  //
  // `color` and `finish` are routinely `null` for Trade Service
  // catalog items (the catalog leaves these optional). The validator
  // converts null text-typed backend values into an `""` Expected
  // (rather than skipping the column), so listing them here actively
  // asserts the "null → empty cell" rendering contract. If the UI
  // ever starts rendering null as "N/A" / "(blank)" / "null" literally,
  // this map starts catching the regression on the next run.
  "componentProperties.installationType":
    "componentProperties.installationType",
  "componentProperties.material": "componentProperties.material",
  "componentProperties.color": "componentProperties.color",
  "componentProperties.finish": "componentProperties.finish",

  // Renames — backend uses one name, the grid uses another.
  // `quantity` → `count`: for non-assembly count-based items the backend
  //   returns the user-entered count under `quantity`. `assemblyCount`
  //   exists in the response but is always 0 for non-assemblies and is
  //   intentionally NOT mapped here.
  // `assemblyLength` → `length`: for count-based items the backend returns
  //   0 for length. The grid renders this as an empty cell; the
  //   validator's `parseGridNumber("")` normalises empty to 0.
  quantity: "count",
  assemblyLength: "length",
};

/**
 * Grid columns whose rendered value should be compared numerically rather
 * than as strings.
 *
 * @remarks
 * Numeric comparison normalises away locale formatting (`"1,234.56"` vs
 * `"1.234,56"`), padded zeros (`"5.00"` vs `"5"`), and currency symbols
 * (`"$1,767.30"` → `1767.30`). The validator runs `parseGridNumber` on the
 * raw cell text and `Number(...)` on the backend value before comparing.
 *
 * Empty cells (`""`) normalise to `0` to mirror the existing contract for
 * read-only / unpopulated cells on count-based rows.
 */
export const NUMERIC_GRID_FIELDS: ReadonlySet<string> = new Set<string>([
  "count",
  "length",
  "unitPrice",
  "labor",
  "priceQuantity",
  "laborQuantity",
  "netPrice",
  "priceTotal",
  "laborTotal",
  "discountMultiplier",
]);

/**
 * Test-setup invariants that the create-POST response cannot carry but
 * which we still need to assert. Hard-coded with explicit justifications.
 *
 * @remarks
 * Only entries that are deterministic for the test environment and which
 * the backend response transforms before rendering should appear here.
 * If the backend response carries the rendered value directly, prefer
 * adding the field to {@link BACKEND_TO_GRID_FIELD} instead.
 *
 *   - `drawingId`: the response carries `null` because the seed estimate
 *     has no drawings attached; the grid renders the literal text
 *     `"No drawing"` via a custom cell template. The transformation lives
 *     in the UI, so the test asserts the rendered text as a literal.
 *
 * ## Why WBS columns (`workBreakdown1`…`workBreakdown6`) are not in this map
 *
 * Investigation findings (HCUI frontend repo, May 2026 — see also
 * `AuditTrailGridPage.expectWbsCellsEmpty` for the stop-gap check that
 * partially compensates for the gap below):
 *
 *   1. **WBS columns are dynamically created**, not statically defined.
 *      `libs/hcui/wbs/feature/src/lib/services/wbs-column-factory.service.ts`
 *      builds the column list from the estimate's
 *      `workBreakdownTreeList`. The static investigation predicted
 *      "empty tree list → zero columns", but an empirical HON-38344
 *      run showed `workBreakdown2` rendering in the DOM despite the
 *      seed estimate provisioned via `sharedTakeoffEstimate` being
 *      believed to have no tree subscriptions. We therefore cannot
 *      pre-commit to a fixed set of present WBS columns from
 *      anything visible at the test layer (seed-estimate config,
 *      static factory inspection, etc.) — the actual rendered set
 *      depends on backend state we are not currently controlling
 *      end-to-end.
 *      → Adding `workBreakdownN` to this mapping today would either
 *      assert against a non-existent column (when absent, → null
 *      from `getCellValuesForRow`, → poll timeout) or assert against
 *      a populated column whose value depends on backend behaviour
 *      that this spec does not configure. Either way the test
 *      flakes without delivering coverage.
 *
 *   2. **All six trees use positional `data-test-field` values.** The
 *      column factory derives the dataField from the tree's
 *      `defaultTreeName`. For the canonical first tree `"Work Breakdown"`
 *      the dataField is `workBreakdown1`. For every other tree the
 *      system uses literal names like `"WorkBreakdown2"`, `"WorkBreakdown3"`,
 *      … which `lowerFirst(...)` converts to `workBreakdown2`,
 *      `workBreakdown3`, …. The user-visible column headers ("Phase",
 *      "Area", "System") are **Transloco translations** of those tree
 *      names — they NEVER appear as `data-test-field` values. So once
 *      WBS verification is wired up, the mapping is a clean identity:
 *      backend field `workBreakdown1` → grid `data-test-field`
 *      `workBreakdown1`, and so on through `workBreakdown6`. The
 *      empirical HON-38344 run confirmed this naming directly
 *      (`workBreakdown2` rendered as a `data-test-field`, not `phase`
 *      or `workBreakdownStructure.treeNames.WorkBreakdown2`).
 *
 *   3. **Cell value source is direct render** (not async lookup). The
 *      `WbsCellTemplateComponent` renders `cell.data[cell.column.dataField]`
 *      inside a `<mep-chip>` with no further resolution. So IF the
 *      columns exist AND the response carries a value, the rendered
 *      `innerText()` equals the backend value. Null → empty cell
 *      (the `@if` guard skips the chip entirely). The render contract
 *      is compatible with our validator — the blocker today is that
 *      the spec does not control the column SET explicitly enough to
 *      assert exact coverage.
 *
 *   4. **No frontend auto-population** on line-item create. The
 *      `WbsEditCellTemplateComponent` only writes a value on explicit
 *      user selection. Whether the BACKEND auto-tags is not
 *      determinable from frontend code alone, but the architecture
 *      strongly implies no auto-population — consistent with the
 *      user contract: "WBS is something we choose in the takeoff
 *      panel; if we don't choose one, the cell must be empty."
 *
 * ## Until full WBS coverage exists, what protects us today
 *
 * `AuditTrailGridPage.expectWbsCellsEmpty(description)` is the
 * stop-gap. It enforces the user contract by:
 *
 *   - Probing the grid at runtime to discover which of
 *     `workBreakdown1`…`workBreakdown6` actually rendered (avoids
 *     the "absent column → null → poll timeout" failure mode that
 *     would result from adding them to {@link BACKEND_TO_GRID_FIELD}).
 *   - For every present WBS column, hard-coding the Expected cell
 *     value to the empty string `""` for the row matching the
 *     supplied description — directly reflecting the contract
 *     "this spec never selects a WBS tag, so the cell must be empty".
 *
 * The HON-38344 spec calls it after `verifyRowFromBackend`. This
 * catches the bug class the row-content validator cannot:
 * `workBreakdownN` is intentionally absent from this mapping, so a
 * present WBS cell containing stale chip text, a fallback string, or
 * a default tag inserted by an upstream regression would NOT show up
 * in the row validator's diff. The stop-gap closes that hole at the
 * value layer.
 *
 * ## What full WBS coverage would take (future ticket)
 *
 *   1. Subscribe the test estimate to a known tree at create time
 *      (set `WorkBreakdownTreeList` on the create-estimate request to
 *      include real `treeId`s from the customer's forest) and verify
 *      empirically which WBS columns render after the change.
 *   2. Either:
 *      (a) Assign a WBS tag explicitly through the takeoff panel and
 *          assert the rendered `nodeName` via `opts.extraInvariants`
 *          (the stored value equals the rendered value — confirmed by
 *          Q5 of the May 2026 investigation), OR
 *      (b) Leave the line item untagged and assert the column renders
 *          empty (using the null → `""` rule already in place for
 *          text fields).
 *   3. Add the subset of `workBreakdown1`…`workBreakdown6` that the
 *      configured tree list produces to {@link BACKEND_TO_GRID_FIELD}
 *      as identity mappings (confirmed valid by finding (2) above).
 *   4. Delete the `expectWbsCellsEmpty` call from the spec — the
 *      positive-space coverage subsumes the stop-gap, AND the row
 *      validator gains real WBS value coverage.
 *   5. Migrate HON-38253 / HON-38322 to `verifyRowFromBackend` so they
 *      pick up the new mapping; their inline expected blocks would
 *      otherwise fail when WBS columns start rendering.
 *
 * Owner: a follow-up ticket dedicated to WBS-aware audit-trail
 * verification, NOT a drive-by extension of HON-38344.
 *
 * ## Why `catalog` (the user-facing "Source" column) is not in this map
 *
 * The audit-trail grid renders a user-facing **"Source"** column at the
 * far right whose underlying DOM attribute is `data-test-field="catalog"`.
 * The cell value is the catalog-source provider the test picked in the
 * Items-tab dropdown before searching (e.g. `"Trade Service"`).
 *
 * The backend response field `catalog` carries a DIFFERENT value: an
 * internal identifier such as `"TopazComponent"` (the backend's
 * provider key, not the user-facing label). The mapping between these
 * is owned by the UI's catalog-source dropdown + i18n and cannot be
 * derived from the create-POST response alone — re-creating that
 * mapping in test code would be a "formula" of exactly the kind this
 * validator design forbids.
 *
 * Recommended verification path: the calling spec passes the rendered
 * value through `opts.extraInvariants` on
 * `AuditTrailGridPage.verifyRowFromBackend`, keyed by the grid
 * `data-test-field`. HON-38344 does this with
 * `{ catalog: "Trade Service" }` because that spec explicitly selects
 * "Trade Service" as the provider.
 *
 * The reason this lives at the spec layer rather than as a module-level
 * invariant is that the rendered value varies by which provider the
 * test selected, so any global default would mislead other specs.
 */
export const SETUP_INVARIANT_EXPECTATIONS: Readonly<Record<string, string>> = {
  drawingId: "No drawing",
};

/**
 * Backend → grid field mapping for **replace-POST payload** verification.
 *
 * @remarks
 * The replace endpoint (`POST /estimatelineitem/v1/{estimateId}/components/replace`)
 * returns an **empty body**, so verification must be driven from the
 * **request payload** (`replacementComponent`) rather than the response.
 *
 * The payload shape differs from the create-POST response (`IEstimateLineItem`)
 * in one key way: `installationType`, `material`, `color`, and `finish` are
 * sent as **flat top-level fields** instead of being nested under
 * `componentProperties`. All other mapped fields are identical.
 *
 * Differences from {@link BACKEND_TO_GRID_FIELD}:
 *
 *   - `installationType`  → `componentProperties.installationType` (flat in payload)
 *   - `material`          → `componentProperties.material`          (flat in payload)
 *   - `color`             → `componentProperties.color`             (absent in payload → `""`)
 *   - `finish`            → `componentProperties.finish`            (absent in payload → `""`)
 *   - `quantity` / `assemblyLength` are absent from the payload — they are
 *     numeric fields and will be silently skipped per the numeric-null rule.
 *
 * Used by {@link AuditTrailGridPage.verifyRowAfterReplace}.
 */
export const BACKEND_TO_GRID_FIELD_AFTER_REPLACE: Readonly<
  Record<string, string>
> = {
  // Identity mappings — same fields present in the replace payload.
  itemDescription: "itemDescription",
  catalogNumber: "catalogNumber",
  manufacturer: "manufacturer",
  sizeString: "sizeString",
  unitPrice: "unitPrice",
  labor: "labor",
  priceQuantity: "priceQuantity",
  laborQuantity: "laborQuantity",
  netPrice: "netPrice",
  priceTotal: "priceTotal",
  laborTotal: "laborTotal",
  discountMultiplier: "discountMultiplier",
  origin: "origin",

  // Flat → nested remaps.
  // The replace payload sends these at the top level while the grid
  // renders them under the `componentProperties.*` data-test-field.
  installationType: "componentProperties.installationType",
  material: "componentProperties.material",

  // These are absent from the replace payload entirely.
  // `getDottedField` returns `undefined` → text-null rule → Expected `""`.
  // This actively asserts the "absent → empty cell" rendering contract,
  // mirroring what BACKEND_TO_GRID_FIELD does for null text fields.
  color: "componentProperties.color",
  finish: "componentProperties.finish",
};
