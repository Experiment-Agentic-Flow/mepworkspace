# EstMep — Graphical Assembly Length Takeoff (UI) Test Plan

> Drawing-backed Length Assembly Takeoff (HON-38493)
> Spec file: `src/tests/est-mep/graphical-assembly-length-takeoff.spec.ts`
> Seed dependency: `src/tests/est-mep/drawing-seed.spec.ts`
> Type: UI end-to-end scenario
>
> Extends the count-based graphical assembly takeoff
> (`est-mep-graphical-assembly-takeoff.md`) to the **length tool** workflow:
> the user picks a length-only Trimble Assembly via the Assemblies tab, clicks
> **Takeoff**, places a length annotation (two vertex clicks) on the canvas,
> right-clicks and commits, then verifies the result in the Audit Trail grid.

---

## Application Overview

The graphical length assembly takeoff workflow layers the canvas annotation
engine (Fabric.js) on top of the existing Assemblies-tab + Audit Trail surface,
using the **length polyline tool** instead of the count tool:

| Component                | Selector / Location                                    |
| ------------------------ | ------------------------------------------------------ |
| Assemblies tab content   | `#assembliesTakeoffContainer`                          |
| Provider dropdown        | `ng-select#content-sources`                            |
| Search input             | `#contentSearchInput`                                  |
| Search button            | `#btnSearch`                                           |
| Results panel            | `#results-panel-view` (DevExtreme grid)                |
| Takeoff button           | `#buttonAddItem`                                       |
| Canvas container         | `#canvasContainer` (Fabric.js upper canvas)            |
| Length tool button       | `button[data-product-id="lengthTakeoffToolbarButton"]` |
| Canvas toolbar           | `.canvas-toolbar-controls`                             |
| Context-menu commit item | `#commitRunMenuItem`                                   |
| Audit Trail grid         | `#auditTrailGrid`                                      |
| Assembly detail grid     | scoped inside `#auditTrailGrid .dx-master-detail-cell` |

### Pre-conditions

- The **shared drawing-bearing estimate** must be provisioned (run
  `drawing-seed.spec.ts` once per environment and paste the ids into the active
  environment JSON under `SharedDrawingTakeoffEstimateId` /
  `SharedDrawingTakeoffProjectId`).
- The fixture `sharedDrawingTakeoffEstimate` validates this at worker setup —
  fails loudly with a remediation pointer if either id is missing or the
  estimate/drawing is unreachable.
- The drawing must have a **calibrated (non-NoScale) scale** applied so the
  canvas toolbar exits its `toolbar-disabled` state and length annotations can
  be placed.
- `testData.trimbleAssemblyNameDuct` must be set in the active
  environment JSON to a **length-only** Trimble Assembly name that exists in
  the Topaz catalog for the tenant's region/industry.

### Assembly under test

```
SEARCH_TERM = testData.trimbleAssemblyNameDuct
```

A **length-only** (`Ln`) Trimble Assembly in the NA Electrical catalog. One
length segment annotation is placed on the canvas (`assemblyCount=1`,
`assemblyLength>0`).

### How the length tool draws (canvas gesture)

The length tool is a **click-to-add-vertex polyline**, NOT a drag tool:

1. **Click 1** — places the START vertex of the run.
2. **Click 2** — places the END vertex, completing one segment.
3. **Right-click** — ends the run and opens the context menu (commit).

This is confirmed by the legacy C# Selenium automation:
`CanvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick` issues a discrete
`.Click()` per vertex rather than a `ClickAndHold`/`Release` drag sequence.

The Playwright implementation in `GraphicalTakeoffCanvasPage.placeLengthAnnotation()`
mirrors this exactly: two `page.mouse.click()` calls separated by ~160 px
horizontally across the canvas centre.

---

## Backend Flow

```
User: Assemblies tab → search → selectFirstResult → clickTakeoff
      → placeLengthAnnotation() (two canvas left-clicks)
      → commitViaContextMenu() (right-click → commit)

POST /takeofforchestrators/takeofforchestrator/assembly-line-item
  → 202 Accepted (async saga)
  → NgRx effect processes annotation group + creates line item
  → Audit Trail row materialises (assemblyLength > 0, drawingId set)
```

### Key API differences vs. count-based graphical takeoff

| Attribute         | Count-based spec                  | Length-based spec (this)                               |
| ----------------- | --------------------------------- | ------------------------------------------------------ |
| `assemblyCount`   | 2                                 | 0 (empty cell — length-only assembly renders no count) |
| `assemblyLength`  | 0 (count-only assembly)           | > 0 (non-zero measurement)                             |
| Canvas gesture    | N left-clicks                     | 2 left-clicks (2 vertices)                             |
| Tool product id   | `manualCountTakeoffToolbarButton` | `lengthTakeoffToolbarButton`                           |
| Fingerprint check | `requiresDrawing: true`           | `requiresDrawing: true`, `requiresLength: true`        |

