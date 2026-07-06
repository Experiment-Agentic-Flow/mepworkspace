# EstMep - Assembly Length and Count Takeoff (UI) Test Plan

Jira: HON-38340

## Application overview

This test plan extends the count-based and length-based Estimate **Item**
takeoff scenarios documented in
[`est-mep-estimate-item-takeoff.md`](./est-mep-estimate-item-takeoff.md) (HON-38253)
and
[`est-mep-estimate-item-takeoff-length.md`](./est-mep-estimate-item-takeoff-length.md)
(HON-38322) to cover the **Estimate Assembly** takeoff workflow. Where the
HON-38253 / HON-38322 scenarios create a single custom item via the
**Estimate Item** tab (`#estimateTakeoffCustomItem`), HON-38340 takes off
a multi-component **Assembly** via the **Assemblies** tab
(`#assembliesTakeoff`).

UI surface used by this test:

- **Assemblies tab content** (`#assembliesTakeoffContainer`) — wraps the
  shared content-search component (`#assemblyTakeoffSearch`,
  `[data-test="assembly-search"]`).
  - **Provider dropdown** (`ng-select#content-sources`) — selects the
    content provider. The Topaz / Trimble Assemblies provider's stable
    `providerKey` is `Assemblies`, but the rendered option's `id`
    attribute (`<span id="{{ item.id }}">`) is a **runtime-generated
    GUID** issued by `SearchProviderFacade.addSearchProvider` (see
    `libs/shared/content/unified-search/data-access/src/lib/+state/`
    `providers/search-provider.facade.ts:37`), NOT the providerKey. The
    POM therefore matches the option by its localised `providerName`
    visible text ("Trimble Assemblies" in en-US / en-GB) — locale-stable
    for the supported test matrix.
  - **Search input** (`#contentSearchInput`) and **Search button**
    (`#btnSearch`).
  - **Results panel** (`#results-panel-view`) — DevExtreme grid; rows
    are `.dx-data-row` and a single click on a data cell selects the
    row (no separate row-selector cell, unlike the Estimate Items grid).
  - **Takeoff button** (`#buttonAddItem`) — the action-panel's primary
    button; the visible label is "Takeoff" via the
    `coreTakeoffFeature.takeoffSearch.addTakeoffButton` translation key.
    Disabled until a result row is selected.

- **Assembly takeoff side panel** (`<mep-assembly-takeoff-panel>`,
  `#assemblyTakeoffPanel`, `data-test="assemblyTakeoffPanel"`).
  - For a length+count assembly, the underlying `<mep-takeoff-measure>`
    is rendered with `isMeasureTypeVisible="false"`, so BOTH the length
    AND count `dx-number-box`es are mounted simultaneously. They share
    `data-test-field="quantity"` and are disambiguated by
    `data-test-input="length"` / `data-test-input="count"`.
  - **Commit** button: `#submitButton` scoped inside
    `#assemblyTakeoffPanel`.

- **Audit Trail grid** (`#auditTrailGrid`) — same surface and locator
  strategy as HON-38253 / HON-38322.

### Backend flow

The Commit click dispatches the `takeoffCommitted` action, which the
`generateLineItem$` effect maps to a partial line item with
`isAssembly: true` and `children: <component lines>`. With no annotations
on the takeoff (this scenario does not draw on a graphical canvas), the
orchestrator routes through:

```
takeoffCommitted (assemblies/data-access)
  → generateLineItem (orchestrator/data-access)
  → createAssembly  (estimate/data-access)
  → POST /estimatelineitem/v2/assemblylineitem
```

The POST returns the persisted assembly as an `EstimateLineItem` whose
`id` is the **parent** line item id and whose `children` array carries
the per-component line items the saga generated. The audit-trail grid
records takeoff EVENTS, so a single assembly commit produces exactly
one new audit-trail row (the parent assembly). The per-component child
line items surface in the regular Estimate Items grid (under the
parent assembly), not in the audit trail.

Important: the same base path hosts several SIBLING POST endpoints
that the assembly takeoff flow exercises BEFORE the create:

- `POST …/v2/assemblylineitem/calculate-pricelabor` — fired from the
  debounced length/count effect when the panel fields change.
- `POST …/v2/assemblylineitem/update`,
  `POST …/v2/assemblylineitem/replace`, and
  `POST …/v2/assemblylineitem/replaceAssembly` — used by the edit /
  replace flows (not exercised by this scenario).

