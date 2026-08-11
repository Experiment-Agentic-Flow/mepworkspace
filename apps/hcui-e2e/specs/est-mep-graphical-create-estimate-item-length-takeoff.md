# EstMep - Graphical Create Estimate Item with Length Takeoff (UI) Test Plan

## Application overview

This test plan covers the **two-step** Create + Takeoff workflow for a
length-based Estimate Item on a **drawing-bearing estimate**. Unlike the
atomic Create-and-Takeoff panel exercised in
[`est-mep-estimate-item-takeoff-length.md`](./est-mep-estimate-item-takeoff-length.md),
this scenario separates the two operations:

1. **Create** — opens the _Create and Takeoff Estimate Item_ side panel,
   supplies a description and an initial length annotation (length=10), and
   commits via `POST /estimatelineitem/v1/{estimateId}/components/create`.
   This produces **line item 1**.
2. **Takeoff** — selects the newly created row in the Estimate Items grid,
   opens the graphical canvas takeoff tool, draws a length annotation on the
   canvas, and commits via the takeoff orchestrator
   (`POST /takeofforchestrators/takeofforchestrator/component-line-items`).
   This produces **line item 2** (a distinct record with a canvas annotation
   group).

The Estimate is provisioned **with a drawing** via the platform APIs so that
the graphical canvas is visible and the `drawingId` column in the audit trail
carries the actual drawing name rather than `"No drawing"`. Provisioning is
performed by the worker-scoped fixture at the start of the test run; the UI
test starts from a deterministic Estimate that already has a calibrated drawing
attached.

The **Audit Trail** grid (`#auditTrailGrid`) accumulates one row per takeoff
event. After the two-step flow this test expects **two rows** — one from the
Create commit (length=10, entered via the panel) and one from the canvas
Takeoff commit (a positive canvas-derived length ≠ 10).

## Test scenarios

### 1. Create a length-based Estimate Item with a drawing, perform a separate Takeoff, and verify the audit-trail rows

**Spec:** `src/tests/est-mep/graphical-create-estimate-item-length-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts`

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` (in
`src/fixtures/index.ts`) provisions the Trimble Connect project + Estimate +
drawing upload + scale calibration via the platform APIs once per worker,
so the UI test starts from a deterministic Estimate that already has a
calibrated drawing attached.

**Pre-conditions**

- The `loggedInContext` worker fixture has performed a live Cognito UI
  login and committed the post-login WBS bootstrap chain (verified by
  waiting for `workBreakdownStructures.customerForest` in `localStorage`).
- The Estimates API client (`estimatesApi` fixture) is available and the
  prod-guard allows the active environment (dev, stg, or `.ninja`).
- The `sharedDrawingTakeoffEstimate` fixture has confirmed the Estimate is
  reachable (`GET /estimate/{id}` succeeds), that it has at least one
  drawing, and that the drawing has a calibrated scale (`scaleId` + `scale`
  object set).

**Steps**

1. _(API — worker fixture)_ Provision the Estimate and its drawing via the
   platform APIs (`ProjectsApi`, `EstimatesApi`, `LayersApi`). Persist the
   resulting `estimateId`, `drawingId`, and `drawingName` on the fixture so
   every dependent step can reference them without additional network calls.
   The fixture is idempotent: if IDs are already saved in `dev-env.json`
   from a previous run it reuses them and validates their reachability
   before the test begins.

2. Navigate to `/all-estimates` via `AllEstimatesPage.goto()` and wait for
   the seeded Estimate's row to appear by `estimateName`.

3. Open the Estimate via `AllEstimatesPage.goToEstimate(estimateName)`. The
   `EstimatePage` routes to a URL matching `/graphical-takeoff|drawings/`
   because the Estimate has a drawing — the test does **not** need to click
   _Continue without drawings_.

4. Wait for `EstimatePage.waitForReady()`, then call
   `estimatePage.openEstimateItemsTab()` to open the Estimate Item sidebar tab.

5. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v1/{estimateId}/components/create` **before**
   any action that could trigger the POST — race-prevention pattern. The
   POST is fired by the **Commit** click in step 7.

6. Click the **Create Item** button. The _Create and Takeoff Estimate Item_
   side panel opens.

7. Fill the panel via `CreateTakeoffItemPanelPage.fillForm`:
   - **Description**: `E2E-LengthTakeoff-<run-id>` (unique per invocation).
   - **Measure Type**: `length`.
   - **Length**: `10`.
   - **Price**: `20`.
   - **Price Unit**: `100`.
   - **Labor**: `2`.
   - **Labor Unit**: `50`.

8. Click **Commit** via `createPanel.clickCommit()`. Await the
   `POST .../components/create` response. Capture the line item `id`
   (`createdLineItemId`) for cleanup. Wait for the panel to be hidden.

9. In the Estimate Items grid, call `itemsTab.selectRow(description)` to
   select the newly created row.

10. Call `itemsTab.clickTakeoff()`. In graphical mode this activates the
    canvas length-annotation tool rather than opening a side panel.

11. Wait for the canvas via `GraphicalTakeoffCanvasPage.waitForReady()`,
    then call `takeoffCanvas.placeLengthAnnotation()` to draw a length
    annotation on the canvas.

