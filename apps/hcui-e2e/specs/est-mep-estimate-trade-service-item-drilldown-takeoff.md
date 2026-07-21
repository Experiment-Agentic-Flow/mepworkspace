# EstMep - Estimate Trade Service Item Drilldown Takeoff (UI) Test Plan

Jira: HON-38419

## Application overview

HCUI's Estimate detail page (`/estimate-takeoff`) is reached by
double-clicking an Estimate row from the All Estimates grid
(`/all-estimates`). The page hosts a left sidebar of takeoff sources; this
scenario uses the **Library / Item Search** tab (`#estimateTakeoffSearch`),
which surfaces catalog content through a provider-driven interface.

UI surfaces exercised by this test:

- **Library / Item Search tab** (`#estimateTakeoffSearch` sidebar anchor
  → `#contentSearchContainer` body). Implemented by `LibraryTabPage`
  (`src/pages/library-tab.page.ts`); interactions are scoped to the inner
  `#libraryTakeoffSearch` component to avoid id collisions with sibling
  content-search instances on the same page.
  - **Provider dropdown** (`ng-select#content-sources`) — selects the
    content provider. **Trade Service** is the default provider for the
    Library / Item Search tab and is the only provider exercised by
    this scenario. The verify-and-correct pattern (used by
    `AssembliesTabPage` for its Trimble provider) should be applied
    here too: confirm the dropdown shows Trade Service and explicitly
    select it if not, so the test stays deterministic if the default
    changes in a future release.
  - **Drilldown navigation** — alongside the free-text search input, the
    Trade Service provider renders a hierarchical category browser
    implemented as a DevExtreme Tree List (`role="treegrid"`). The tree
    is hierarchical and commonly reaches leaf categories after a few
    levels (for example "Item Categories" → "Boxes & Cabinets" → "Box
    Accessories"). This scenario follows the **first available path**,
    clicking the first node at the current `aria-level`, waiting for the
    spinner to retract, and then checking whether the results grid has
    populated. If results appear, the drilldown stops immediately;
    otherwise it continues to the next `aria-level`.
    Implemented by `LibraryTabPage.selectFirstDrilldownItem()`.
  - **Results grid** (`#results-panel-view`) — DevExtreme grid listing
    catalog items in the selected drilldown category. Rows are
    `.dx-data-row`; a single click selects a row. Same grid component
    and id as the Assemblies tab results panel.
  - **Takeoff button** (`#buttonAddItem`) — enabled once a result row is
    selected. The visible label is "Takeoff". Clicking it opens the
    takeoff measure side panel.

- **Takeoff side panel** (`#libraryTakeoffPanel`) — opened after clicking
  Takeoff on a Library / Item Search result. Confirmed against the live
  application; distinct from `#customItemTakeoffPanel` (custom-item
  re-takeoff) and `#assemblyTakeoffPanel` (assembly takeoff). Implemented
  by `LibraryTakeoffPanelPage` (`src/pages/library-takeoff-panel.page.ts`).
  The panel exposes:
  - **Measure Type dropdown** (`ng-select#measureType`) — switches
    between **Count Based** (the default, used by this scenario) and
    **Length Based**. This scenario leaves it at the default; no
    explicit selection is needed.
  - **Count quantity input** (`[data-test-input="count"]` scoped to
    `#libraryTakeoffPanel`, inner `<input>` resolved via
    `DX_NUMBER_BOX_INPUT_SELECTOR`) — accepts the numeric count value.
    Use `pressSequentially` (not `fill`) so the `dx-number-box` receives
    real `keyup` events and its model updates correctly. Prepend
    `Control+a` to clear any pre-populated value before typing.
  - **Commit button** (`#submitButton`) — persists the takeoff event
    and closes the panel. Fires the create POST and records a new row
    in the Audit Trail grid.

- **Audit Trail grid** (`#auditTrailGrid`) — one row per takeoff event.
  Each cell is addressable by `[data-test-field="<column>"]` scoped
  inside `#auditTrailGrid` to avoid collision with identically-named
  cells in the Estimate Items grid. Same surface and locator strategy
  as HON-38253 / HON-38322 / HON-38340.

### Backend flow

The Commit click fires `POST /estimatelineitem/v1/{estimateId}/components/create`
— confirmed during implementation; same endpoint as the text-search path
(HON-38344) and the custom-item create flow (HON-38253 / HON-38322). The
response body carries the persisted `EstimateLineItem` whose `id` is
captured for cleanup. The audit-trail grid records the resulting takeoff
event as a new row.

## Test scenarios

### 1. Take off a Trade Service catalog item via drilldown and verify the audit-trail grid

**Spec:** `src/tests/est-mep/estimate-trade-service-item-drilldown-takeoff.spec.ts`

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
  `localStorage`). Without this, the `/estimate-takeoff` resolver
  silently cancels because `customerForestId` is undefined.
