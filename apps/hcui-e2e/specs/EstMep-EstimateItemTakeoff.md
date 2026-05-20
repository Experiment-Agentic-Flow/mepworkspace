# EstMep - Estimate Item Takeoff (UI) Test Plan

Jira: HON-38253

## Application overview

HCUI's Estimate detail page (`/estimate-takeoff`) opens when a user
double-clicks an Estimate row from the All Estimates grid (`/all-estimates`)
or from a project's Estimates list. The page has a left sidebar of takeoff
sources (Library / Item Search, Favourites, Assemblies, Estimate Assemblies,
**Estimate Item**, **Audit Trail**) and a central work area that hosts both
the **Estimate Items grid** (line items belonging to the estimate) and the
**Audit Trail grid** (one row per takeoff event).

The **Create and Takeoff Estimate Item** side panel — opened from the
Estimate Item tab's *Create Item* button — is the only entry point this
test exercises. It exposes many input fields, but only two are mandatory:

| Field         | Required | Notes                                                              |
|---------------|----------|--------------------------------------------------------------------|
| Description   | Yes      | Free text. First focusable control on open.                        |
| Count         | Yes      | Numeric. DevExtreme NumberBox; `valueChangeEvent="keyup"`.         |
| Catalog Number, Sizes, Item Type, Manufacturer, WBS, Price, Labor | No | All other fields are intentionally left at backend defaults for this scenario. |

The **Audit Trail** grid (`#auditTrailGrid`) renders 21 columns by default
for the NA Electrical region. Two additional column groups exist but are
**not** part of this test's verification scope:

- `metadata.createdDate` — hidden by default (`visible: false`); would need
  column-picker enablement first.
- WBS-extended columns — values are per-customer and not deterministic
  across environments.

## Test scenarios

### 1. Create estimate line item via UI and verify the resulting audit-trail row

**Spec:** `src/Tests/EstMep/EstimateItemTakeoff.spec.ts`

**Seed:** `src/Tests/EstMep/Estimate.seed.spec.ts` (page-level seed shared
by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` (in
`src/Fixtures/index.ts`) provisions the Trimble Connect project + Estimate
+ LayersTree via the platform APIs once per worker, so the UI test starts
from a deterministic blank Estimate.

**Pre-conditions**

- The `loggedInContext` worker fixture has performed a live Cognito UI
  login and committed the post-login WBS bootstrap chain (verified by
  waiting for `workBreakdownStructures.customerForest` in `localStorage`).
  Without this, the `/estimate-takeoff` resolver silently cancels because
  `customerForestId` is undefined.
- The Estimates API client (`estimatesApi` fixture) is available and the
  prod-guard allows the active environment (dev, stg, or `.ninja`).
- The Layers API client has provisioned `LayersTree_<estimateId>` for the
  seeded Estimate (otherwise the takeoff resolver cannot find the layers
  document and stays stuck).

**Steps**

1. Navigate to `/all-estimates` and wait for the
   `GET /estimatedata/estimateinfo/allEstimates` response (deterministic
   "grid has fresh data" signal — replaces brittle fixed waits).
2. Locate the seeded Estimate's row by its unique `<estimate name>` in the
   Name column.
3. Double-click the Name cell using `BasePage.resilientDblClickRow`. The
   grid's `onRowDblClick` dispatches `loadAndSelectEstimate(id)`; the
   orchestration effect routes to `/estimate-takeoff` (or to
   `/takeoff-options` if the Estimate has no drawings, in which case the
   test clicks the *Continue without drawings* button to reach
   `/estimate-takeoff`).
4. Click the **Estimate Item** tab (`#estimateTakeoffCustomItem`) on the
   left sidebar.
5. Click the **Create Item** button. The *Create and Takeoff Estimate
   Item* side panel opens.
6. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v1/{estimateId}/components/create` **before**
   filling the panel — race-prevention pattern from HON-38228.
7. Fill the panel:
   - **Description**: `E2E-LineItem-<run-id>` (unique per invocation —
     `Date.now().toString(36)` + random suffix).
   - **Count**: `5`.
8. Click **Commit**. The panel auto-closes on success; the line item is
   persisted **and** an initial takeoff event (the Count we entered) is
   recorded — no separate "click Takeoff → enter count → Commit" cycle is
   needed.
9. Capture the `id` from the create response so cleanup can delete the
   line item regardless of outcome.
10. Switch to the **Audit Trail** tab (or, in the adaptive layout, the
    audit-trail grid is already in a permanent bottom split-pane).

**Expected outcomes**

- A new audit-trail row exists whose `itemDescription` cell equals the
  Description string entered in step 7.
- Every column on that row matches the deterministic expectations for a
  count-only Custom Item, asserted via a single
  `expect.poll(...).toEqual(...)` over a full-row snapshot returned by
  `AuditTrailGridPage.getCellValuesForRow(description, fields)`.

  Text columns:

  | Column                                  | Expected value      |
  |-----------------------------------------|---------------------|
  | `itemDescription`                       | `E2E-LineItem-<run-id>` |
  | `catalog`                               | `Estimate Items` (translated from `Catalog.Custom` + `!isAssembly`) |
  | `catalogNumber`                         | `""`                |
  | `sizeString`                            | `""`                |
  | `componentProperties.installationType`  | `""`                |
  | `manufacturer`                          | `""`                |
  | `componentProperties.material`          | `""`                |
  | `componentProperties.color`             | `""`                |
  | `componentProperties.finish`            | `""`                |
  | `drawingId`                             | `No drawing`        |
  | `length`                                | `""` (read-only for count-based items) |
  | `origin`                                | `Manual`            |

  Numeric columns (compared via `Number(...)` so formatting/locale never
  flakes the assertion):

  | Column                | Expected value | Why                                            |
  |-----------------------|----------------|------------------------------------------------|
  | `count`               | `5`            | Value entered in step 7.                       |
  | `priceQuantity`       | `1`            | Backend default — "price per 1" when no price entered. |
  | `laborQuantity`       | `1`            | Same rationale.                                |
  | `unitPrice`           | `0`            | No price entered.                              |
  | `discountMultiplier`  | `0`            | Backend default when no price is set.          |
  | `netPrice`            | `0`            | Derived (`unitPrice * discountMultiplier`).    |
  | `labor`               | `0`            | No labor entered.                              |
  | `priceTotal`          | `0`            | Derived (`netPrice / priceQuantity * count`).  |
  | `laborTotal`          | `0`            | Derived (`labor / laborQuantity * count`).     |

**Cleanup (afterEach)**

- DELETE the line item via `estimatesApi.deleteLineItem(estimateId, id)`
  using the id captured in step 9. Always runs, even if the test failed
  mid-way. Cleanup failures are logged but do not fail the test result.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the parent
  Trimble Connect project when the worker exits.

## Non-goals for this first test

- **Price / Labor / Price Unit / Labor Unit entry** — explored during
  HON-38253 development, then reverted to keep the test focused on
  mandatory inputs. The audit-trail snapshot helper
  (`getCellValuesForRow`) is general, so a follow-up test can reuse it
  without changing the POM.
- **WBS column verification** — values depend on the test customer's WBS
  forest and are not deterministic across environments.
- **`metadata.createdDate` column** — hidden by default; verifying it
  would require enabling it via the column picker.
- **Drawing-based takeoff** — this scenario uses a count-only Custom
  Item; graphical / 3D takeoff is out of scope.
- **Multi-line-item creation** — one line item per test.
- **Edit / Delete via UI** — line-item deletion runs via the takeoff
  orchestrator API (the only DELETE that handles annotation cleanup
  atomically).
