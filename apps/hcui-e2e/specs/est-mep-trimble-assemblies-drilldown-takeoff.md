# EstMep - Takeoff a Trimble Assemblies using Drilldowns (UI) Test Plan

Jira: HON-38420 — Takeoff a Trimble Assemblies using Drilldowns

## Application overview

This test plan covers a Trimble Assemblies takeoff that is **discovered via the
drilldown (category-tree) navigation** rather than via free-text search. It is
a direct sibling of HON-38340 ([`est-mep-estimate-assembly-takeoff.md`](./est-mep-estimate-assembly-takeoff.md)):
the seed estimate, the provider, the takeoff side panel, the create POST, and
the audit-trail verification are all the same — the only differentiator is
**how the right-side results grid is populated** (drilldown filter selection
vs. typing a search term).

UI surface used by this test (changes from HON-38340 are highlighted):

- **Assemblies tab content** (`#assembliesTakeoffContainer`) — same shared
  content-search component (`#assemblyTakeoffSearch`,
  `[data-test="assembly-search"]`).
  - **Provider dropdown** (`ng-select#content-sources`) — selects the
    Trimble Assemblies provider. Identical strategy to HON-38340; see
    [`assemblies-tab.page.ts`](../src/pages/assemblies-tab.page.ts) for the
    visible-text matching rationale.
  - **Filter panel** (`#filter-panel-view`) — NEW for this scenario.
    Hosts the drilldown / category-tree component on the left of the
    content-search layout. The panel is rendered because the Trimble
    Assemblies adapter sets `filterCategoriesSupported = true` (see
    `libs/shared/content/unified-search/feature/src/lib/container/`
    `content-search/content-search.component.ts:73-75`).
    - **Tree host** (`#categoryTreeList`) — a DevExtreme `<dx-tree-list>`,
      NOT a Material accordion. Verified against
      `libs/shared/content/unified-search/ui/src/lib/default-components/`
      `search-filter-tree/search-filter-tree.component.html:7-24`.
    - **Rows** — `.dx-treelist-rowsview .dx-row`; label text in
      `.dx-treelist-text-content`.
    - **Container vs leaf — DOM-level signal**:
      a container row carries either a `.dx-treelist-collapsed` or
      `.dx-treelist-expanded` expand icon child; a leaf row carries
      NEITHER (only `.dx-treelist-empty-space` indent spacers).
      Verified against
      `search-filter-tree.component.scss:72-82` (the CSS hooks
      DevExtreme attaches to the expand icon).
    - **Click semantics** (from the unified-search filter component's
      click handler at `search-filter-tree.component.ts:74-91`):
      - Container click → toggle expand/collapse; does NOT fire a
        search.
      - Leaf click → emits `selectionChanged` →
        `SearchFilterFacade.updateSelectedFilterCategories` →
        `filterSearch` action → `SearchEffects.pagedSearch$`. The same
        paged-search effect that a free-text `searchTermUpdated` would
        hit, so the **right-side results grid is the SAME**
        `#results-panel-view` host as in HON-38340.
  - **Results panel** (`#results-panel-view`) — UNCHANGED from HON-38340.
    Selecting a row and clicking the Takeoff button (`#buttonAddItem`)
    works identically.

- **Assembly takeoff side panel** (`<mep-assembly-takeoff-panel>`,
  `#assemblyTakeoffPanel`) — UNCHANGED from HON-38340. Both length and
  count `dx-number-box`es mount simultaneously
  (`isMeasureTypeVisible="false"`) and are disambiguated by
  `data-test-input="length"` / `data-test-input="count"`.

- **Audit Trail grid** (`#auditTrailGrid`) — UNCHANGED from HON-38340.

### Backend flow

The Commit POST is identical to HON-38340 — `POST /estimatelineitem/v2/`
`assemblylineitem`, returning an `EstimateLineItem` whose `id` is the
parent assembly line-item id and whose `children` array carries the
saga-generated component line items. The audit-trail records takeoff
EVENTS — a single assembly commit produces exactly one new **parent**
audit-trail row.

In addition to the parent row, the audit-trail grid supports
**master-detail expansion**: clicking the `.dx-command-expand` chevron
on the parent row mounts a child detail grid
(`<mep-takeoff-audit-trail-assembly-detail-grid>` →
`#takeoff-audit-trail-assembly-detail-grid-container`) that fetches the
per-component line items via:

