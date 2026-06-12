# EstMep - Estimate Item Takeoff — length-based (UI) Test Plan

Jira: HON-38322

## Application overview

This test plan extends the count-based scenario documented in
[`est-mep-estimate-item-takeoff.md`](./est-mep-estimate-item-takeoff.md) (HON-38253)
to cover the **length-based** variant of the Estimate Item takeoff
workflow. The HCUI Estimate detail page (`/estimate-takeoff`) renders the
**Create and Takeoff Estimate Item** side panel with a `measureType`
dropdown (`ng-select#measureType`) that switches the quantity input
between **Count Based** and **Length Based** modes. Selecting *Length
Based* hides the count input and shows a length input
(`data-test-input="length"`); both use the shared
`data-test-field="quantity"` selector so the panel POM can drive either
mode without separate plumbing.

Below the form, two DevExtreme grids handle pricing and labor:

- `#takeoffPricingGrid` — columns `price`, `priceQuantity` (UI label
  *Price Unit*), `priceTotal`. Cell-edit mode; `price` and
  `priceQuantity` are editable.
- `#takeoffLaborGrid` — columns `labor`, `laborQuantity` (UI label
  *Labor Unit*), `laborTotal`. Cell-edit mode; `labor` and
  `laborQuantity` are editable.

Mirroring the count-based scenario (HON-38253), the Create + Takeoff
panel's Commit *is* the takeoff event — the audit-trail row is
hydrated as part of the create transaction. The smaller **Takeoff**
side panel (`#customItemTakeoffPanel`) exists for *additional* takeoffs
against the same line item but is not required by this scenario and is
not exercised here; verifying it is left to a follow-up ticket.

## Test scenarios

### 1. Create a length-based estimate line item via UI and verify the resulting audit-trail row

**Spec:** `src/tests/est-mep/estimate-item-takeoff-length.spec.ts`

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

**Steps**

1. Navigate to `/all-estimates` and wait for the
   `GET /estimatedata/estimateinfo/allEstimates` response (the
   deterministic "grid has fresh data" signal — same as HON-38253).
2. Locate the seeded Estimate's row by its unique `<estimate name>` in
   the Name column.
3. Double-click the Name cell using `BasePage.resilientDblClickRow`.
   The orchestration effect routes to `/estimate-takeoff` (or to
   `/takeoff-options` if the Estimate has no drawings, in which case
   the test clicks *Continue without drawings* to reach
   `/estimate-takeoff`).
4. Click the **Estimate Item** tab (`#estimateTakeoffCustomItem`).
5. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v1/{estimateId}/components/create` **before**
   any action that could trigger the POST — HON-38228 race-prevention
   pattern. In this spec the POST is fired later by the **Commit**
   click (step 8), but registering the listener here, before the
   Create Item click in step 6, keeps the registration safely ahead
   of any panel auto-save / pre-commit network activity that might
   fire the POST sooner than expected.
6. Click the **Create Item** button. The *Create and Takeoff Estimate
   Item* side panel opens.
7. Fill the panel via `CreateTakeoffItemPanelPage.fillForm`:
   - **Description**: `E2E-LengthItem-<run-id>` (unique per invocation).
   - **Measure Type**: `length` — selected from the `ng-select#measureType`
     dropdown. This hides the count input and reveals the length input.
   - **Length**: `10`.
   - **Price**: `20` — typed into `#takeoffPricingGrid`'s
     `data-test-field="price"` cell (DevExtreme cell-edit mode).
   - **Price Unit**: `100` — typed into the `priceQuantity` cell.
   - **Labor**: `2` — typed into `#takeoffLaborGrid`'s
     `data-test-field="labor"` cell.
   - **Labor Unit**: `50` — typed into the `laborQuantity` cell.
8. Click **Commit**. The panel auto-closes once the line item is
   persisted **and** the takeoff event is recorded — no separate
   *click Takeoff → enter length → Commit* cycle is needed (the
   Create + Takeoff panel does both atomically). Capture the `id`
   from the response so cleanup can delete the line item regardless
   of test outcome.
9. Switch to the **Audit Trail** tab.

**Expected outcomes**

- A new audit-trail row exists whose `itemDescription` cell equals the
  Description string entered in step 7.
- Every column on that row matches the deterministic expectations for
  a length-based Custom Item with the length / pricing / labor values
  typed in step 7, asserted via a single
  `expect.poll(...).toEqual(...)` over a full-row snapshot returned by
  `AuditTrailGridPage.getCellValuesForRow(description, fields)`.

  Text columns:

  | Column                                  | Expected value      |
  |-----------------------------------------|---------------------|
  | `itemDescription`                       | `E2E-LengthItem-<run-id>` |
  | `catalog`                               | `Estimate Items`    |
  | `catalogNumber`                         | `""`                |
  | `sizeString`                            | `""`                |
  | `componentProperties.installationType`  | `""`                |
  | `manufacturer`                          | `""`                |
  | `componentProperties.material`          | `""`                |
  | `componentProperties.color`             | `""`                |
  | `componentProperties.finish`            | `""`                |
  | `drawingId`                             | `No drawing`        |
  | `origin`                                | `Manual`            |

  Numeric columns (compared via `Number(...)`; empty cells are treated
  as `0` so the diff stays readable):

  | Column                | Expected value | Why                                              |
  |-----------------------|----------------|--------------------------------------------------|
  | `length`              | `10`           | Length typed in step 7.                          |
  | `count`               | `0`            | Length-based items leave count unpopulated.      |
  | `unitPrice`           | `20`           | Price typed in step 7.                           |
  | `priceQuantity`       | `100`          | Price Unit typed in step 7.                      |
  | `labor`               | `2`            | Labor typed in step 7.                           |
  | `laborQuantity`       | `50`           | Labor Unit typed in step 7.                      |

  Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
  `discountMultiplier`) are **not** asserted here because their formulas
  shift between regions and locale formatting — verifying the inputs is
  sufficient to cover the takeoff flow. A future ticket can add derived
  assertions once a canonical formula reference is established.

**Cleanup (afterEach)**

- DELETE the line item via
  `estimatesApi.deleteLineItem(estimateId, id)` using the id captured
  in step 8. Always runs, even if the test failed mid-way. Cleanup
  failures are logged but do not fail the test result.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **Derived audit-trail columns** (`netPrice`, `priceTotal`,
  `laborTotal`, `discountMultiplier`) — formula varies by region and
  locale formatting; out of scope here. See *Expected outcomes* above.
- **WBS column verification** — values depend on the test customer's
  WBS forest and are not deterministic across environments.
- **`metadata.createdDate` column** — hidden by default; verifying it
  would require enabling it via the column picker.
- **Drawing-based length takeoff** — this scenario uses a manually
  entered length, not a graphical / 3D measurement; that flow is out
  of scope.
- **Additional takeoffs via the Takeoff side panel** — the Create +
  Takeoff panel commits the takeoff atomically, so a second cycle
  through `#customItemTakeoffPanel` would just stack another takeoff
  event on the same line item. That additive flow is left to a
  follow-up ticket; this scenario verifies a single takeoff only.
- **Edit / Delete via UI** — line-item deletion runs via the takeoff
  orchestrator API (the only DELETE that handles annotation cleanup
  atomically).
