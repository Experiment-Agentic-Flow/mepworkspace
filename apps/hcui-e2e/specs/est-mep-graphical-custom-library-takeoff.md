# Graphical Custom Library Count-Based Takeoff — Drawing-Bearing Estimate

**Identifier:** HON-38497 (Graphical Custom Library Takeoff)  
**Test File:** `src/tests/est-mep/graphical-custom-library-takeoff.spec.ts`  
**Seed:** `src/tests/est-mep/drawing-seed.spec.ts`

## Overview

This spec exercises **user-owned Custom Library** count-based item takeoff via the **canvas annotation interface** on a drawing-bearing estimate. It combines the graphical-takeoff surface (canvas-based annotation, right-click context menu commit) with the Custom Library provider (API-provisioned, count-based catalog items).

The test validates the complete workflow:

1. Custom Library creation via API
2. Canvas annotation (2 count-circle placements)
3. Commit via orchestrator saga (202 async)
4. Audit-trail row verification (Two-Stage Polling)
5. Cleanup via API (line item + Custom Library)

## Scope

### In Scope

- Count-based Custom Library item provisioning via List Management API
- Graphical-takeoff canvas interaction (count-circle annotations)
- Orchestrator async 202 response handling
- Two-Stage audit-trail verification (row delta + content match)
- Line item and Custom Library cleanup via API

### Out of Scope

- Length-based Custom Library items (distinct measure-type branch)
- Custom Library UI creation (Item Library authoring surface)
- Multi-size or multi-measure-type catalog items
- Assembly expansion / detail-row verification (not applicable to catalog items)
- WBS (Work Breakdown Structure) assignment

## Prerequisites

### Environment Setup

- Worker-scoped `sharedDrawingTakeoffEstimate` fixture must be available (provisioned by `drawing-seed.spec.ts` once per environment)
- Estimate must have at least one converted drawing with a calibrated scale
- Custom Library provisioning must be available via the List Management service (`POST /contentlistmanager/contentlist/lists`)

### Test Data

- Generated per-run via `generateRunId()` to prevent collisions across concurrent workers and back-to-back runs
- Custom Library name: `E2E-CustomLibrary-<runId>`
- Catalog number: `CL-CAT-<runId>`
- All other fields use fixed realistic values (size, unit price, labor hours)

## Step-by-Step Execution

### Step 1: Create a Count-Based Custom Library via API

**Objective:** Provision a fresh Custom Library list and item with realistic catalog data.

**Actions:**

1. Residual cleanup: `customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-")`
   - Deletes every Custom Library list whose description starts with the safe prefix
   - Minimum-prefix guard (≥4 chars) prevents accidental data wipe on typo
2. Create list + item: `customLibrariesApi.createCountBasedCustomLibrary(customLibraryName, {catalogNumber, size, unitPrice, netPrice, laborHours})`
   - List and item both named `customLibraryName` (enables deterministic single-result search)
   - Item is count-based (measure-type defaults to "Count Based" in the takeoff panel)
   - Catalog data includes: size string ("1/2 in"), unit price (25.50), labor hours (0.5)

**Expected Outcome:**

- `list.id` and `item.id` are non-empty strings
- Assigned to `createdCustomLibraryListId` for cleanup in `afterEach`

### Step 2: Create/Reuse a Drawing-Bearing Estimate

**Objective:** Use the worker-scoped shared drawing-bearing estimate (already provisioned by `drawing-seed.spec.ts`).

**Actions:**

- No explicit action — the `sharedDrawingTakeoffEstimate` fixture is injected and ready
- Contains one or more converted drawings with calibrated scales
- Auto-routes to `/graphical-takeoff` when opened

**Expected Outcome:**

- Estimate ID is cached in `sharedEstimateId` for cleanup
- Estimate is accessible and contains drawing(s)

### Step 3: Double-Click the Estimate and Open the Items Tab

**Objective:** Navigate to the drawing-bearing estimate and access the catalog search surface.

**Actions:**

1. `AllEstimatesPage.goto()` → navigate to the all-estimates grid
2. `allEstimatesPage.waitForEstimateRow(estimateName)` → wait for the seeded estimate row
3. `allEstimatesPage.goToEstimate(estimateName)` → double-click to open
4. `estimatePage.waitForReady()` → wait for the estimate detail page to load
5. Verify URL contains `/graphical-takeoff|drawings` (confirms drawing-bearing routing)
6. Capture baseline audit-trail row count for Two-Stage Polling Stage 1
7. `estimatePage.openLibraryTab()` → select the Items tab

**Expected Outcome:**

- Estimate detail page is loaded with graphical-takeoff surface
- Items tab is visible and ready
- Baseline row count is recorded for audit-trail delta assertion

### Step 4: Select 'Custom Library' from the Provider Dropdown

**Objective:** Switch the catalog search provider from its default to the Custom Library provider.

**Actions:**

1. `itemsTab.ensureProvider("Custom Library")`
   - Read the dropdown's current value
   - No-op if already set to "Custom Library"
   - Otherwise, click to open and select the "Custom Library" option

**Expected Outcome:**