```
GET .../v2/assemblylineitem/records/get-assembly-contents
  ?estimateId=<id>&assemblyLineItemId=<parentId>
```

The response is an `EstimateLineItem[]` of all components. The detail
grid sorts these by `priceOrigin` (Quoted-first) and renders columns
including `catalogNumber`, `itemDescription`, `sizeString`,
`manufacturer`, `componentProperties.*`, `length` / `count` (derived
from each child's `measureType`), `catalog`, and `priceOrigin`.
Verified against
`libs/hcui/takeoff/estimate/feature/src/lib/components/`
`takeoff-audit-trail-assembly-detail-grid/configuration/`
`takeoff-audit-trail-assembly-detail-grid-column-definition.ts:12-128`.

HON-38420 verifies BOTH the parent row AND the child expansion. The
HON-38340 spec doc claimed children "surface in the Estimate Items grid,
not in the audit trail" — that was incomplete; children DO appear in
the audit trail via this master-detail expansion. A follow-up
housekeeping PR can amend HON-38340's doc to match this observation.

The drilldown navigation does NOT change the `assemblylineitem` POST —
it only changes the **upstream** action that populates the results grid:

| Path                  | Action that fires the search | Effect that runs |
| --------------------- | ---------------------------- | ---------------- |
| HON-38340 (search)    | `searchTermUpdated`          | `pagedSearch$`   |
| HON-38420 (drilldown) | `filterSearch`               | `pagedSearch$`   |

Both go through `pagedSearch$` (`libs/shared/content/unified-search/`
`data-access/src/lib/+state/search/search.effects.ts:52-58`) and land
in the same `#resultsGrid`, so the rest of the test flow (row click →
Takeoff → Commit → audit-trail) is HON-38340 mechanics verbatim.

### Drilldown navigation strategy — walk first child to first leaf

The drilldown topology is **catalog-driven**: node names, hierarchy
depth, and the leaf level all depend on the user's region/industry
pairing and on whether the migration feature flag
`TruEst_DEV_MigrateAssemblies` is on or off (see
`topaz-assemblies-search-config.factory.ts:41-46`). Hardcoding category
names (e.g. "Distribution" → "Services") would couple the test to a
specific catalog topology and break the moment Trimble reorganises the
tree or the seed estimate's region changes.

The POM therefore implements a **generic walker**:

1. Find the first visible row in `#categoryTreeList`.
2. Inspect the row's `aria-expanded` attribute (the WAI-ARIA TreeGrid
   pattern DevExtreme TreeList implements):
   - `"false"` → container, collapsed. Click to expand; poll for the
     row's `aria-expanded` to flip to `"true"`; then poll for the
     row at `cursor+1` to have `aria-level = parentLevel + 1` (the
     first child has materialised via the NgRx lazy-load effect);
     advance the cursor.
   - `"true"` → container, already expanded. Don't click (would
     collapse). Advance the cursor.
   - `null` (attribute absent) → leaf. Click. Stop.
3. Once a leaf is clicked, wait for the search spinner to retract
   and for `#resultsGrid .dx-data-row` to appear — the filter-search
   round-trip is the gate.
4. Hand off to `selectFirstResult()` / `clickTakeoff()` (UNCHANGED
   from HON-38340).

**Why `aria-expanded` and `aria-level`, NOT the DevExtreme icon
classes** (`.dx-treelist-collapsed` / `.dx-treelist-expanded`): the
icon classes proved unreliable in empirical testing on this catalog
— the class-descendant check can match even an expanded row
(suspected DevExtreme rendering both icon elements and toggling
visibility, not class). The ARIA attributes are the authoritative
state signal and align with the W3C TreeGrid pattern. Verified
empirically on HON-38420 — the walker now drives "Distribution →
Services" (level 1 collapsed → expand → level 2 leaf) deterministically.

**Why we cannot use total row-count growth as the expansion signal**:
DevExtreme TreeList renders in **virtualized scrolling mode** in this
app. Expanding a container can REDUCE the visible `.dx-data-row`
count (probe measured 16 → 7 when "Distribution" expanded the
Lighting-sibling rows out of view). Position-stable signals (cursor
advancing through DOM-ordered children) and `aria-level` validation
are the correct gates instead.

