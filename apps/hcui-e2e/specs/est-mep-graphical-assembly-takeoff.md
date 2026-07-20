# EstMep — Graphical Assembly Takeoff (UI) Test Plan

> JIRA: **HON-38494** — Drawing-backed Assembly Takeoff
> Branch: `feature/HON-38494.a`
> Spec file: `src/tests/est-mep/graphical-assembly-takeoff.spec.ts`
> Seed dependency: `src/tests/est-mep/Drawing.seed.spec.ts` (HON-38503)
> Type: UI end-to-end scenario
>
> Extends the grid-based assembly takeoff (HON-38340 /
> `est-mep-estimate-assembly-takeoff.md`) to the **graphical takeoff surface**:
> the user picks an assembly via the Assemblies tab, clicks **Takeoff**, places
> count annotations on the canvas, right-clicks and commits, then verifies the
> result in the Audit Trail grid.

---

## Application Overview

The graphical assembly takeoff workflow layers the canvas annotation engine
(Fabric.js) on top of the existing Assemblies-tab + Audit Trail surface:

| Component                | Selector / Location                                    |
| ------------------------ | ------------------------------------------------------ |
| Assemblies tab content   | `#assembliesTakeoffContainer`                          |
| Provider dropdown        | `ng-select#content-sources`                            |
| Search input             | `#contentSearchInput`                                  |
| Search button            | `#btnSearch`                                           |
| Results panel            | `#results-panel-view` (DevExtreme grid)                |
| Takeoff button           | `#buttonAddItem`                                       |
| Canvas container         | `#canvasContainer` (Fabric.js upper canvas)            |
| Canvas toolbar           | `.canvas-toolbar-controls`                             |
| Context-menu commit item | `#commitRunMenuItem`                                   |
| Audit Trail grid         | `#auditTrailGrid`                                      |
| Assembly detail grid     | scoped inside `#auditTrailGrid .dx-master-detail-cell` |

### Pre-conditions

- The **shared drawing-bearing estimate** must be provisioned (run
  `Drawing.seed.spec.ts` once per environment and paste the ids into the active
  environment JSON under `SharedDrawingTakeoffEstimateId` /
  `SharedDrawingTakeoffProjectId`).
- The fixture `sharedDrawingTakeoffEstimate` validates this at worker setup —
  fails loudly with a remediation pointer if either id is missing or the
  estimate/drawing is unreachable.
- The drawing must have a **calibrated (non-NoScale) scale** applied so the
  canvas toolbar exits its `toolbar-disabled` state and count annotations can be
  placed.

### Assembly under test

```
SEARCH_TERM = '1 1/2" PVC in Slab - 3 #1 THHN Copper'
```

A count+length (`LnC`) Trimble Assembly in the NA Electrical catalog. Two count
annotations are placed on the canvas (`assemblyCount=2`).

---

## Backend Flow

```
Assemblies tab — Takeoff click
  → canvas enters "Draw new" annotation mode
  → user left-clicks twice  (2 count annotations)
  → user right-clicks → context menu → Commit

Commit click:
  → POST /takeofforchestrators/takeofforchestrator/assembly-line-item
      (202 Accepted, async saga — body is {})
  → saga persists:
      • parent assembly line item (audit trail row)
      • per-component child line items
      • annotation group (linked to parent via annotationGroupId)

Verification:
  → GET /estimatelineitem/v1/{estimateId}/view/audit-trail  (paginated, take=100)
      → locate newest row matching description + assemblyCount=2 + drawingId≠""
      → extract id (createdLineItemId) and annotationGroupId
  → GET /estimatelineitem/v1/{estimateId}/assemblies/{createdLineItemId}
      → returns { header, components[] }
      → components[] compared positionally against the detail grid rows

Cleanup (afterEach + global teardown):
  → POST /takeofforchestrators/takeofforchestrator/delete
      (estimateLineItemIdList + annotationGroupIdList — atomic saga)
```

### Key API differences from grid-based takeoff (HON-38340)

|                  | Grid-based (HON-38340)                                                   | Graphical (HON-38494)                                                                    |
| ---------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Takeoff POST     | `POST /estimatelineitem/v2/assemblylineitem` — 200, returns line item id | `POST /takeofforchestrators/takeofforchestrator/assembly-line-item` — **202**, body `{}` |
| ID resolution    | Directly from POST response                                              | Via `GET /audit-trail` (newest-first, scan by description + assemblyCount + drawingId)   |
| Annotation group | Not applicable                                                           | Present — must be included in delete payload                                             |
| Canvas steps     | None                                                                     | Click ×2 to place count circles, right-click → Commit                                    |

---

## Test Plan

### Test: `take off a count-based assembly on the seeded drawing estimate and verify audit trail`

**Suite:** `HON-38494 — Drawing-backed Assembly Takeoff`  
**Timeout:** 600 000 ms (10 min)

#### Steps

