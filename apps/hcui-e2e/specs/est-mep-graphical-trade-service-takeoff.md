# EstMep - Graphical Trade Service Item Takeoff (UI) Test Plan

Jira: HON-38496

## Application overview

This test plan documents the end-to-end verification strategy for taking off a count-based Trade Service catalog item graphically inside the drawing canvas area.

Where traditional create flows (`HON-38344`) drive quantity values synchronously via input forms on the Library Takeoff panel, this scenario exercises an asynchronous, annotation-driven workflow where user click-actions directly determine the resulting line-item count metric.

UI surface used by this test:

- **Library (Items) Tab** (`#estimateLibraryContainer`) — used to isolate the catalog item.
  - `LibraryTabPage.ensureProvider("Trade Service")` — guarantees regional provider selection fallback for North American Electrical configurations, neutralizing sticky choices from prior worker routines.
  - `LibraryTabPage.search("TP7102")` — queries a single-result count-based catalog element deterministically.
  - `LibraryTabPage.selectFirstResult()` & `clickTakeoff()` — triggers the takeoff loop, sets the application state, and activates the canvas annotation tools. The resulting panel POM handle is explicitly discarded since execution commits directly through canvas shortcuts.

- **Graphical Canvas Surface** (`#canvasContainer`) — intercepts logical pointer operations via a Fabric.js upper-canvas overlay.
  - `.canvas-toolbar-controls:not(.toolbar-disabled)` — used as a readiness probe confirming the drawing asset background has completed hydration and annotation bindings are unlocked.
  - `page.mouse.click(x, y)` — interacts with the overlay canvas area at exact offsets to mimic real user placements, mapping each left-click to a single count-circle node.
  - `#commitRunMenuItem` — accessed via a native right-click action on the active coordinate sequence to fire pointer events (`pointerdown`, `mousedown`, `mouseup`) and dispatch the workspace transaction.

- **Audit Trail Grid** (`#auditTrailGrid`) — validated using a serialized Two-Stage Polling sequence rather than absolute row indexing to account for orphaned background matrix nodes.

### Backend flow

The graphical take-off path routes operations through a specialized asynchronous orchestrator saga instead of synchronous direct component creation links:

| Action                                | Execution Type        | Target Endpoint                                                       |
| ------------------------------------- | --------------------- | --------------------------------------------------------------------- |
| Canvas Right-Click Commit             | Async Saga (HTTP 202) | `POST /takeofforchestrators/takeofforchestrator/component-line-items` |
| Direct Component Creation (Reference) | Synchronous           | `POST /estimatelineitem/v1/{estimateId}/components/create`            |

**Important contracts:**

- **Response Payload Variation**: The orchestration route normally returns an asynchronous `202 Accepted` body containing properties like `{ id, annotationGroupId }`, though an empty-body response is equally compliant.
- **API Fallback Layer**: If inline response body extraction slips due to downstream messaging mutations, a backend collection scan via `estimatesApi.getAuditTrailItems` runs automatically to parse out the active resource entities.
- **In-Place Association**: The line-item must structurally link its parent `drawingId` back to the active environment asset reference to prove proper context coupling.

## Test scenarios

### 1. Take off a count-based Trade Service item via canvas on the seeded drawing estimate and verify audit trail

