# EstMep - Graphical Trimble Recommendations Drilldown Takeoff (UI) Test Plan

Jira: HON-38341

## Application overview

This scenario validates the graphical (drawing-bearing) counterpart of
Trimble Recommendations drilldown takeoff.

The test starts from the platform-seeded Favorites root
`Trimble Recommendations - Electrical`, drills to the first leaf,
selects the first result item, and commits through canvas annotations.

Compared with the non-graphical variant (`HON-38431`), the core difference is
commit mode:

- HON-38431: panel quantity commit (manual numeric entry)
- HON-38341: canvas annotation commit + context-menu commit

No run-scoped Favorites list creation is needed in this spec.
The Recommendations roots are seeded by platform content.

### Coverage intent

| Spec                                                          | Entry tab | Runtime source                    | Commit mode       | Drawing assertion |
| ------------------------------------------------------------- | --------- | --------------------------------- | ----------------- | ----------------- |
| `trimble-recommendations-drilldown-takeoff.spec.ts`           | Favorites | TrimbleAssemblies or TradeService | Panel form commit | No                |
| `graphical-favorites-assembly-takeoff-length-count.spec.ts`   | Favorites | TrimbleAssemblies                 | Canvas commit     | Yes               |
| `graphical-trimble-recommendations-drilldown-takeoff.spec.ts` | Favorites | TrimbleAssemblies or TradeService | Canvas commit     | Yes               |

## UI surface inventory

| Component             | Selector                                | Purpose                  |
| --------------------- | --------------------------------------- | ------------------------ |
| Favorites tab trigger | `#favoritesTakeoff`                     | Open Favorites tab       |
| Favorites container   | `#favoritesTakeoffContainer`            | Root-ready gate          |
| Filter tree host      | `#categoryFilters -> #categoryTreeList` | Drilldown traversal      |
| Results grid          | `#resultsGrid`                          | First result selection   |
| Takeoff button        | `#buttonAddItem`                        | Enter takeoff mode       |
| Graphical route       | `/graphical-takeoff` or `/drawings`     | Route invariant          |
| Canvas surface        | `#canvasContainer`                      | Annotation placement     |
| Canvas toolbar        | `.canvas-toolbar-controls`              | Canvas ready/active gate |
| Commit menu item      | `#commitRunMenuItem`                    | Graphical commit action  |
| Audit Trail grid      | `#auditTrailGrid`                       | Post-commit verification |

### Drilldown contract

Traversal is intentionally content-agnostic:

1. Anchor at seeded root: `Trimble Recommendations - Electrical`.
2. Expand first child recursively until a leaf is reached.
3. Click leaf to trigger results loading.
4. Capture leaf text as runtime `leafDescription` for audit verification.

This prevents brittle hardcoded category-path expectations when curated
Recommendations taxonomy changes.

## Backend flow

### Setup and navigation path

`sharedDrawingTakeoffEstimate` provides `estimateId`, `estimateName`, and
`drawingName` for a drawing-bearing estimate.

Navigation path:

1. `/all-estimates`
2. Open seeded estimate row
3. Assert graphical URL: `/graphical-takeoff|drawings`

### Source branch and commit path

The first grid row source is read at runtime:

| Resolved source     | Takeoff click path            |
| ------------------- | ----------------------------- |
| `TrimbleAssemblies` | `clickTakeoff()`              |
| `TradeService`      | `clickTakeoffAsLibraryItem()` |

Canvas commit is common to both branches:

1. `waitForReady()`
2. `waitForCountTool()` only for TradeService branch
3. `placeCountAnnotations(COUNT_PLACED)`
4. `commitViaContextMenu()`

### Endpoint behavior

Graphical takeoff commit is orchestrator-driven and async (`202`).
The spec does not depend on inline response payload ids.
IDs are resolved from the audit-trail API after UI confirmation.