The test's `waitForResponse` predicate anchors to end-of-path
(`/v2/assemblylineitem(?:\?|$)/`) to avoid matching the price-labor
sibling, which fires earlier and would resolve the listener with a
body that lacks the `id` we use for cleanup.

## Test scenarios

### 1. Take off a length+count assembly via UI and verify the audit-trail grid

**Spec:** `src/tests/est-mep/estimate-assembly-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (page-level seed
shared by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` (in
`src/fixtures/index.ts`) provisions the Trimble Connect project +
Estimate + LayersTree via the platform APIs once per worker, so the UI
test starts from a deterministic blank Estimate.

**Pre-conditions**

- The `loggedInContext` worker fixture has performed a live Cognito UI
  login and committed the post-login WBS bootstrap chain (verified by
  waiting for `workBreakdownStructures.customerForest` in
  `localStorage`).
- The Estimates API client (`estimatesApi` fixture) is available and
  the prod-guard allows the active environment (dev, stg, or `.ninja`).
- The Layers API client has provisioned `LayersTree_<estimateId>` for
  the seeded Estimate.
- The seeded Estimate's region/industry pairing makes the **Topaz
  Trimble Assemblies** provider available. The
  `AssembliesTakeoffSearchConfigFactoryService` ships the provider only
  for US/CA + Electrical, UK + Mechanical, or UK + Electrical
  combinations. The current `sharedTakeoffEstimate` seed creates a
  US Electrical estimate, so the provider is present.

**Steps**

1. Navigate to `/all-estimates` and wait for the seeded Estimate's row
   to surface (same `waitForEstimateRow` polling as HON-38253 /
   HON-38322).
2. Locate the seeded Estimate's row by its unique `<estimate name>`
   and double-click via `BasePage.resilientDblClickRow`. The
   orchestration effect routes to `/estimate-takeoff` (or to
   `/takeoff-options` if the Estimate has no drawings, in which case
   the test clicks *Continue without drawings* to reach
   `/estimate-takeoff`).
3. Click the **Assemblies** tab (`#assembliesTakeoff`).
4. Verify (and if necessary explicitly select) **Trimble Assemblies**
   in the provider dropdown (`ng-select#content-sources`). On a
   fresh-context worker the dropdown defaults to the Trimble provider
   because it is pushed first into the provider list for the seeded
   estimate's region/industry pairing AND `rememberLastUsedProvider`
   starts with an empty localStorage; the verify-and-correct path
   keeps the test deterministic if either of those facts changes.
5. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v2/assemblylineitem` **before** the
   subsequent Commit click — HON-38228 race-prevention pattern. The
   listener is registered at this point (rather than just before
   Commit) so its predicate is in place ahead of any panel-side
   network activity. Match on URL + method only; assert
   `response.ok()` AFTER `await` resolves so a 4xx surfaces the real
   server payload instead of timing out.
6. Type the assembly name into the search input
   (`#contentSearchInput`). HON-38340 uses
   `1 1/2" PVC in Slab - 3 #1 THHN Copper`.
7. Click **Search** (`#btnSearch`) and wait for the results panel's
   spinner overlay to retract. The `mepSpinner` directive keeps the
   host `#searchSpinner` div permanently mounted; only the
   directive-injected `[data-test="mep-spinner-background"]` overlay
   child toggles `display: block ↔ none`. The POM therefore waits on
   `#searchSpinner [data-test="mep-spinner-background"]` to be hidden,
   not on the host itself.
8. Select the result row via `selectResultByDescription('1 1/2" PVC in Slab - 3 #1 THHN Copper')`
   in `#results-panel-view` and wait for the **Takeoff** button (`#buttonAddItem`)
   to become enabled. Using `selectResultByDescription` (not `selectFirstResult`)
   means a catalog reorder fails the test loudly rather than silently switching
   the seed assembly.
9. Click **Takeoff**. The `<mep-assembly-takeoff-panel>` opens with
   its length and count inputs both visible (the assembly is a
   length+count category, so `isMeasureTypeVisible="false"` and both
   `dx-number-box`es mount).
10. Fill **Length** (`[data-test-input="length"]`) with `10`.
11. Fill **Count** (`[data-test-input="count"]`) with `5`.
12. Click **Commit** (`#submitButton` scoped to
    `#assemblyTakeoffPanel`). Capture the response: the v1 endpoint
    returns `{ header: EstimateLineItem, components: EstimateLineItem[] }`,
    normalised by `runAssemblyTakeoffFlow` to a flat `IEstimateLineItem`
    shape. The parent id and all child ids are stashed via
    `lineItemCleanup.stashIds` for deterministic teardown.
