# EstMep - Trade Service Item Takeoff (UI) Test Plan

Jira: HON-38344

## Application overview

HCUI's Estimate detail page (`/estimate-takeoff`) opens when a user
double-clicks an Estimate row from the All Estimates grid
(`/all-estimates`) or from a project's Estimates list. The page exposes
a left sidebar of takeoff sources:

- **Items** (catalog search) — toolbar anchor `#estimateTakeoffSearch`,
  body `#contentSearchContainer`. The user-facing label is **"Items"**
  but the internal codename in the product code is **"library"** — the
  toolbar template renders `{{ t('library') }}` and the en-US transloco
  file maps `library` → `"Items"`
  (`apps/hcui/src/assets/i18n/en-US.json` line 572). This scenario
  enters here.
- **Favourites** — `#favoritesTakeoff`.
- **Assemblies** — `#assembliesTakeoff` (covered separately by
  `estimate-assembly-takeoff.spec.ts`, landed on develop via HON-38340).
- **Estimate Assemblies** — `#estimateAssembliesTakeoff`.
- **Estimate Items** (local items grid) — `#estimateTakeoffCustomItem`,
  labeled `estimateItemText` → "Estimate Items". This is the
  Create-from-scratch surface; HON-38253 / HON-38322 exercise it. NOT
  the same as the **Items** tab above.
- **Audit Trail** — `#estimateTakeoffAuditTrail`.

The **Items** tab embeds `<mep-library-takeoff>`
(`libs/hcui/takeoff/library/feature/...`) which in turn wraps the shared
`<mep-takeoff-search id="libraryTakeoffSearch">` content-search
component. The shape is structurally identical to the Assemblies tab's
`<mep-takeoff-search id="assemblyTakeoffSearch">` instance — same
provider dropdown / search input / Search button / results grid /
Takeoff button surface — just bound to a different provider list
(catalog item providers like Trade Service / BuildingData / Item
Library, rather than assembly providers like Trimble Assemblies /
Designations).

**Provider naming note ("Trade Service"):**
"Trade Service" is the user-facing display name for SEVERAL backend
provider keys in en-US/en-GB. The provider key for the default Trade
Service entry on NA Electrical is the **Topaz Component** provider
(`topazComponent`, internal `providerName: 'Trade Service'` —
`libs/hcui/content-providers/feature/src/lib/providers/topaz/`
`topaz-component-content-provider.ts:14`). The `BuildingData`,
`topazElectricalNA`, `topazMechanicalNA`, and `topazNA` keys also map
to "Trade Service" in en-US; the POM identifies the option by visible
text rather than by `providerKey` because the option `id` rendered in
the dropdown is a runtime GUID.

The **Library Takeoff** side panel (`#libraryTakeoffPanel`,
`data-test="libraryTakeoffPanel"`, see
`libs/hcui/takeoff/library/feature/src/lib/components/`
`library-takeoff-panel/library-takeoff-panel.component.html`) opens
once a result row is selected and Takeoff clicked. Key controls used
by this scenario:

| Field        | Selector                                                          | Notes                                                                                                                         |
| ------------ | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Measure type | `ng-select#measureType` (also `[data-test-select="measureType"]`) | Visible on this surface (`isMeasureTypeVisible="true"`); defaults to "Count Based" for count-based catalog items like TP7102. |
| Count        | `[data-test-input="count"]` → inner `<input>`                     | Mounted when `measureType === 'count'`; the length input is NOT mounted in this mode.                                         |
| Length       | `[data-test-input="length"]` → inner `<input>`                    | Mounted when `measureType === 'length'`; out of scope for HON-38344.                                                          |
| Commit       | `#submitButton` (also `[data-test-button="commit"]`)              | Inherited from `<mep-takeoff-panel>`; same id as every other takeoff side panel.                                              |

The **Audit Trail** grid (`#auditTrailGrid`) renders 21 columns by
default for the NA Electrical region. This scenario asserts a
deliberately small subset — see _Expected outcomes_ below.

## Backend flow

When the user clicks Commit on the library takeoff panel with no
annotations attached (which is the case for `sharedTakeoffEstimate`
since it has no drawings):

1. `<mep-library-takeoff-panel>` calls
   `LibraryTakeoffPanelFacade.takeoffCommitted()`, which dispatches
   `[Library Takeoff] Committed`.
