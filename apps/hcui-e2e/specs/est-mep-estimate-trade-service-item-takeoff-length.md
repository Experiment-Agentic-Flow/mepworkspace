# EstMep - Trade Service Item Takeoff — Length-Based (UI) Test Plan

Jira: HON-38343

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
`topaz-component-content-provider.ts:14`).

The **Library Takeoff** side panel (`#libraryTakeoffPanel`,
`data-test="libraryTakeoffPanel"`, see
`libs/hcui/takeoff/library/feature/src/lib/components/`
`library-takeoff-panel/library-takeoff-panel.component.html`) opens
once a result row is selected and Takeoff clicked. Key controls used
by this scenario:

| Field        | Selector                                                          | Notes                                                                                                                                            |
| ------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Measure type | `ng-select#measureType` (also `[data-test-select="measureType"]`) | Visible on this surface (`isMeasureTypeVisible="true"`); defaults to "Length Based" for length-based catalog items like THHN-2-RED-STR-AL-1000R. |
| Length       | `[data-test-input="length"]` → inner `<input>`                    | Mounted when `measureType === 'length'`; this scenario enters here.                                                                              |
| Count        | `[data-test-input="count"]` → inner `<input>`                     | Mounted when `measureType === 'count'`; out of scope for HON-38343.                                                                              |
| Commit       | `#submitButton` (also `[data-test-button="commit"]`)              | Inherited from `<mep-takeoff-panel>`; same id as every other takeoff side panel.                                                                 |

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
   length quantity we typed.

This is the SAME endpoint as the count-based Trade Service takeoff flow
(HON-38344) — the orchestrator de-duplicates the no-annotation path.
The practical difference for the test is that the payload carries the
quantity in the length dimension rather than count, and the measure-type
dropdown defaults to "Length Based" for length-based catalog items.

## Test scenarios

### 1. Take off a length-based Trade Service item via UI and verify the audit-trail row

**Spec:** `src/tests/est-mep/estimate-trade-service-item-takeoff-length.spec.ts`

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
5. Type the catalog number **`THHN-2-RED-STR-AL-1000R`** into the
   search input and click Search. Wait for the `mepSpinner` overlay
   (`#searchSpinner [data-test="mep-spinner-background"]`) to retract
   before reading results.
6. Click the first result row in the results grid
   (`#results-panel-view .dx-data-row` — first). This enables the
   Takeoff button via the action panel's selection signal but does
   NOT fire the create POST yet.
7. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v1/{estimateId}/components/create`
   **before** the Takeoff / Commit clicks below — HON-38228
   race-prevention.
8. Click **Takeoff** (`#buttonAddItem`). The Library Takeoff side
   panel (`#libraryTakeoffPanel`) opens.
9. On the library takeoff panel (`#libraryTakeoffPanel`):
   - Verify the measure-type dropdown is on **"Length Based"**
     (the default for THHN-2-RED-STR-AL-1000R, a length-based
     Trade Service item). `ensureLengthBasedMeasure()` is idempotent.
   - Type **`10`** into the length input. The `dx-number-box` only
     commits on `keyup`, so we use `pressSequentially` + trailing
     `Tab` instead of `fill`.
   - Click **Commit** (`#submitButton`). The Commit click fires the
     create POST captured by the listener registered in step 7.
     The panel auto-closes on success.
10. Capture the `id` and `itemDescription` from the create response so
    cleanup can delete the line item AND so the audit-trail row
    validator has an exact description to match against (the item's
    description is catalog-supplied and intentionally NOT hard-coded
    in the test).
11. Switch to the **Audit Trail** tab and verify the row.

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
  formulas.

  **Length vs. count field mapping:**
  For length-based items the backend stores the entered quantity in
  `quantity` but the grid renders it in the **`length`** column (not
  `count`). The shared `BACKEND_TO_GRID_FIELD` mapping routes
  `quantity → count` and `assemblyLength → length`, which is correct
  for count-based items but inverted for length-based items. The spec
  uses `extraInvariants` to override both columns:

  ```ts
  await auditTrail.verifyRowFromBackend(created, {
    extraInvariants: {
      catalog: 'Trade Service',
      count: 0,
      length: lengthQuantity,
    },
  });
  ```

  Null-value handling (also documented in `audit-trail-fields.ts`):
  - **Text-typed null/undefined** backend values are asserted as
    `""` (empty cell).
  - **Numeric-typed null/undefined** backend values are silently
    skipped.

- **WBS columns** (`workBreakdown1`..`workBreakdown6`) are asserted
  empty via `AuditTrailGridPage.expectWbsCellsEmpty(created, ...)`.

**Cleanup (afterEach)**

- DELETE the line item via
  `estimatesApi.deleteLineItem(estimateId, lineItemId)` using the id
  captured in step 10. Always runs, even if the test failed mid-way.
  Cleanup failures are logged at **error** level.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **WBS-aware audit-trail verification.** WBS columns are checked
  for emptiness via `expectWbsCellsEmpty`, but full WBS coverage
  is out of scope.
- **Count-based Trade Service items.** Covered separately by
  `estimate-trade-service-item-takeoff.spec.ts` (HON-38344).
- **Graphical/annotation takeoff.** The seed estimate has no
  drawings; annotation-based length takeoff is not exercised here.