- Provider dropdown shows "Custom Library"
- Search input is scoped to user-owned Custom Library items

### Step 5: Enter the Custom Library Name and Click 'Search'

**Objective:** Execute a catalog search for the provisioned Custom Library item.

**Actions:**

1. `itemsTab.search(customLibraryName)` → type the library name and click Search
   - Waits for the search spinner to disappear (search completes)
   - Results grid populates with matching items

**Expected Outcome:**

- Results grid shows exactly one row (the item we created in Step 1)
- Item details visible: catalog number, size, unit price, etc.

### Step 6: Click the First Result Row and Click 'Takeoff'

**Objective:** Select the search result and open the library takeoff side panel (which also activates canvas annotation mode).

**Actions:**

1. `itemsTab.selectFirstResult()` → click the first (and only) grid row
   - Enables the "Takeoff" button via the action panel's selection signal
2. Register orchestrator listener: `page.waitForResponse(...component-line-items..., { timeout: 90_000 })`
   - Installed BEFORE the Takeoff click (HON-38228 race-prevention pattern)
   - Captures the orchestrator 202 response for ID extraction
3. `itemsTab.clickTakeoff()` → click the Takeoff button
   - Opens the Library Takeoff side panel
   - Activates canvas annotation mode for the selected item

**Expected Outcome:**

- Library Takeoff panel is visible and ready
- Canvas is in annotation mode
- Orchestrator listener is armed and ready to capture the commit response

### Step 7: Select Count Based, Annotate on Canvas, and Commit

**Objective:** Verify measure-type is "Count Based", place count-circle annotations, and commit via canvas context menu.

**Actions:**

1. `takeoffPanel.ensureCountBasedMeasure()`
   - Verify the measure-type dropdown is on "Count Based" (the default for this item)
   - Switch if needed (idempotent)
2. Wait for canvas container and drawing background: `#canvasContainer` + `.canvas-toolbar-controls:not(.toolbar-disabled)`
   - Drawing can take up to 60 s to load on first entry
   - Toolbar loses disabled class only after background loads
3. Get canvas bounding box for click offsets
4. Place two count-circle annotations:
   - Clicks placed at `Math.min(100 + i*50, bbox.width - 20)` × `Math.min(100 + i*50, bbox.height - 20)` from the canvas origin (i = 0, 1).
   - Offsets are clamped to stay ≥ 20 px from every canvas edge so clicks always land inside the drawing area, even on constrained CI viewports with a side panel open.
   - A canvas narrower than 20 px throws immediately with a diagnostic error rather than silently missing the drawing area.
5. Right-click to open context menu: `page.mouse.click(..., { button: "right" })`
6. Click "Commit": `#commitRunMenuItem` → native mouse click
   - Fires `POST /takeofforchestrators/takeofforchestrator/component-line-items` (202)
   - Orchestrator listener captures the response
7. Validate orchestrator response: `orchResp.status() === 202 && orchResp.ok()`
   - Extract `orchBody.id`, `orchBody.annotationGroupId` if present
   - Log response body for diagnostics

**Expected Outcome:**

- Two count-circle annotations are placed on the canvas
- Orchestrator returns 202 (Accepted — async saga)
- Line item ID is extracted (either from response body or from audit trail API fallback)
- Annotation group ID is extracted if present

### Step 8: Verify Audit-Trail Grid Has Been Updated

**Objective:** Confirm the new line item appears in the audit-trail grid with correct field values.

**Actions:**

1. **Stage 1 — Row-count delta gate:**
   - `expect.poll(auditTrail.itemDescriptionCells.count(), { timeout: 60_000 }).toBeGreaterThanOrEqual(rowCountBefore + 1)`
   - Proves the orchestrator saga landed and created a row
   - Does NOT assume the baseline was empty (handles shared estimates with prior history)

2. **Stage 2 — Content verification:**
   - Scan the audit-trail grid backwards (newest-first) to find the row matching:
     - `catalog === "Custom Library"` (UI-rendered value for "ItemLibrary")
     - `drawingId !== "" && drawingId !== "No drawing"` (confirms canvas annotation link)
     - `count === 2` (matches the two annotations placed)
     - `length ≈ 0` (count-based items have assemblyLength = 0; grid renders as empty cell; normalizes to 0)
   - Poll until all criteria are met (timeout 60 s)

3. **Fallback ID resolution (if orchestrator returned no id inline):**
   - Query audit-trail API: `estimatesApi.getAuditTrailItems(estimateId)`
   - Scan returned rows (newest-first) for the first match on catalog + count + drawingId
   - Extract `item.id` and `item.annotationGroupId` for cleanup

4. **Drawing name assertion:**
   - `drawingIdCells.allInnerTexts()` — read all drawingId cells
   - Assert at least one contains `sharedDrawingTakeoffEstimate.drawingName`
   - Confirms the canvas annotation was linked to the correct drawing

**Expected Outcome:**

- Audit-trail grid row appears within 60 s
- All field values match the Custom Library item provisioned in Step 1
- Drawing name is correctly recorded
- Line item ID is available for cleanup

### Step 9: Delete the Estimate Line Item via API

**Objective:** Clean up the created line item (runs in `afterEach` even on test failure).