| Phase            | Endpoint shape                                                | Usage in this spec                             |
| ---------------- | ------------------------------------------------------------- | ---------------------------------------------- |
| Graphical commit | `POST /takeofforchestrators/takeofforchestrator/...`          | Commit trigger only; no id extraction from 202 |
| Audit lookup     | `GET .../audit-trail` via `estimatesApi.getAuditTrailItems`   | Resolve `id` and optional `annotationGroupId`  |
| Cleanup          | `POST .../lineitem/delete` via `estimatesApi.deleteLineItems` | Delete parent line item + annotation group     |

### Two-Stage verification gate

The audit-trail assertion uses a staged model:

Stage 1 (row delta):

$$
	ext{rowCountAfter} \ge \text{rowCountBefore} + 1
$$

Stage 2 (fingerprint match, newest-to-oldest scan):

- `catalog == source-derived label` (`"Trimble Assemblies"` for TrimbleAssemblies path,
  `"Trade Service"` for TradeService path)
- `count == COUNT_PLACED`
- `drawingId` is not empty and not `No drawing`

> `itemDescription` is **not** a filter criterion. The leaf label returned by
> `drillToFirstLeafFromRoot` is a category name (e.g. `"Distribution"`) that
> routinely differs from the audit-trail row's concrete item description
> (e.g. `"30A 480V Disconnect"`). `catalog + count + drawingId` provides
> sufficient run-scoped disambiguation.

Then apply source-specific length assertion:

- `TrimbleAssemblies`: `length >= 0` (Count-only assemblies render `length=0`;
  LnC assemblies render `length > 0`; both are valid)
- `TradeService`: `length == 0` (count-only semantics; length cell renders empty)

## Test scenario

### 1. Drill into Trimble Recommendations - Electrical, take off first leaf item via canvas, verify audit trail

**Spec:** `src/tests/est-mep/graphical-trimble-recommendations-drilldown-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts`

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate`

**Pre-conditions**

- Authenticated UI session is available.
- Shared drawing estimate exists and has calibrated scale.
- Seeded root `Trimble Recommendations - Electrical` is visible.
- Estimate opens on graphical route (`/graphical-takeoff|drawings`).

**Constants used**

| Constant         | Value                                  | Role                                         |
| ---------------- | -------------------------------------- | -------------------------------------------- |
| `seededRootName` | `Trimble Recommendations - Electrical` | Drilldown anchor                             |
| `COUNT_PLACED`   | `3`                                    | Number of count annotations placed on canvas |

**Steps**

1. Capture cleanup context (`estimateIdForCleanup`) from
   `sharedDrawingTakeoffEstimate` before UI actions.
2. Navigate to All Estimates and open the shared drawing estimate.
3. Assert URL matches `/graphical-takeoff|drawings`.
4. Open Audit Trail and capture `rowCountBefore` baseline.
5. Open Favorites tab and wait for container + tree readiness.
6. Drill from `seededRootName` to first leaf via
   `drillToFirstLeafFromRoot(...)`; capture `leafDescription`.
7. Resolve first result source via `getFirstResultRowSource()`.
8. Select first result, click Takeoff with source-appropriate method.
9. Re-assert URL remains graphical (`/graphical-takeoff|drawings`).
10. Wait for canvas readiness; TradeService path also waits for count tool.
11. Place `COUNT_PLACED` annotations using canvas helper.
12. Commit via canvas context menu (`#commitRunMenuItem`).
13. Open Audit Trail and execute Two-Stage verification gates.
14. Assert matched row `drawingId` equals shared drawing name.
15. Assert branch length rule (`> 0` for TrimbleAssemblies,
    `~ 0` for TradeService).
16. Resolve created ids from audit-trail API and delete created entities.

**Expected outcomes**

- A leaf under seeded Recommendations root is discovered and selected.
- Canvas commit creates a new audit-trail row linked to drawing context.
- Row fingerprint matches source catalog, expected count, and drawing link.
- Source-specific length semantics hold.
- Created line item and annotation group are deleted successfully.

## Non-goals

- Validating financial/extended-cost columns (`netPrice`, labor/discount totals).
- Asserting a fixed category path or fixed leaf text in Recommendations tree.
- Re-validating non-graphical panel-commit behavior covered by HON-38431.
