# EstMep - Graphical Trade Service Item Drilldown Takeoff (UI) Test Plan

## Application overview

This test plan documents the end-to-end verification strategy for taking off a
count-based Trade Service catalog item graphically via canvas annotation on a
**drawing-bearing estimate**, using the **drilldown category browser** to locate
the item rather than a direct text search.

This spec is the **graphical + drilldown** combination — it merges:

- The **graphical canvas commit** workflow from
  `graphical-trade-service-takeoff.spec.ts` (search-based, same canvas
  pattern), and
- The **category drilldown** workflow from
  `estimate-trade-service-item-drilldown-takeoff.spec.ts` (HON-38419,
  non-graphical, form-based commit).

Where `graphical-trade-service-takeoff.spec.ts` locates a specific item by
catalog number ("TP7102"), this scenario follows the first available path in the
Trade Service category tree — exactly as HON-38419 does — but commits via the
Fabric.js canvas annotation surface rather than filling quantity inputs in the
Library Takeoff panel.

UI surfaces exercised by this test:

- **Library / Item Search tab** (`#estimateTakeoffSearch` → `#contentSearchContainer`)
  — implemented by `LibraryTabPage` (`src/pages/library-tab.page.ts`).
  - **Provider dropdown** (`ng-select#content-sources`) — verifies "Trade Service"
    is active and selects it explicitly when it is not. Idempotent guard prevents
    worker-bleed from a prior test that changed the provider.

  - **Drilldown category browser** — DevExtreme Tree List (`role="treegrid"`)
    rendered by the Trade Service provider below the search input. The tree is
    typically 3 levels deep (e.g. "Item Categories" → "Boxes & Cabinets" →
    "Box Accessories"). `LibraryTabPage.selectFirstDrilldownItem()` walks the
    first node at each `aria-level` until `#results-panel-view` contains at least
    one result row, mirroring HON-38419's "always first child" traversal.

  - **Results grid** (`#results-panel-view`) — DevExtreme grid listing catalog
    items in the selected leaf category. `LibraryTabPage.selectFirstResult()`
    clicks the first row and gates on the Takeoff button becoming enabled.

  - **Takeoff button** (`#buttonAddItem`) — on a drawing-bearing estimate this
    click activates canvas annotation mode (draw-mode queueMicrotask path)
    in addition to opening `<mep-library-takeoff-panel>`. The panel POM return
    value is discarded; the commit is driven entirely through the canvas context
    menu below.

- **Graphical Canvas Surface** (`#canvasContainer`) — Fabric.js transparent
  upper-canvas overlay; `#foreground-canvas-container canvas.upper-canvas` is
  the annotation click target. Implemented by `GraphicalTakeoffCanvasPage`
  (`src/pages/graphical-takeoff-canvas.page.ts`).
  - `waitForReady()` — gates on `#canvasContainer` visible + toolbar shed
    `.toolbar-disabled` (drawing background finished loading and scale is
    calibrated).

  - `waitForCountTool()` — required for the library (Trade Service) path: the
    library route activates draw mode via `queueMicrotask` with no panel spinner
    to cover the race. Waits for `button[data-product-id=
"manualCountTakeoffToolbarButton"].selected`.

  - `placeCountAnnotations(COUNT_PLACED)` — places `COUNT_PLACED = 3` left-click
    count-circle annotations on the canvas. Each click increments the count
    metric by 1. Uses `page.mouse.click` at unique coordinates offset from the
    upper-canvas center so annotations never land on each other.

  - `commitViaContextMenu()` — right-clicks at the last annotation coordinate and
    clicks `#commitRunMenuItem`. Fires the orchestrator POST.

- **Audit Trail grid** (`#auditTrailGrid`) — One row per commit. Validated using
  the Two-Stage Polling pattern (same as `graphical-trade-service-takeoff.spec.ts`
  and HON-38341/HON-38494/HON-38505).

### Backend flow

The canvas commit dispatches the same orchestrator saga as all drawing-bearing
graphical specs:

| Action         | Endpoint                                                              | Type      |
| -------------- | --------------------------------------------------------------------- | --------- |
| Canvas commit  | `POST /takeofforchestrators/takeofforchestrator/component-line-items` | Async 202 |
| Non-canvas ref | `POST /estimatelineitem/v1/{estimateId}/components/create`            | Sync      |

**Contracts:**

- The orchestrator returns `202 Accepted`. The body optionally carries
  `{ id, annotationGroupId, ... }`. An empty-body 202 is equally valid.
- If the inline body carries no `id`, the test resolves the line item id from
  `estimatesApi.getAuditTrailItems(estimateId)` using the `catalog +
drawingId + count` fingerprint.
- The created line item's `drawingId` cell must be non-empty (not `"No drawing"`)
  to confirm the canvas annotation was linked to the line item.
- Count-based Trade Service items have `assemblyLength = 0` on the backend; the
  audit-trail grid renders the `length` cell empty (normalises to `0`).

## Test scenarios

### 1. Take off a count-based Trade Service item via category drilldown on the shared drawing-bearing estimate and verify the audit trail