**Safety cap**: the walker bounds itself to 20 cursor advances. A real
catalog has 2–4 levels; 20 covers any plausible hierarchy with headroom
and surfaces a clear error rather than hangs the test if the walker
ever loops.

The leaf is **discovered**, not specified. Whatever description the
first row in the resulting grid carries IS the assembly under test.
The spec captures that description at runtime (from the create POST
response) instead of asserting against a hardcoded value.

### Takeoff Type discovery — adaptive panel fill

The first row in the post-drilldown results grid surfaces a
**"Takeoff Type"** column rendering one of three i18n-translated
values (verified against
`libs/shared/estimating/content-provider/topaz-assemblies/feature/src/`
`lib/search-config/columns/column.factory.ts:20-42` and the en-US
strings at the same library's `assets/i18n/en-US.json:2-9`):

| Visible cell value | `AssemblyType` enum        | Panel state                    |
| ------------------ | -------------------------- | ------------------------------ |
| `Count`            | `Count` (`'C'`)            | length DISABLED, count enabled |
| `Length`           | `Length` (`'L'`)           | length enabled, count DISABLED |
| `Count & Length`   | `LengthAndCount` (`'LnC'`) | both enabled                   |

Verified against the disable bindings in
`libs/hcui/takeoff/assemblies/feature/src/lib/components/`
`assembly-takeoff-detail/assembly-takeoff-detail.component.ts:44-50`.

Because the walker DISCOVERS the leaf rather than specifying it,
the test cannot know up-front which variant it will land on — so
the spec **adapts its fill to the panel's actual input state**:

1. Read the grid's `[data-test-field="assemblyType"]` cell on the
   first row (for logging / observability — documents which variant
   was discovered).
2. Open the takeoff panel.
3. Read `panel.isLengthEnabled()` and `panel.isCountEnabled()`. These
   are the authoritative signal (they cover the measure-linked
   takeoff case where BOTH inputs can be disabled even for a
   `Count & Length` assembly — see
   `takeoff-measure.component.ts:125-147 isMeasureDisabled()`).
4. Fill ONLY the enabled inputs:
   - `lengthEnabled === true` → `panel.fillLength("12.5")`
   - `countEnabled === true` → `panel.fillCount("8")`
5. Hand off to the dynamic verifier (`verifyRowAgainstApi`,
   described below). The `length` / `count` columns are supplied as
   derived fields that fall back to `null` when the API record
   exposes no length or no count for this row (e.g. a `Count`-only
   assembly has no `assemblyLength` value). The verifier's
   `apiValue === null` branch then asserts the cell renders empty
   or as numeric zero — the same coverage the previous "build a
   numeric-cells map dynamically" wording aimed at, but routed
   through a single uniform verifier instead of a parallel manual
   map. See `trimble-assemblies-drilldown-takeoff.spec.ts` →
   `parentLengthCountDerivations` for the canonical shape.

If both inputs come back disabled, the spec fails fast with a clear
message — that state means the walker landed on a measure-linked
assembly the manual-fill test cannot drive without a graphical
takeoff.

## Test scenarios

### 1. Take off a Trimble assembly (adaptive Count / Length / Count & Length) via the drilldown navigation

**Spec:** `src/tests/est-mep/trimble-assemblies-drilldown-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (page-level seed
shared by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` (in
`src/fixtures/index.ts`) provisions the Trimble Connect project +
Estimate + LayersTree via the platform APIs once per worker.

**Pre-conditions** — identical to HON-38340. The
`AssembliesTakeoffSearchConfigFactoryService` makes the Topaz / Trimble
Assemblies provider available only for US/CA Electrical, UK Mechanical,
or UK Electrical pairings; `sharedTakeoffEstimate` currently seeds a US
Electrical estimate, so the provider — and its category tree — are both
present.

**Steps**

1. Navigate to `/all-estimates` and wait for the seeded Estimate's row
   (same `waitForEstimateRow` polling as HON-38253 / HON-38322 /
   HON-38340).
2. Double-click the seeded Estimate's row via
   `BasePage.resilientDblClickRow`. Same orchestration chain (resolver
   to `/estimate-takeoff`; click _Continue without drawings_ if the
   `/takeoff-options` interstitial appears).
3. Click the **Assemblies** tab (`#assembliesTakeoff`).
4. Verify (and if necessary explicitly select) **Trimble Assemblies**
   in the provider dropdown. Same verify-and-correct rationale as
   HON-38340.
5. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v2/assemblylineitem` **before** the
   subsequent Commit click (HON-38228 race-prevention pattern). Match
   URL + method only; assert `response.ok()` AFTER `await` resolves so
   a 4xx surfaces the real server payload. The URL anchor matches
   end-of-path (`/v2/assemblylineitem(?:\?|$)/`) to skip the sibling
   `calculate-pricelabor` POST that the panel fires on length/count
   change. Identical hardening to HON-38340.
6. **Walk the drilldown tree to the first leaf** via
   `assembliesTab.drillToFirstLeaf()` (POM method described in
   _Drilldown navigation strategy_ above). The walker also waits for
   `#resultsGrid` to populate so the next steps are read-safe.
7. Read the first result row's **Takeoff Type** column via
   `assembliesTab.getFirstResultTakeoffType()` (selector:
   `[data-test-row="0"] [data-test-field="assemblyType"]`). Log
   the discovered value — one of `Count`, `Length`, `Count & Length`
   — for observability.
8. Click the first result row (`selectFirstResult()`).
9. Click **Takeoff**. The `<mep-assembly-takeoff-panel>` opens; both
   length + count inputs MOUNT regardless of assembly type, but one
   or both may be in a disabled state depending on the takeoff type.
10. Read the panel's input enabled state:
    - `lengthEnabled = await panel.isLengthEnabled()`
    - `countEnabled  = await panel.isCountEnabled()`
      Fail fast if both come back false (measure-linked takeoff outside
      this scenario's scope).
11. Adaptive fill:
    - If `lengthEnabled === true` → fill **Length**
      (`[data-test-input="length"]`) with `12.5`. A decimal value is
      deliberate — it exercises the `dx-number-box` decimal handling
      path (separator + format) which a whole-number input would
      never touch.
    - If `countEnabled === true` → fill **Count**
      (`[data-test-input="count"]`) with `8`.
12. Click **Commit** (`#submitButton` scoped to
    `#assemblyTakeoffPanel`). Capture the parent assembly id and the
    full **`created.children[]`** array (not just ids — we need the
    fields for the cross-check in step 15) from the response, so
    `afterEach` can bulk-delete every line item the commit created.
13. Confirm the panel auto-closes (`#assemblyTakeoffPanel` becomes
    hidden) so subsequent navigation does not race against stale DOM.
14. Switch to the **Audit Trail** tab. **Before** invoking the
    dynamic verifier, call
    `auditTrail.expectExactlyOneRow(parentDescription)` so a stale
    duplicate (e.g. a previous-run row that survived cleanup, or a
    saga that posted twice) surfaces as an explicit
    "expected 1, found N" diagnostic instead of being silently
    absorbed by `verifyRowAgainstApi`'s first-match cell reader.
    Then verify the PARENT row DYNAMICALLY via `verifyRowAgainstApi`
    (see _Dynamic verification engine_ below). The verifier
    discovers every visible column in `#auditTrailGrid` from its
    `[data-test-field]` attributes and asserts each cell against
    the create POST's response — covering `itemDescription`,
    `catalogNumber`, `sizeString`, `componentProperties.*`,
    `manufacturer`, `length`, `count`, `unitPrice`,
    `discountMultiplier`, `netPrice`, `labor`, `priceQuantity`,
    `laborQuantity`, `priceTotal`, `laborTotal`, and `origin` in
    one call. Three columns are documented skips (see _Skip set_
    below). **WBS columns are NOT asserted by `verifyRowAgainstApi`**
    — the API record has no `workBreakdown*` values, so the
    verifier's `undefined → silently skip` branch fires for every
    WBS column. WBS is asserted as a separate negative-space check
    via `auditTrail.expectWbsCellsEmpty(created, ...)` immediately
    after the dynamic verifier — see _Silently NOT asserted_ and
    the call site in `trimble-assemblies-drilldown-takeoff.spec.ts`.
15. **Child-row verification (master-detail expansion).** Register a
    `page.waitForResponse(...)` listener for the
    `GET .../v2/assemblylineitem/records/get-assembly-contents`
    endpoint BEFORE the expand click (HON-38228 race-prevention),
    then call `auditTrail.expandRowByDescription(parentDescription)`
    which clicks the `.dx-command-expand` chevron and waits for the
    `#takeoff-audit-trail-assembly-detail-grid-container` to mount.
    Once the GET resolves:
    - **Cross-check** the create POST's `created.children[]` against
      the expansion GET's response array, comparing by the SET of
      `id`s. The two APIs are different paths to the same data and
      should describe the same set of line items (modulo ordering —
      the detail grid sorts by `priceOrigin` while the create saga
      returns children in creation order).
    - **Snapshot the entire detail grid once via
      `auditTrail.snapshotAllAssemblyDetailRows(fields)`** rather
      than looking children up by description. The snapshot helper
      streams every row in the virtualised grid into an ordered
      list (keyed internally by `aria-rowindex` so rows from
      different render windows dedupe correctly), and returns
      `{ itemDescription, cells }` tuples in DOM order.

    - **Pair rows by POSITION.** The expansion GET returns
      components in the same order the detail grid renders them
      (both sorted by `priceOrigin`), so DOM row at position `i`
      ↔ API child at position `i`. Looking children up by
      description silently collapses legitimate duplicate-description
      rows onto a single first-match index — assemblies can validly
      contain duplicates (e.g. two of the same connector in one
      assembly), and the test must verify each independently.
      Positional pairing handles this without an `nthOccurrence`
      detour.

    - **Positional cardinality assert.** Before the per-row loop
      runs, assert
      `detailSnapshot.length === expansionChildren.length`. A
      mismatch means either a render bug (a row missing from the
      grid for a specific item type) or a harness bug (the scroll
      sweep missed rows below the virtualised viewport). Both
      surface as a single clear diagnostic instead of N confusing
      per-field diffs.

    - **Per-position description sanity check.** Inside the loop,
      assert `domRow.itemDescription === normalise(child.itemDescription)`
      for the current index. This catches API/grid sort-order
      drift (e.g. a future change that sorts the detail grid by
      `itemDescription` instead of `priceOrigin`) with a one-line
      message before the verifier compares every cell against the
      wrong DOM row.

    - **Verifier call.** Run the same dynamic verifier with
      `scope: "detail"` and `preSnapshotCells: domRow.cells`. The
      `preSnapshotCells` field bypasses the description-based
      lookup helper and uses the positionally-resolved cells
      directly. The detail grid renders ~11 columns including
      `catalogNumber`, `itemDescription`, `sizeString`,
      `componentProperties.*`, `manufacturer`, and the derived
      `length` / `count` cells (computed in the column definition
      from `measureType` + `quantity`). All but the documented
      skip set are verified for every child row.

### Dynamic verification engine

`verifyRowAgainstApi(opts)` (module-scoped helper in the spec) is a
single, type-aware row verifier that replaces the historical
"curate a list of expected fields per spec" pattern. It runs for both
the parent audit-trail grid and every child detail grid row.

The verifier:

1. **Discovers** the rendered column set via
   `AuditTrailGridPage.getAllVisibleFieldsForGrid(scope)`, which
   reads every unique `[data-test-field]` attribute from the grid.
   Gates the verification on at least one column having rendered
   (closes a silent-pass hole where an unrendered grid would yield
   an empty diff array and false-pass).
2. **Flattens** the API record into dot-paths so a nested API value
   like `componentProperties.material` can be looked up by the
   grid's own dataField string.
3. **Applies** any caller-supplied derived-field rules. The child
   detail grid passes:

   ```
   length: (api) => api.measureType === "Length" ? api.quantity : null
   count : (api) => api.measureType === "Count"  ? api.quantity : null
   ```

   These match the `calculateDisplayValue` in the detail grid's
   column definition exactly.

4. **Per-field type-aware comparison** inside an `expect.poll`:
   - `undefined` → silently skipped (column exists in DOM but has
     no API value; typical of UI-only columns like WBS).
   - `null` → expect the cell to be empty OR render as numeric
     zero (handles `precisionTwoCell` columns that always show at
     least `"0.00"`).
   - `string` → whitespace-normalised string equality (NBSP /
     double-space tolerant on both sides).
   - `number` → numeric equality with `±0.005` tolerance —
     absorbs DevExtreme `precisionTwoCell` rounding on 2-decimal
     columns without false-failing 3-decimal cells like `labor` or
     `discountMultiplier`.
   - `boolean` → silently skipped (rendered via checkbox glyph,
     no readable text).
5. **Diff reporting**: each iteration returns an array of
   `{ field, apiValue, cellText, reason }` mismatches. The final
   `expect.poll(...).toEqual([])` surfaces every diff in one
   message — far more triage-friendly than serial single-field
   assertions.

### Skip set (documented, applied to both grids)

These three columns are template-rendered transforms of the API
value, not the value itself — a direct string compare always
mismatches even when the data is correct:

| Column        | Why skipped                                                                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `catalog`     | Rendered via `SourceCellTemplateComponent` — displays a brand icon + localised label (e.g. `"Trimble Assemblies"`) vs the API enum (`"Assemblies"`).     |
| `priceOrigin` | Detail-grid column rendered as a checkbox via `calculateCellValue: (li) => li.priceOrigin === "Quoted"`. Cell `.innerText` is empty / a glyph character. |
| `drawingId`   | Parent-grid column has `lookup` + `calculateDisplayValue` that rewrites the UUID to the drawing's display name or the translated `"No drawing"` literal. |

### Expected outcomes (typical headed/headless run on dev)

| Scope     | Discovered | Verified | Skipped (documented) | Silently skipped (no API value) |
| --------- | ---------- | -------- | -------------------- | ------------------------------- |
| Parent    | 26         | 24       | 3                    | 5 (WBS columns)                 |
| Child × N | 11         | 10       | 3                    | 0                               |

(Counts are typical; the verifier adapts to whatever the grid renders
for the current customer / industry configuration.)

In addition to the per-row dynamic verifications:

- A new audit-trail row exists whose `itemDescription` matches the
  description the drilldown surfaced as the first result.
- The audit-trail row count grew by **at least 1**.
- The set of child line-item `id`s returned by the create POST
  `assemblylineitem` response EQUALS the set returned by the
  expansion `get-assembly-contents` GET. Catches divergence between
  the two backend paths (e.g. saga persists a child the GET does not
  echo back).
- For every API child, a matching detail-grid row exists (verified
  by the dynamic verifier finding the row by `itemDescription`).

### Silently NOT asserted (no API source-of-truth)

- WBS columns — the API does not carry `workBreakdown*` values for a
  freshly-created line item, so the verifier's `undefined → skip`
  branch fires for every WBS column. If WBS-aware testing is
  required, a future spec can pre-populate the WBS forest and assert
  those columns explicitly.
- `metadata.createdDate` — column is `visible: false` by default;
  DevExtreme never materialises it into a cell with a `data-test-field`,
  so it does not appear in the discovered field set.

**Cleanup (afterEach)**

- Bulk-DELETE every line item the commit created (parent + children)
  via `estimatesApi.deleteLineItems(estimateId, ids)`. Same
  cascade-tolerant strategy as HON-38340. Always runs, even if the
  test failed mid-way. Cleanup failures are logged at `console.error`
  (CI dashboards collapse `warn`-level lines by default; cleanup
  failures need to be highly visible without becoming a test failure).

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **Free-text search navigation** — covered by HON-38340.
- **Child-row assertions in the Estimate Items grid** — the
  Estimate-Items-tab rendering of the parent + components is a
  separate surface. HON-38420 verifies child rendering only in the
  audit-trail's master-detail expansion.
- **Graphical (drawing-based) assembly takeoff** — different POST URL,
  out of scope.
- **Editing an existing assembly takeoff** — `editAssembly` POST, out
  of scope.
- **WBS-driven assertions (positive-space)** — out of scope; the test
  estimate has no WBS pre-population so the dynamic verifier's
  `skipped_no_api_value` bucket walks past the WBS columns silently.
  The negative-space WBS contract IS enforced via the sibling
  `expectWbsCellsEmpty(...)` call after the parent verification
  (matches HON-38344 / HON-38417). Both calls are removed together
  once full WBS coverage exists — see the "What full WBS coverage
  would take" block in `audit-trail-fields.ts`.
- **Asserting the leaf's name / hierarchy path** — deliberately
  catalog-driven; see "Drilldown navigation strategy".
- **Custom-template / lookup columns** (`catalog`, `priceOrigin`,
  `drawingId`) — see the _Skip set_ table for per-column rationale.

## Notes for reviewers

1. **Audit-trail verification is fully dynamic.** Rather than curate
   a per-spec list of expected fields, HON-38420 introduces a single
   module-scoped helper `verifyRowAgainstApi(...)` that discovers
   the rendered column set from the DOM, flattens the API record
   into dot-paths, and asserts every cell against the API value
   with type-aware comparison (text / numeric-with-tolerance) and a
   small documented skip set. The helper is **module-scoped in the
   spec, not a POM method** — a deliberate choice the verifier's
   JSDoc explains in detail. The short version:
   - The develop-branch canonical pattern `AuditTrailGridPage.`
     `verifyRowFromBackend` (HON-38344, consumed by HON-38344 and
     HON-38417) drives Expected via the `BACKEND_TO_GRID_FIELD`
     renames `quantity → count` and `assemblyLength → length`. The
     ASSEMBLY create-POST returns `count` and `length` at the top
     level of the response object, so applying those renames would
     silently skip both columns on an assembly parent — the exact
     silent-pass class this verifier was written to close.
   - `verifyRowFromBackend` is parent-grid-scoped and has no
     analogue for the `#takeoff-audit-trail-assembly-detail-grid-`
     `container` detail grid that HON-38420 must verify against.
     The dynamic verifier serves both via its `scope` parameter.
   - The negative-space WBS contract (`expectWbsCellsEmpty`) IS
     reused verbatim — see the parent-verification block. The
     dynamic verifier silently skips WBS columns (no API source of
     truth) and the WBS-empty assertion closes that gap.

   Future direction: file a housekeeping ticket
   (`TODO(HON-XXXXX)` in the spec) to either (a) extend
   `BACKEND_TO_GRID_FIELD` with an assembly-specific mapping and
   migrate this spec + HON-38340 onto `verifyRowFromBackend`, or
   (b) promote `verifyRowAgainstApi` to a sibling POM method that
   both assemblies and non-assemblies can share. Whichever option
   the team picks, the migration replaces the body of the
   `verifyRowAgainstApi(...)` call sites — not the call sites
   themselves.

   POM additions that landed on `develop` via this PR:
   `expandRowByDescription`, `getDetailRowCellValuesForRow`,
   `getAllVisibleFieldsForGrid`, `normalizeCellText` (static
   utility). All four are small enough that the migration cost is
   trivial whichever future direction is chosen.

   The coverage log emitted after each verifier call breaks the
   field set into four populations (`discovered`,
   `eligible_after_skip_list`, `compared_against_api`,
   `skipped_no_api_value`) so CI reviewers can audit exactly how
   many columns were actually compared — the previous "Verified N
   of M" shape conflated `compared_against_api` with
   `eligible_after_skip_list`, overstating coverage on the WBS
   columns specifically.

2. **No new fixture, no new API client, no new env-config.** All the
   net-new code is a POM extension on `AssembliesTabPage` for the
   drilldown walker (`drillToFirstLeaf()` + supporting helpers). The
   provider dropdown, results-grid selection, Takeoff button, and
   side-panel interactions are reused verbatim from HON-38340.

3. **The assembly under test is catalog-discovered, not hardcoded.**
   The walker's contract is "always pick the first child at each
   level until you reach a leaf", so the description that ends up on
   the audit-trail row is whatever the first row in the drilldown's
   result grid carries. This is deterministic for a given
   region/industry/license combination but is text-stable only across
   identical environments. The spec captures the description at
   runtime (from the first-result row) and uses that string as the
   audit-trail row-lookup key.

4. **`length = 12.5` is intentionally decimal.** HON-38340 used
   `length = 10` (whole number); using a decimal here covers the
   dx-number-box format/parse path that a whole-number value never
   exercises (locale decimal separator, internal `value` ↔ displayed
   `text` round-trip).