| #   | Step                                                                                                                                            | Expected Outcome                                              |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Navigate to the All Estimates page; wait for estimate row; double-click to open                                                                 | URL matches `/graphical-takeoff\|drawings` within 60 s        |
| 2   | Open Assemblies tab                                                                                                                             | Assemblies tab content visible                                |
| 3   | Ensure "Trimble Assemblies" provider is selected                                                                                                | Provider dropdown shows Trimble Assemblies                    |
| 4   | Search for `'1 1/2" PVC in Slab - 3 #1 THHN Copper'`                                                                                            | At least one result row appears                               |
| 5   | Select first result row                                                                                                                         | Row is highlighted                                            |
| 6   | Click Takeoff                                                                                                                                   | Assembly takeoff panel opens; canvas enters "Draw new" mode   |
| 6a  | Open Audit Trail — capture baseline row count                                                                                                   | `rowCountBefore` stored                                       |
| 6b  | Confirm still on graphical-takeoff/drawings URL                                                                                                 | URL matches                                                   |
| 7   | Wait for canvas toolbar to exit `toolbar-disabled` state (drawing loaded)                                                                       | `.canvas-toolbar-controls:not(.toolbar-disabled)` visible     |
| 8   | Left-click canvas at `(bbox.x+100, bbox.y+100)`                                                                                                 | Count annotation circle 1 placed                              |
| 9   | Left-click canvas at `(bbox.x+150, bbox.y+150)`                                                                                                 | Count annotation circle 2 placed                              |
| 10  | Right-click canvas at `(bbox.x+150, bbox.y+150)`                                                                                                | Context menu opens                                            |
| 11  | Wait for `#commitRunMenuItem` to be visible                                                                                                     | Commit menu item present                                      |
| 12  | Register `waitForResponse` for the orchestrator POST (before clicking Commit)                                                                   | Listener registered                                           |
| 13  | Mouse-click `#commitRunMenuItem` (native pointer events)                                                                                        | Menu item fires                                               |
| 14  | Await orchestrator `POST /assembly-line-item` → 202                                                                                             | Response received with status 202                             |
| 15  | Open Audit Trail                                                                                                                                | Audit trail grid visible                                      |
| 16  | Poll until a new row for `SEARCH_TERM` appears (`rowCount ≥ rowCountBefore + 1`)                                                                | New event row confirmed within 60 s                           |
| 17  | `findParentRowIndex()` — scan DOM rows newest-to-oldest for: `catalog="Trimble Assemblies"`, `count=2`, `drawingId≠"No drawing"`                | Index ≥ 0                                                     |
| 18  | If `createdLineItemId` not in orchestrator body: call `getAuditTrailItems(estimateId)`, scan newest-first by `assemblyCount=2` + `drawingId≠""` | `createdLineItemId` resolved                                  |
| 19  | Click expand cell on parent row                                                                                                                 | Assembly detail grid visible; at least one child row rendered |
| 20  | Call `getAssemblyContents(estimateId, createdLineItemId)` → `{ header, components[] }`                                                          | Response is array with > 0 items                              |
| 21  | Assert `components.length === detailSnapshot.length` (cardinality)                                                                              | No mismatch                                                   |
| 22  | For each child: positional description match (API index i = grid row i)                                                                         | All descriptions match                                        |
| 23  | For each child: `verifyRowAgainstApi` — dynamic field comparison (discovered via `data-test-field`, skip `catalog`, `priceOrigin`, `drawingId`) | Diff array is empty for every child                           |
| 24  | Delete line item via `estimatesApi.deleteLineItems(estimateId, [createdLineItemId], [createdAnnotationGroupId])`                                | 202 returned; `createdLineItemId` cleared                     |

#### Cleanup (afterEach)

- If `createdLineItemId` is still set (test failed before Step 24), calls
  `deleteLineItems` with both the line item id and annotation group id.
- `afterEach` clears both ids unconditionally to prevent double-delete.

---

## Field Verification Strategy

The dynamic verifier (`verifyRowAgainstApi`) is a verbatim copy of the
module-scoped helper from `trimble-assemblies-drilldown-takeoff.spec.ts`
(HON-38420). It:

1. Calls `getAllVisibleFieldsForGrid('detail')` to discover every
   `data-test-field` the grid currently renders.
2. Removes caller-supplied `skipFields` (`catalog`, `priceOrigin`, `drawingId`
   for detail rows).
3. For each remaining field, looks up the value on the flattened API record
   (top-level key or dot-path for nested objects).
4. Applies type-aware comparison:
   - `null` API value → cell must look like null/zero (empty, "0", etc.)
   - `string` → both sides normalised via `AuditTrailGridPage.normalizeCellText`
   - `number` → numeric comparison with ±0.005 tolerance
5. `length` / `count` grid columns are **derived** from `measureType + quantity`
   by the column definition — not direct API fields. Handled via
   `lengthCountDerivations` map passed as `derivedFields`.

Fields skipped by the auto-skip logic (no comparable API value):
`componentProperties.installationType`, `componentProperties.material`,
`componentProperties.color`, `componentProperties.finish`

---

## Fixtures Used

| Fixture                        | Scope  | Purpose                                                                             |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------- |
| `sharedDrawingTakeoffEstimate` | worker | Reads persistent shared estimate from env config; validates drawing + scale present |
| `estimatesApi`                 | test   | `getAuditTrailItems`, `getAssemblyContents`, `deleteLineItems`                      |
| `page`                         | worker | Shared live page with NgRx state preserved (see `loggedInPage` rationale)           |

---

## Known Constraints

- **Orchestrator returns `{}`** — the `POST /assembly-line-item` saga is fully
  async. `createdLineItemId` is always resolved via the audit trail API, never
  from the POST body.
- **DevExtreme grid DataSource cache** — `waitForResponse` for `get-assembly-contents`
  is unreliable: if the parent row's detail DataSource was loaded in a prior
  run's in-memory session, re-expanding fires no network request. The spec
  therefore calls `getAssemblyContents` directly via API instead of
  intercepting the network.
- **Shared estimate accumulates orphaned rows** — prior interrupted runs leave
  audit trail rows. `findParentRowIndex` scans newest-to-oldest to always
  target THIS run's row. The delta-count assertion (`rowCount ≥ before + 1`)
  proves a new row was added regardless of prior history.
- **Audit trail API shape** — `catalog` is `"Assemblies"` in the API (the grid
  column template maps this to "Trimble Assemblies" in the UI). Count is in
  `assemblyCount`, not `count`. Array is returned newest-first.