13. Confirm the panel auto-closes (`#assemblyTakeoffPanel` becomes
    hidden) so subsequent navigation does not race against stale DOM.
14. Switch to the **Audit Trail** tab.

**Expected outcomes**

- A new audit-trail row exists whose `itemDescription` cell exactly
  matches the library assembly's description as displayed in the
  search results. The product code maps the line item description
  via `coreTakeoff.description` (the assembly's `name` from the
  library item) — for non-Designation assemblies the row is the
  PARENT row, not the child component rows.

- That parent row's cells reflect the typed Length and Count:

  | Column   | Expected value          | Why                                                            |
  |----------|-------------------------|----------------------------------------------------------------|
  | `length` | `10`                    | Length typed in step 10.                                       |
  | `count`  | `5`                     | Count typed in step 11.                                        |
  | `origin` | `Manual`                | Same as HON-38253 / HON-38322 — no graphical takeoff.          |
  | `drawingId` | `No drawing`         | No drawing linked.                                             |

  The `catalog` column is **not** asserted. Its value is set from the
  provider's `providerKey` (`Assemblies` for the Trimble provider) and
  rendered through the audit-trail's catalog cell template, whose
  human-readable label can shift between releases as the template's
  mapping evolves. Verifying length / count / origin / drawingId
  covers the takeoff flow without coupling to that mapping.

- The audit-trail grid records takeoff EVENTS, not the resulting
  line-item tree. A single assembly commit produces exactly one new
  audit-trail row — the parent assembly. The child component line
  items the saga generates surface in the regular Estimate Items
  grid (under the parent assembly), not here. **This scenario
  therefore asserts the row count went up by at least 1** (the
  parent's takeoff event). We assert a DELTA (not just
  "row-by-description exists") so a stale row left over from a
  previous-run cleanup failure cannot mask a missing new row.

  Verifying the per-component child rows in the Estimate Items grid
  is out of scope for HON-38340 (see *Non-goals* below) — the child
  explosion shape is library-dependent and a follow-up ticket can
  cover it once the chosen library assembly's child set is treated
  as stable.

- Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
  `discountMultiplier`) are **not** asserted — same rationale as
  HON-38253 / HON-38322 (formula shifts between regions / locale
  formatting). The Assembly takeoff panel exposes its own Price /
  Labor section that contributes to those derived fields; this
  scenario verifies only the length / count inputs that produced
  the takeoff.

**Cleanup (happy path)**

- `lineItemCleanup.deleteAll(estimatesApi)` is called at the end of
  the test body. This bulk-DELETEs every line item the commit created
  (parent + children) and proves the delete API is reachable from the
  test run.

**Cleanup (failure path)**

- The `lineItemCleanup` fixture's own teardown drains any remaining
  stashed ids automatically when the test does not reach `deleteAll`.
  The takeoff orchestrator's `/delete` saga handles cascade for
  already-deleted ids, so passing the full set is safe. Cleanup
  failures are logged via `console.error` but do not fail the test
  result.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **Child-row assertions in the Estimate Items grid**
  (per-component manufacturer, material, sizeString, computed
  length/count). The audit-trail tab does not list child component
  line items at all — they surface only in the regular Estimate
  Items grid under the parent assembly. Verifying them is out of
  scope for HON-38340; a follow-up ticket can cover it once the
  chosen library assembly's child set is treated as stable.
- **Derived audit-trail columns** (`netPrice`, `priceTotal`,
  `laborTotal`, `discountMultiplier`) — formula varies by region /
  locale; same rationale as HON-38253 / HON-38322.
- **Pricing / labor inputs on the assembly panel** — HON-38340's
  ticket scope is the length+count takeoff; the panel exposes a
  Price / Labor section but it is left at backend defaults for
  this scenario.
- **Graphical (drawing-based) assembly takeoff** — this scenario
  uses a manually entered length+count, not a canvas measurement.
  The graphical path routes through the
  `createAssemblyLineItemAnnotations` saga (different POST URL)
  and is out of scope here.
- **Editing an existing assembly takeoff** — covered by
  `editAssembly` (different POST URL) and not part of HON-38340.
- **WBS column verification** — values depend on the test
  customer's WBS forest and are not deterministic across
  environments.
- **`metadata.createdDate` column** — hidden by default;
  verifying it would require enabling it via the column picker.