---

## Test Plan

### TC-01 — Take off a length-based assembly and verify audit trail

| Step | Action                                                                                        | Expected outcome                                                                  |
| ---- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1    | Navigate to all-estimates, open the seeded drawing estimate                                   | URL matches `/graphical-takeoff\|drawings/`                                       |
| 2    | `estimatePage.waitForReady()`                                                                 | NgRx store settled, sidebar tabs visible                                          |
| 3    | Capture baseline audit trail row count                                                        | `rowCountBefore` recorded                                                         |
| 4    | Open Assemblies tab → ensure Trimble Assemblies provider                                      | Provider shows "Trimble Assemblies"                                               |
| 5    | Search `SEARCH_TERM`, select first result                                                     | Assembly detail card visible                                                      |
| 6    | Click Takeoff                                                                                 | Canvas enters length-draw mode (`lengthTakeoffToolbarButton.selected`)            |
| 7    | `canvas.waitForLengthTool()`                                                                  | `lengthTakeoffToolbarButton` has `.selected` class                                |
| 8    | `canvas.placeLengthAnnotation()` — two left-clicks                                            | One length segment placed on canvas                                               |
| 9    | `canvas.commitViaContextMenu()` — right-click → commit                                        | Orchestrator POST triggered; audit trail polled for row materialisation (Step 10) |
| 10   | Poll `auditTrail.rowByDescription(SEARCH_TERM)`                                               | Row count > 0 within 120 s                                                        |
| 11   | `auditTrail.findParentRowIndex({ …, count: 0, requiresDrawing: true, requiresLength: true })` | `parentRowIndex >= 0`                                                             |
| 12   | Row-count delta check                                                                         | `itemDescriptionCells.count() >= rowCountBefore + 1`                              |
| 13   | Expand assembly detail row                                                                    | `assemblyDetailGrid` visible, `assemblyDetailRows` non-empty                      |
| 14   | Resolve `createdLineItemId` via audit trail API                                               | `assemblyLength > 0`, `drawingId !== ''`                                          |
| 15   | `estimatesApi.getAssemblyContents(estimateId, createdLineItemId)`                             | Returns non-empty array                                                           |
| 16   | `verifyAssemblyDetailChildren(auditTrail, expansionChildren)`                                 | All child rows match API data                                                     |
| 17   | `afterEach`: `estimatesApi.deleteLineItems(…)`                                                | Created line item and annotation group deleted                                    |

### Cleanup

`afterEach` calls `estimatesApi.deleteLineItems(sharedEstimateId, [createdLineItemId], [createdAnnotationGroupId])`
to keep the shared estimate clean for the next run. Both IDs are resolved from
the audit trail API when the orchestrator POST body carries no inline IDs.

---

## Page Object Methods Used

| Method                                               | File                               |
| ---------------------------------------------------- | ---------------------------------- |
| `GraphicalTakeoffCanvasPage.waitForReady()`          | `graphical-takeoff-canvas.page.ts` |
| `GraphicalTakeoffCanvasPage.waitForLengthTool()`     | `graphical-takeoff-canvas.page.ts` |
| `GraphicalTakeoffCanvasPage.placeLengthAnnotation()` | `graphical-takeoff-canvas.page.ts` |
| `GraphicalTakeoffCanvasPage.commitViaContextMenu()`  | `graphical-takeoff-canvas.page.ts` |
| `AuditTrailGridPage.findParentRowIndex(fingerprint)` | `audit-trail-grid.page.ts`         |
| `AuditTrailGridPage.rowByDescription(text)`          | `audit-trail-grid.page.ts`         |
| `AuditTrailGridPage.assemblyDetailGrid`              | `audit-trail-grid.page.ts`         |
| `AuditTrailGridPage.assemblyDetailRows`              | `audit-trail-grid.page.ts`         |
| `verifyAssemblyDetailChildren(…)`                    | `utils/audit-trail-assertions.ts`  |

---

## Configuration Keys Required

| Environment JSON key               | Type     | Example value             |
| ---------------------------------- | -------- | ------------------------- |
| `SharedDrawingTakeoffEstimateId`   | `string` | `"<uuid>"`                |
| `SharedDrawingTakeoffProjectId`    | `string` | `"<uuid>"`                |
| `testData.trimbleAssemblyNameDuct` | `string` | `"12 x 3\" EB Duct Bank"` |