**Spec:** `src/tests/est-mep/graphical-trade-service-item-drilldown-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts` — one-time environment setup
providing persistent calibrated drawings and the shared drawing-bearing estimate.

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` (in
`src/fixtures/index.ts`) — resolves environmental references
(`estimateId`, `estimateName`, `drawingName`) from the env JSON without
incurring a PDF conversion at runtime.

**Pre-conditions**

- Active Cognito UI session state is established (`loggedInContext` worker
  fixture has completed a live login).
- The active environment JSON (`config/environments/<env>.json`) contains
  `sharedDrawingTakeoffEstimateId`, `sharedDrawingTakeoffProjectId`, and a
  calibrated drawing entry provisioned by `drawing-seed.spec.ts`.
- The default layout of the shared estimate may carry orphaned rows from prior
  runs; assertions must use relative deltas (baseline `rowCountBefore`) rather
  than assuming a clean audit trail.

**Constants used in the test**

| Constant       | Value             | Role                                                         |
| -------------- | ----------------- | ------------------------------------------------------------ |
| `COUNT_PLACED` | `3`               | Number of left-click count annotations placed on the canvas. |
| Target catalog | `"Trade Service"` | Audit-trail row fingerprint field — must match exactly.      |
| Target length  | `0`               | Count-based items: backend sets `assemblyLength = 0`.        |

**Steps**

1. **(Via fixture)** `sharedDrawingTakeoffEstimate` resolved from env config. No
   per-test API creation required.

2. Navigate to `/all-estimates`, await visibility of the target estimate row,
   and double-click to land on the graphical takeoff surface. Assert URL matches
   `/graphical-takeoff|drawings/`. Capture `rowCountBefore` from the Audit Trail
   tab as the Stage-1 polling baseline.

3. Open the Library (Items) tab via `estimatePage.openLibraryTab()`. Call
   `itemsTab.ensureProvider("Trade Service")` to guarantee the correct provider
   is active regardless of worker-scoped state from prior tests.

4. Call `itemsTab.selectFirstDrilldownItem()` to walk the Trade Service category
   tree (DevExtreme `role="treegrid"`) clicking the first row at each
   `aria-level` until `#results-panel-view` contains at least one result row.
   No text search term is typed.

5. Call `itemsTab.selectFirstResult()` to select the first result row and enable
   the Takeoff button. Register the orchestrator `waitForResponse` listener
   **before** clicking Takeoff (HON-38228 race-prevention pattern). Call
   `itemsTab.clickTakeoff()`, discarding the returned `LibraryTakeoffPanelPage`
   — the canvas drives the commit. Confirm URL remains on the graphical surface.

6. `canvas.waitForReady()` — gates on drawing background finished loading.
   `canvas.waitForCountTool()` — gates on the count-tool button gaining
   `.selected` (required for the library / Trade Service path). Place
   `COUNT_PLACED = 3` count annotations via `canvas.placeCountAnnotations(3)`.
   Commit via `canvas.commitViaContextMenu()`. Await the orchestrator 202
   response; validate the status code; extract `id` and `annotationGroupId`
   from the body for cleanup.

7. Open the Audit Trail tab. **Stage 1** — `expect.poll` until
   `itemDescriptionCells.count() >= rowCountBefore + 1`. **Stage 2** — scan rows
   backwards from the newest row to find the first matching fingerprint:
   `catalog === "Trade Service"`, `drawingId !== "" && !== "No drawing"`,
   `count === COUNT_PLACED`, `length ≈ 0`. If the orchestrator body carried no
   `id`, resolve it from `estimatesApi.getAuditTrailItems` using the same
   fingerprint. Assert `drawingId` cell contains
   `sharedDrawingTakeoffEstimate.drawingName`.

8. **(afterEach teardown)** `estimatesApi.deleteLineItems(estimateId,
[createdLineItemId], [createdAnnotationGroupId])` — atomic orchestrator DELETE
   that removes both the line item and its canvas annotation group.

**Post-conditions**

- The created line item and its annotation group are deleted from the shared
  estimate (teardown runs even on test failure).
- The shared estimate is left in the same state as it was before the test (no
  orphaned rows beyond those already present from earlier runs).

**Why this spec is distinct from its siblings**

| Spec                                                          | Provider                                                 | Item location          | Estimate type       | Commit path             |
| ------------------------------------------------------------- | -------------------------------------------------------- | ---------------------- | ------------------- | ----------------------- |
| `estimate-trade-service-item-drilldown-takeoff.spec.ts`       | Trade Service                                            | Drilldown              | No-drawing          | Library panel form      |
| `graphical-trade-service-takeoff.spec.ts`                     | Trade Service                                            | Text search ("TP7102") | Drawing-bearing     | Canvas context menu     |
| **this spec**                                                 | **Trade Service**                                        | **Drilldown**          | **Drawing-bearing** | **Canvas context menu** |
| `graphical-trimble-recommendations-drilldown-takeoff.spec.ts` | Trade Service _or_ Trimble Assemblies (runtime-detected) | Favorites drilldown    | Drawing-bearing     | Canvas context menu     |