12. Register a `page.waitForResponse(...)` listener for
    `POST /takeofforchestrators/takeofforchestrator/component-line-items`
    **before** the canvas commit — race-prevention pattern.

13. Commit the annotation via `takeoffCanvas.commitViaContextMenu()`. Await
    the orchestrator response. Extract `id` (`takeoffLineItemId`) and
    `annotationGroupId` (`takeoffAnnotationGroupId`) from the response body
    for cleanup. If the body is empty (202 async), resolve the IDs later
    from the Audit Trail API.

14. Open the **Audit Trail** tab via `estimatePage.openAuditTrailTab()`.

**Expected outcomes**

The audit-trail grid contains **two rows** for the description
`E2E-LengthTakeoff-<run-id>`, one per commit. Assertions are split across
three `expect.poll` calls:

**1. Text + numeric cell snapshot (first matching row)**

Asserted via `auditTrail.getCellValuesForRow(description, fields)`. Both
rows share the same text-column values, so a single row snapshot is
sufficient for these fields.

Text columns:

| Column                                 | Expected value               |
| -------------------------------------- | ---------------------------- |
| `itemDescription`                      | `E2E-LengthTakeoff-<run-id>` |
| `catalog`                              | `Estimate Items`             |
| `catalogNumber`                        | `""`                         |
| `sizeString`                           | `""`                         |
| `componentProperties.installationType` | `""`                         |
| `manufacturer`                         | `""`                         |
| `componentProperties.material`         | `""`                         |
| `componentProperties.color`            | `""`                         |
| `componentProperties.finish`           | `""`                         |

Numeric columns (compared via `Number(...)`; empty cells treated as `0`):

| Column          | Expected value | Source                      |
| --------------- | -------------- | --------------------------- |
| `unitPrice`     | `20`           | Price typed in step 7.      |
| `priceQuantity` | `100`          | Price Unit typed in step 7. |
| `labor`         | `2`            | Labor typed in step 7.      |
| `laborQuantity` | `50`           | Labor Unit typed in step 7. |

Note: `count` and `length` are **not** included here — length is verified
separately (see below) and count is not asserted.

**2. Length assertion across both rows**

Asserted via `auditTrail.getLengthsForDescription(description)`. The poll
passes when all of the following hold:

- Exactly **2** length values are present.
- One value equals `10` (from the Create panel input).
- Both values are `> 0`.
- The two values are **not equal** (the canvas-derived length ≠ 10).

The canvas-derived length for row 2 is not fixed — it depends on the
annotation drawn by `GraphicalTakeoffCanvasPage.placeLengthAnnotation()` and
is only required to be a positive number different from the Create-step value.

**3. Per-column order-independent assertions (both rows)**

Asserted via `assertRowTextValuesForDescription`:

| Column      | Expected values (both rows)  |
| ----------- | ---------------------------- |
| `origin`    | `['Manual', 'Manual']`       |
| `drawingId` | `[drawingName, drawingName]` |

Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
`discountMultiplier`) are **not** asserted here because their formulas shift
between regions and locale formatting. A future ticket can add derived
assertions once a canonical formula reference is established.

**Cleanup (afterEach)**

Two separate API calls run in `afterEach`, always — even if the test failed
mid-way. Failures are logged but do not fail the test result.

- **Create-step item** (`createdLineItemId`): deleted via
  `estimatesApi.deleteLineItem(estimateId, createdLineItemId)`. This item
  has no canvas annotation group.
- **Takeoff-step item** (`takeoffLineItemId`): deleted via
  `estimatesApi.deleteLineItems(estimateId, [takeoffLineItemId], [takeoffAnnotationGroupId])`.
  The `annotationGroupId` is required to remove the associated canvas
  annotation. If `takeoffLineItemId` was not captured from the orchestrator
  response body, it is resolved from the Audit Trail API before cleanup
  (look for a row with the matching description that is not `createdLineItemId`).

**Cleanup (worker teardown)**

- The `sharedDrawingTakeoffEstimate` fixture does **not** delete the Estimate
  or drawing on teardown; they are persistent shared resources. Only the
  `APIRequestContext` is disposed. To force re-provisioning, clear the IDs in
  `dev-env.json` and re-run the seed.

## Non-goals for this test

- **Derived audit-trail columns** (`netPrice`, `priceTotal`, `laborTotal`,
  `discountMultiplier`) — formula varies by region and locale formatting;
  out of scope here.
- **WBS column verification** — values depend on the test customer's WBS
  forest and are not deterministic across environments.
- **`metadata.createdDate` column** — hidden by default; verifying it would
  require enabling via the column picker.
- **Count-based takeoff** — this scenario uses length as the measure type
  throughout; the count-based flow is covered by
  [`est-mep-estimate-item-takeoff.md`](./est-mep-estimate-item-takeoff.md).
- **Edit / Delete via UI** — line-item deletion runs via the takeoff
  orchestrator API (the only DELETE that handles annotation cleanup
  atomically).
- **Third and subsequent takeoffs** — this scenario verifies exactly two
  audit-trail rows (one Create commit, one Takeoff commit). Additive takeoffs
  beyond the second cycle are left to a follow-up ticket.