**Actions:**

1. Guard: `if (createdLineItemId && sharedEstimateId)`
2. `estimatesApi.deleteLineItems(sharedEstimateId, [createdLineItemId], [createdAnnotationGroupId] || [])`
   - Deletes the line item + linked annotation group in one atomic call
   - Annotation group list can be empty if not captured (idempotent)

**Expected Outcome:**

- Line item is deleted
- Annotation group is deleted (if present)
- Estimate's audit-trail no longer contains the line item row

### Step 10: Delete the Created Custom Library via API

**Objective:** Clean up the Custom Library list and item (runs in `afterEach` even on test failure).

**Actions:**

1. Guard: `if (createdCustomLibraryListId)`
2. `customLibrariesApi.deleteList(createdCustomLibraryListId)`
   - Cascades to delete all items in the list
   - No separate item deletion required

**Expected Outcome:**

- Custom Library list is deleted
- All items in the list are deleted
- Future runs start with a clean slate (residual cleanup in Step 1 will find no matches)

## Audit-Trail Expected Values

The audit-trail row created by this test contains the following fields (populated from the Custom Library item data and canvas annotation state):

| Field                | Value                       | Source                                                      |
| -------------------- | --------------------------- | ----------------------------------------------------------- |
| `itemDescription`    | `E2E-CustomLibrary-<runId>` | Custom Library item name                                    |
| `catalog`            | `Custom Library`            | Provider dropdown selection (API raw value: `ItemLibrary`)  |
| `catalogNumber`      | `CL-CAT-<runId>`            | Custom Library item metadata                                |
| `sizeString`         | `1/2 in`                    | Custom Library item metadata                                |
| `unitPrice`          | `25.50`                     | Custom Library item metadata                                |
| `netPrice`           | `25.50`                     | `unitPrice * discountMultiplier / priceQuantity` (both = 1) |
| `count`              | `2`                         | Canvas annotation count (two left-clicks)                   |
| `length`             | `0` (empty cell)            | Count-based items have `assemblyLength = 0`                 |
| `drawingId`          | `<drawingName>`             | Drawing on which annotations were placed                    |
| `laborHours`         | `0.5`                       | Custom Library item metadata                                |
| `laborTotal`         | `1.0`                       | `laborHours * count` (0.5 × 2)                              |
| `origin`             | `Custom Library`            | Provider source                                             |
| `discountMultiplier` | `1`                         | Resolver default                                            |

## Error Handling

### Residual Cleanup (Step 1a)

- Individual delete failures are logged but do NOT throw — allows the test to proceed even if a single stale list has permission issues
- The prefix guard (`"E2E-CustomLibrary-"`, ≥4 chars) prevents accidental data wipe on typo

### Orchestrator Response (Step 7)

- Non-202 or non-ok status throws immediately with the response body included
- Empty or non-JSON 202 body is logged but does NOT throw (orchestrator contract allows 202 with empty body)
- Falls back to audit-trail API ID resolution if orchestrator returns no id inline

### Audit-Trail Polling (Step 8)

- Stage 1 timeout (60 s): "Audit trail did not gain a new row within 60 s after canvas commit"
- Stage 2 timeout (60 s): "Could not find audit trail row matching catalog=Custom Library, drawingId set, count=2, length≈0"
- Drawing name assertion timeout (15 s): "Drawing name not found in drawingId cells"

### Cleanup (Steps 9–10)

- Failures are logged at error level (not warning) so CI dashboards surface them prominently
- Each cleanup path is wrapped independently so one failure does not skip the other
- Cleanup runs in `afterEach` so it executes even on mid-test failure

## Timeout Budget

- **Total test timeout:** 600 seconds (10 minutes)
- **Breakdown:**
  - Drawing background load: up to 60 s (first entry only)
  - Canvas annotation + commit + orchestrator response: ~90 s worst-case
  - Audit-trail Stage 1 + Stage 2 polling: up to 120 s combined
  - API setup (residual cleanup + list creation): ~5 s combined
  - API cleanup (line item + list deletion): ~5 s combined
  - Navigation + provider dropdown + search: ~30 s combined
  - Headroom for retried operations: ~190 s

## Related Specs

- **HON-38344** — Estimate Items Tab: Custom Library count-based takeoff (non-graphical)
  - UI-driven catalog item takeoff, sync `/estimatelineitem/v1/.../components/create` endpoint
  - Reusable Custom Library provisioning pattern and residual cleanup
- **HON-38494** — Drawing-backed Assembly Takeoff (graphical)
  - Canvas annotation, async orchestrator 202, audit-trail Two-Stage Polling pattern
  - Assembly detail expansion (not applicable to catalog items)
- **HON-38503** — Drawing Seed (shared provision)
  - Worker-scoped `sharedDrawingTakeoffEstimate` fixture
  - Drawing upload, conversion, and calibration lifecycle

## Accessibility Notes

- No custom ARIA roles or properties are required
- Page Object Models use standard Playwright accessibility APIs (`getByRole`, `getByText`)
- Canvas interaction uses native mouse clicks (Fabric.js does not expose a11y-friendly API for annotation placement)