**Spec:** `src/tests/est-mep/graphical-trade-service-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts` (One-time environment setup providing persistent calibrated drawings)

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` yields environmental references (`estimateId`, `estimateName`, `drawingName`) directly from workspace definitions without compounding wall-clock runtime with redundant PDF conversions.

**Pre-conditions**

- Active Cognito UI session state is established.
- The environment configuration includes pre-calibrated drawing IDs.
- The default layout of the shared target estimate may contain trace data from previous runner execution loops; assertions must explicitly leverage relative deltas.

**Constants used in the test**

| Constant      | Value      | Role                                                                |
| ------------- | ---------- | ------------------------------------------------------------------- |
| `SEARCH_TERM` | `"TP7102"` | Catalog query constraint that yields a deterministic record layout. |
| Target Count  | `2`        | Number of distinct left-clicks dropped over the canvas grid area.   |
| Target Length | `0`        | Expected value matching count-based component domain rules.         |

**Steps**

1. **(Setup)** Map `sharedDrawingTakeoffEstimate.estimateId` straight to `sharedEstimateId` inside the wrapper initialization loop to preserve downstream cleanup paths if navigation routines fail.
2. Route into `/all-estimates`, await visibility constraints for the target row, and double-click to land on the graphical takeoff surface (`/estimate-takeoff`). Assert routing success against `/graphical-takeoff|drawings/`.
3. Capture a baseline metric of `rowCountBefore` using `itemDescriptionCells.count()` inside the active audit view before applying modifications.
4. Open the Library panel, trigger `ensureProvider("Trade Service")`, run a search for `SEARCH_TERM`, and focus on the primary result card via `selectFirstResult()`.
5. Trigger `clickTakeoff()` to spin up the tool layers, and verify the client retains context alignment on the graphical URL structure.
6. Await visibility states for `#canvasContainer` and locate its outer layout bounding box (`bbox`).
7. Assert that `.canvas-toolbar-controls` sheds its `.toolbar-disabled` state wrapper before dispatching mouse commands.
8. Fire two distinct left-click operations inside the bounded coordinates using safe layout offsets (`+100px`, `+150px`) to map out exactly **Count = 2**.
9. Trigger a native pointer right-click at the last coordinate position to open the custom DevExtreme canvas context menu layer.
10. Register a `waitForResponse` interceptor tracking `POST` requests reaching `/takeofforchestrators/...` **before** executing the commit select step to eliminate async message race liabilities.
11. Compute the center bounds of `#commitRunMenuItem` and fire a native mouse click sequence to dispatch the payload.
12. Unpack the resulting JSON body blocks to stash structural `id` and `annotationGroupId` records for teardown routing. If values slip back empty, trigger an immediate structural scan over `estimatesApi.getAuditTrailItems(estimateId)`.
13. Shift application focus to the Audit Trail viewport and initialize **Two-Stage Polling**:
    - **Stage 1**: Assert that the total available rows converge until meeting the delta rule:
      $$\text{itemDescriptionCells.count()} \ge \text{rowCountBefore} + 1$$
    - **Stage 2**: Parse the rows in reverse layout sequence (newest first) to find the primary row containing `catalog === "Trade Service"`, a non-empty `drawingId`, `count === 2`, and an empty `length` string (which normalizes directly to `0`).
14. Perform an inclusion check against the matched row's `drawingId` column cell text blocks to ensure it contains `sharedDrawingTakeoffEstimate.drawingName`.

**Expected outcomes**

- **Saga Resolution**: The orchestration endpoint clears successfully with a `202` response flag.
- **Audit Verification**: Stage 1 settles inside a 60-second window. Stage 2 accurately verifies user input numbers while masking unstable calculated financials.
- **Link Stability**: The `drawingId` string cell safely transitions away from `"No drawing"` values, confirming canvas annotation linkage.

**Cleanup (afterEach)**

- Enforces an automated bulk deletion payload execution loop by feeding captured strings into `estimatesApi.deleteLineItems(sharedEstimateId, [createdLineItemId], [createdAnnotationGroupId])`.
- Intercepts and reports processing errors through isolated `console.error` logs to keep infrastructure reporting clear of masking false flags on runner completion matrices.

## Non-goals for this test

- **Validating Extended Cost Columns**: Explicitly ignores derived math cells (`netPrice`, `priceTotal`, `laborTotal`, `discountMultiplier`) to bypass localization formatting anomalies and high-precision backend rounding mismatches.
- **Assessing Children Assemblies Breakdown**: Excluded by design, as Trade Service items represent terminal nodes that do not evaluate parent-child catalog arrays.
- **Form-Based Quantity Mutation**: Verification remains strictly focused on structural canvas mouse commands; manipulating input inputs via side panels is out of scope.