2. The library-takeoff effect maps that to
   `TakeoffOrchestratorAction.generateLineItem({ estimateLineItem })`,
   building a `Partial<EstimateLineItem>` from the catalog details
   currently in state (`contentCatalog`, `itemSize`, component
   properties, `priceOrigin`, `unitPrice`, `laborOrigin`,
   `laborType`).
3. The orchestrator's `GenerateLineItemOrchestratorEffects
.generateEstimateLineItem$` enriches the partial with takeoff +
   drawing + estimate + WBS data and (no-annotation branch) dispatches
   `EstimateTakeoffAction.createLineItem({ item })`.
4. `createLineItem` calls
   `EstimateLineItemService.createComponentLineItem(...)`, which
   issues **`POST /estimatelineitem/v1/{estimateId}/components/create`**
   with the enriched payload.
5. The audit-trail grid's DataSource picks up the new line item and
   renders a fresh row whose cells reflect the catalog data plus the
   count we typed.

This is the SAME endpoint as the custom-item Create + Takeoff flow
(HON-38253 / HON-38322) — the orchestrator de-duplicates the
no-annotation path. The only practical difference for the test is
that the payload's `itemDescription`, `catalogNumber`,
`componentProperties.*`, and pricing fields come from the catalog
rather than from the test code.

## Test scenarios

### 1. Take off a count-based Trade Service item via UI and verify the audit-trail row

**Spec:** `src/tests/est-mep/estimate-trade-service-item-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (page-level seed
shared by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` (in
`src/fixtures/index.ts`) provisions the Trimble Connect project +
Estimate + LayersTree via the platform APIs once per worker, so the
UI test starts from a deterministic blank Estimate.

**Pre-conditions**

- The `loggedInContext` worker fixture has performed a live Cognito
  UI login and committed the post-login WBS bootstrap chain. Without
  this, the `/estimate-takeoff` resolver silently cancels because
  `customerForestId` is undefined.
- The Estimates API client (`estimatesApi` fixture) is available and
  the prod-guard allows the active environment (dev, stg, or `.ninja`).
- The Layers API client has provisioned `LayersTree_<estimateId>` for
  the seeded Estimate.
- The seeded Estimate's region/industry pairing includes the Topaz
  Component / BuildingData ("Trade Service") provider. The current
  shared seed targets NA Electrical, which does include Trade Service.

**Steps**

1. Navigate to `/all-estimates` and wait for the seeded Estimate row
   to surface (same deterministic "grid has fresh data" signal that
   HON-38253 documents).
2. Double-click the seeded Estimate's row to reach `/estimate-takeoff`
   (the resilient `BasePage.resilientDblClickRow` handles the
   `loadAndSelectEstimate` → router-navigate orchestration; see
   `estimate-item-takeoff.spec.ts` for the full resolver-cancel
   rationale).
3. Click the **Items** tab (`#estimateTakeoffSearch`) on the left
   sidebar. The `<mep-library-takeoff>` content mounts in
   `#contentSearchContainer`.
4. Verify the provider dropdown is on **"Trade Service"**. If not,
   open the dropdown and select Trade Service by visible text
   (`getByRole("listbox").getByText("Trade Service", { exact: true })`
   — the option `id`s are runtime GUIDs and not stable).
5. Type the catalog number **`TP7102`** into the search input and
   click Search. Wait for the `mepSpinner` overlay
   (`#searchSpinner [data-test="mep-spinner-background"]`) to retract
   before reading results.
6. Click the first result row in the results grid
   (`#results-panel-view .dx-data-row` — first). This enables the
   Takeoff button via the action panel's selection signal but does
   NOT fire the create POST yet.
7. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v1/{estimateId}/components/create`
   **before** the Takeoff / Commit clicks below — HON-38228
   race-prevention. The listener is registered here (rather than
   immediately before the Commit click in step 8) so a future
   refactor that consolidates the two clicks does not need to
   revisit predicate placement. Use URL + method only in the
   predicate, NOT status — see
   [assertions.md §3](../docs/playwright-testing/assertions.md)
   Pattern B for the rationale.
8. Click **Takeoff** (`#buttonAddItem`). The Library Takeoff side
   panel (`#libraryTakeoffPanel`) opens.
9. On the library takeoff panel (`#libraryTakeoffPanel`):
   - Verify the measure-type dropdown is on **"Count Based"**. If not,
     open it and select the option by visible text (same
     `getByRole("listbox").getByText` pattern as the provider
     dropdown — ng-select 20.x has no `role="option"` on individual
     items per the empirical-bundle note on the
     sibling `AssembliesTabPage`).
   - Type **`5`** into the count input. The
     `dx-number-box` only commits on `keyup`, so we use
     `pressSequentially` + trailing `Tab` instead of `fill`.
   - Click **Commit** (`#submitButton`). The Commit click fires the
     create POST captured by the listener registered in step 7.
     The panel auto-closes on success.
10. Capture the `id` and `itemDescription` from the create response so
    cleanup can delete the line item AND so the audit-trail row
    validator has an exact description to match against (TP7102's
    description is catalog-supplied and intentionally NOT hard-coded
    in the test).
11. Switch to the **Audit Trail** tab (or read the audit-trail grid
    directly in the adaptive split-pane layout).

**Expected outcomes**

- The create POST returns 2xx with a body containing a non-empty
  `id` and `itemDescription`. The id seeds the cleanup; the
  description seeds the audit-trail row match.
- The library takeoff panel becomes hidden once the commit succeeds
  (stability gate, not a functional assertion).
- A new audit-trail row exists whose `itemDescription` cell equals
  the description returned by the create POST.
- The row's cell values are verified by a single call to
  `AuditTrailGridPage.verifyRowFromBackend(created, opts)` (in
  `src/pages/audit-trail-grid.page.ts`). The validator is
  **strictly data-driven** — every Expected value comes from the
  `IEstimateLineItem` returned by the create-POST, no test-side
  formulas. See
  [assertions.md §11](../docs/playwright-testing/assertions.md) for
  the full validator contract.

  The single call expands to:
  - A **cardinality guard** asserting exactly one row matches
    `itemDescription` (after the value-match poll has settled, so a
    stale duplicate cannot satisfy the count check before the new
    row hydrates).
  - A **cell-level snapshot** covering every column in
    `BACKEND_TO_GRID_FIELD` (`src/pages/audit-trail-fields.ts`):
    `itemDescription`, `catalogNumber`, `manufacturer`, `sizeString`,
    `unitPrice`, `labor`, `priceQuantity`, `laborQuantity`,
    `netPrice`, `priceTotal`, `laborTotal`, `discountMultiplier`,
    `origin`, the four `componentProperties.*` fields
    (`installationType`, `material`, `color`, `finish`), and the
    renames `quantity → count` and `assemblyLength → length`.
  - **Setup invariants** (`SETUP_INVARIANT_EXPECTATIONS`) for cells
    the create-POST response does not carry directly — e.g.
    `drawingId` rendered as `"No drawing"` because the seed estimate
    has no drawings.
  - **Per-call `extraInvariants`** for the `catalog` column —
    expected to be `"Trade Service"` for this scenario because that
    is the provider selected in step 4. The catalog column is not
    derivable from the response body (the backend stores a provider
    GUID; the grid renders the user-facing translation), so it is
    passed in explicitly:

    ```ts
    await auditTrail.verifyRowFromBackend(created, {
      extraInvariants: { catalog: 'Trade Service' },
    });
    ```

  Null-value handling (also documented in `audit-trail-fields.ts`):
  - **Text-typed null/undefined** backend values are asserted as
    `""` (empty cell). The "null → empty cell" rendering rule is
    itself verified; if the UI ever switches to `"N/A"`, `"(blank)"`,
    or similar, the assertion fails loudly. For Trade Service items
    `componentProperties.color` and `componentProperties.finish` are
    routinely null and exercise this branch.
  - **Numeric-typed null/undefined** backend values are silently
    skipped. The grid's null-numeric rendering contract has not been
    probe-verified, and treating null as "unverified" prevents a
    silent pass against an inferred zero. To start asserting a
    previously-null numeric column, populate it via test setup or
    promote it to `SETUP_INVARIANT_EXPECTATIONS`.

- **WBS columns** (`workBreakdown1`..`workBreakdown6`) are NOT in
  `BACKEND_TO_GRID_FIELD` (per-customer, not deterministic). The
  spec asserts the "no auto-tag" contract on them via the sibling
  `AuditTrailGridPage.expectWbsCellsEmpty(created, { timeout: 10_000 })`:
  every WBS column that the grid actually rendered must display an
  empty cell on this row, because the takeoff flow above never
  selected a WBS tag. The "if present" qualifier matters — an
  earlier run revealed `workBreakdown2` rendering on a seed
  estimate believed to have no tree subscriptions, so the column
  set is discovered at runtime rather than hard-coded.

**Out of `verifyRowFromBackend` scope by design:**

- **WBS-extended columns** — covered separately by
  `expectWbsCellsEmpty` above; intentionally absent from
  `BACKEND_TO_GRID_FIELD` because their values are per-customer.
  Full WBS coverage would require subscribing the seed estimate to
  real trees and promoting `workBreakdownN` to the field map; see
  the "What full WBS coverage would take" block in
  `audit-trail-fields.ts`.
- **`metadata.createdDate`** — hidden by default; would need
  column-picker enablement before the validator could see it.
- **Hidden / future columns** — extend `BACKEND_TO_GRID_FIELD` to
  cover them; no spec-level edit required.

**Cleanup (afterEach)**

- DELETE the line item via
  `estimatesApi.deleteLineItem(estimateId, lineItemId)` using the id
  captured in step 10. Always runs, even if the test failed mid-way.
  Cleanup failures are logged at **error** level (rather than warn)
  so CI log dashboards surface stale line items prominently — see
  the `console.error` rationale in the spec for the full reasoning.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **WBS-aware audit-trail verification.** WBS columns are checked
  for emptiness via `expectWbsCellsEmpty`, but full WBS coverage
  (subscribing the seed estimate to real trees and asserting
  populated values) is out of scope; tracked separately. See
  _Expected outcomes_ above and the WBS block in
  `audit-trail-fields.ts`.
- **Length-based Trade Service items.** The flow exists (the
  measure-type dropdown's "Length Based" option is functional on this
  surface and the `LibraryTakeoffPanelPage.fillLength` helper is
  exposed for symmetry), but TP7102 is count-based and a length
  scenario is out of scope here. A follow-up ticket can add a
  length-based variant once a stable length-based catalog item is
  identified.
- **Multi-result selection.** The Takeoff button is single-row only
  for catalog items; multi-select would land an Assembly /
  Estimate-Assemblies flow instead.
- **Drawing-based takeoff.** HON-38344 exercises the no-annotation
  path so the orchestrator dispatches through
  `EstimateTakeoffAction.createLineItem` rather than
  `createComponentLineItemsAnnotations`. Graphical / 3D takeoff is
  out of scope.
- **Edit / Delete via UI.** Line-item deletion runs via the takeoff
  orchestrator API (the only DELETE that handles annotation cleanup
  atomically — `/takeofforchestrators/takeofforchestrator/delete`).

## Notes for reviewers

- The new POMs (`LibraryTabPage`, `LibraryTakeoffPanelPage`) are
  structurally near-identical to `AssembliesTabPage` /
  `AssemblyTakeoffPanelPage` which landed on develop via HON-38340
  (PR #19653, May 2026). The duplication is acknowledged in both new
  POMs' class JSDoc with an explicit note that a follow-up ticket
  should extract a shared `ContentSearchPanelPage` base now that both
  concrete subclasses exist on develop. This PR intentionally does
  NOT do that refactor — it would have stacked HON-38340's POMs and
  HON-38344's POMs into the same review surface and made the
  test-coverage change harder to evaluate independently. The
  duplication is deliberate and load-bearing for review separability;
  the extraction is a clean follow-up.
- The Bitbucket-AI review findings 1 and 2 surfaced during the
  HON-38340 review (`console.warn` → `console.error` for cleanup
  failures, and the
  `TODO(HON-XXXXX)` on the DevExtreme input-container selector) have
  been pre-applied in the new code on this branch. When HON-38340
  merges into develop the same fixes can be cherry-picked into the
  existing `estimate-item-takeoff.spec.ts` /
  `estimate-item-takeoff-length.spec.ts` and the existing
  `create-takeoff-item-panel.page.ts` / `takeoff-panel.page.ts`.