- The Estimates API client (`estimatesApi` fixture) is available and
  the prod-guard allows the active environment (dev, stg, or `.ninja`).
- The Layers API client has provisioned `LayersTree_<estimateId>` for
  the seeded Estimate (otherwise the takeoff resolver cannot find the
  layers document and stays stuck).
- The seeded Estimate's region / industry pairing makes the **Trade
  Service** provider available in the Library / Item Search tab.

**Steps**

1. _(API — handled by the `sharedTakeoffEstimate` worker-scoped
   fixture)_ Provision the Trimble Connect project, Estimate, and
   LayersTree via the platform APIs before any UI step runs. The
   Estimate's unique name (`<estimate name>`) is surfaced through the
   fixture for use in subsequent UI steps. This satisfies the
   "Create an Estimate via API" pre-condition.

2. Navigate to `/all-estimates` and wait for the
   `GET /estimatedata/estimateinfo/allEstimates` response
   (deterministic "grid has fresh data" signal — same pattern as
   HON-38253 / HON-38322 / HON-38340). Locate the seeded Estimate's
   row by its unique `<estimate name>` in the Name column. Double-click
   the Name cell using `BasePage.resilientDblClickRow`. The
   orchestration effect routes to `/estimate-takeoff` (or to
   `/takeoff-options` if the Estimate has no drawings, in which case
   the test clicks the _Continue without drawings_ button
   (`#btnNavigateAuditTrail`) to reach `/estimate-takeoff`).

3. Click the **Library / Item Search** tab (`#estimateTakeoffSearch`).
   Wait for `LibraryTabPage.expectVisible()`: the search input
   (`#contentSearchInput`) must be visible and the Search button
   (`#btnSearch`) must be enabled (the button enables only after the
   provider dropdown has populated with at least one provider).

4. Verify (and if necessary explicitly select) **Trade Service** in the
   provider dropdown (`ng-select#content-sources`). The dropdown should
   default to Trade Service on a fresh-context worker; the
   verify-and-correct path keeps the test deterministic if that
   default ever changes. Match the option by its visible provider name
   text using `getByRole("listbox").getByText(name, { exact: true })`
   — the same locale-stable pattern used by `AssembliesTabPage` to
   avoid coupling to the runtime-generated GUID `id` attribute.

5. Click the first node at the current `aria-level` in the Trade Service
   category tree (`role="treegrid"`), wait for the `mepSpinner` overlay
   (`#searchSpinner [data-test="mep-spinner-background"]`) to retract,
   then check whether the results panel (`#results-panel-view`) has
   populated with catalog items. If results appear, stop; otherwise click
   the first node at the next `aria-level` and repeat. Implemented by
   `LibraryTabPage.selectFirstDrilldownItem()`.

6. Click the **first result row** in the results grid
   (`#results-panel-view`) to select it. Wait for the **Takeoff**
   button (`#buttonAddItem`) to become enabled before proceeding.

7. Register a `page.waitForResponse(...)` listener for the takeoff
   create endpoint **before** clicking Takeoff — HON-38228
   race-prevention pattern. The Takeoff click itself only fires a GET
   against the catalog adapter (`getContentDetails`); the create POST
   fires when the user clicks Commit. Registering the listener here,
   between the result-row selection and Takeoff, ensures the predicate
   is in place before the POST can fire. Match on URL + method only;
   assert `response.ok()` AFTER `await` resolves so a 4xx surfaces the
   real server payload instead of timing out.

8. Click **Takeoff** (`#buttonAddItem`). Wait for the takeoff side
   panel (`#libraryTakeoffPanel`) to open and be ready for interaction
   (`LibraryTakeoffPanelPage.expectVisible()`: measure-type dropdown
   visible).

