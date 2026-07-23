# EstMep - Graphical Assemblies Drilldown Takeoff (UI) Test Plan

Jira: HON-38514

Spec file: src/tests/est-mep/graphical-assemblies-drilldown-takeoff.spec.ts

Seed dependency: src/tests/est-mep/drawing-seed.spec.ts

Type: UI end-to-end scenario

This scenario combines:

- The drilldown-first assembly discovery pattern from trimble-assemblies-drilldown-takeoff.
- The graphical canvas commit path from graphical-assembly-takeoff.

Unlike the manual assembly panel commit, this flow commits from the drawing canvas context menu and verifies the resulting parent plus child rows in Audit Trail.

## Application Overview

The test starts from a drawing-bearing estimate, discovers an assembly by walking the category drilldown tree (first child to first leaf), places count annotations on canvas, commits via context menu, then validates Audit Trail.

Primary surfaces used:

- Assemblies tab: #assembliesTakeoff and #assembliesTakeoffContainer
- Provider dropdown: ng-select#content-sources (Trimble Assemblies)
- Drilldown tree: #categoryTreeList (DevExtreme TreeList)
- Results grid: #resultsGrid inside #results-panel-view
- Graphical canvas: #canvasContainer
- Canvas context menu commit item: #commitRunMenuItem
- Audit Trail grid: #auditTrailGrid
- Audit Trail assembly detail grid: #takeoff-audit-trail-assembly-detail-grid-container

## Backend Flow

Graphical commit path:

- User places count annotations on canvas.
- User right-clicks and clicks Commit.
- App sends POST .../takeofforchestrators/takeofforchestrator/assembly-line-item.
- Response is async orchestration style (202 Accepted, empty body).

ID resolution and verification path:

- Parent line item id is resolved via estimatesApi.getAuditTrailItems(estimateId).
- Parent row is identified by a fingerprint: description + catalog + count + drawing linkage.
- Child rows are fetched via estimatesApi.getAssemblyContents(estimateId, parentLineItemId).
- Child rows are verified against the expanded detail grid with dynamic field matching.

Cleanup path:

- estimatesApi.deleteLineItems(estimateId, [parentLineItemId], [annotationGroupId]).
- afterEach is a safety net if happy-path explicit delete did not execute.

## Test Scenario

### 1. Walk drilldown to first leaf, commit discovered assembly via canvas, verify parent and child rows

Spec: src/tests/est-mep/graphical-assemblies-drilldown-takeoff.spec.ts

Fixture: sharedDrawingTakeoffEstimate (worker-scoped)

Timeout: 300000 ms

Steps:

1. Navigate to All Estimates and open the shared drawing estimate.
2. Assert URL routes to graphical-takeoff/drawings.
3. Wait for Estimate page readiness.
4. Open Audit Trail and capture baseline row count.
5. Open Assemblies tab.
6. Ensure provider is Trimble Assemblies.
7. Drill down to first leaf using AssembliesTabPage.drillToFirstLeaf().
8. Read first result row description from [data-test-row="0"][data-test-field="name"].
9. Select first result and click Takeoff.
10. Confirm graphical URL remains active.
11. Wait for canvas readiness.
12. Place seedCount count annotations on canvas (seedCount = 2).
13. Commit via canvas context menu.
14. Open Audit Trail.
15. Poll until row count is at least baseline + 1.
16. Scan rows newest-first in DOM order for parent row fingerprint:

- itemDescription equals discovered assembly description
- catalog equals Trimble Assemblies
- count equals seedCount
- drawingId is not empty and not "No drawing"

17. Resolve created parent line item id from getAuditTrailItems(estimateId) using newest-first matching.
18. Verify a drawingId cell displays shared drawing name.
19. Expand the parent row to show assembly detail grid.
20. Fetch assembly children through getAssemblyContents(estimateId, parentLineItemId).
21. Assert child cardinality equals rendered detail row cardinality.
22. For each child (positional pairing), verify:

- itemDescription positional match
- dynamic field parity via verifyRowAgainstApi with derived length/count fields

23. Explicitly delete parent line item and annotation group.
24. Clear local cleanup ids so afterEach does not double-delete.

## Verification Strategy

Parent row verification:

- Uses DOM scan with a multi-field fingerprint.
- Uses baseline row-count delta to prove a new post-commit row was added.

Child row verification:

- Uses detail-grid expansion plus API expansion payload.
- Uses positional pairing to avoid false positives with duplicate descriptions.
- Uses verifyRowAgainstApi dynamic matcher for type-aware comparisons.

Derived child numeric fields:

- length is derived when measureType is length and quantity is numeric.
- count is derived when measureType is count and quantity is numeric.

Skipped child fields in dynamic verifier:

- catalog
- priceOrigin
- drawingId

These are skipped because they are template/lookup/checkbox-rendered and not reliable plain text comparisons.

## Cleanup and Safety Nets

Happy path:

- The test explicitly calls deleteLineItems once verification completes.

Safety net:

- afterEach retries cleanup only when ids remain set.
- afterEach logs cleanup failures but does not mask the main assertion failure.

## Known Constraints

- Orchestrator commit endpoint returns async/empty payload, so id extraction must come from audit trail APIs.
- Shared drawing estimates can contain historical rows from prior runs; newest-first matching and row-count delta are required.
- Detail grid data can be affected by DevExtreme lifecycle and rendering timing; expansion and visibility gates are required before comparison.