9. Confirm that the **Measure Type** dropdown (`ng-select#measureType`)
   shows **Count Based** as the active selection (the default). No
   explicit selection action is needed; this step is a defensive
   assertion that the panel initialised in the expected state.

10. Fill the **Count** quantity input with `3`. Use
    `Control+a` → `pressSequentially("3")` → `Tab` to:
    (a) clear any value pre-populated by the panel on open, and
    (b) dispatch the real `keyup` events that the dx-number-box
    requires to commit its model. The trailing `Tab` also triggers
    any `blur` handlers that update validation state before Commit is
    clicked.

11. Click **Commit** (`#submitButton`). Await the `waitForResponse`
    listener registered in step 7. Parse the response body to capture
    the created line item `id`. Confirm the panel (`#libraryTakeoffPanel`)
    auto-closes after the commit so subsequent navigation does not race
    against stale DOM.

12. Click the **Audit Trail** tab (`#estimateTakeoffAuditTrail`) and
    wait for the grid to be visible
    (`AuditTrailGridPage.expectVisible()`).

**Expected outcomes**

- A new audit-trail row is verified by
  `AuditTrailGridPage.verifyRowFromBackend(created, { extraInvariants:
{ catalog: "Trade Service" } })`. This method matches the row by the
  `itemDescription` returned in the create-POST response body and
  asserts every backend-supplied field that maps to a visible grid
  column (see `audit-trail-fields.ts` for the field mapping). Transient
  grid-hydration delays are covered by the method's internal polling.

- That row's cells reflect the count entered in step 10 and the
  expected metadata for a manual, drawing-free count-based takeoff:

  | Column      | Expected value  | Why                                                   |
  | ----------- | --------------- | ----------------------------------------------------- |
  | `count`     | `3`             | Count entered in step 10.                             |
  | `length`    | `0`             | Read-only / empty for count-based items.              |
  | `origin`    | `Manual`        | No graphical takeoff; quantity entered manually.      |
  | `drawingId` | `No drawing`    | No drawing linked to the seeded Estimate.             |
  | `catalog`   | `Trade Service` | Set from the Trade Service provider selection in      |
  |             |                 | the Items-tab dropdown; passed as an                  |
  |             |                 | `extraInvariants` override to `verifyRowFromBackend`. |

  Numeric column comparisons use `Number(...)` so empty grid cells
  are treated as `0` and the diff stays readable.

  Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
  `discountMultiplier`) are **not** asserted — their formulas shift
  between regions and locale formatting; verifying the count input is
  sufficient to cover the takeoff flow (same rationale as HON-38253 /
  HON-38322 / HON-38340).

**Cleanup (afterEach)**

- DELETE the line item via `estimatesApi.deleteLineItem(estimateId, id)`
  using the id captured in step 11. Always runs, even if the test
  failed mid-way. Cleanup failures are logged but do not fail the test
  result.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **Free-text search within the Trade Service provider** — this scenario
  exercises the drilldown (category browser) navigation path only.
  Text-search is a separate flow and is left to a follow-up ticket.
- **Exhaustive drilldown traversal** — the test always follows the first
  available node at each level of the Trade Service category tree;
  exercising alternative branches or asserting the complete category
  structure is out of scope.
- **Length-based takeoff** — this scenario uses the default Count Based
  measure type. Length-based takeoff from the Library / Item Search
  tab is out of scope.
- **Derived audit-trail columns** (`netPrice`, `priceTotal`,
  `laborTotal`, `discountMultiplier`) — formula varies by region and
  locale formatting; same rationale as HON-38253 / HON-38322 /
  HON-38340.
- **Full WBS mapping verification** — exhaustive WBS value assertions are
  out of scope because values depend on the test customer's WBS forest and
  are not deterministic across environments. A stop-gap check that rendered
  WBS cells are empty for this flow remains in scope.
- **`metadata.createdDate` column** — hidden by default; verifying it
  would require enabling it via the column picker.
- **Edit / Delete via UI** — line-item deletion runs via the Estimates
  API (the only DELETE that handles annotation cleanup atomically).
- **Graphical (drawing-based) takeoff** — this scenario enters count
  quantity manually; canvas / 3D measurement is out of scope.
- **Additional takeoffs on the same line item** — a single takeoff
  event per test run; additive retakeoff flows are left to follow-up
  tickets.
