# EstMep — Assembly Edit + Re-Takeoff on Drawing-Bearing Estimate

## Application overview

This test plan is the **drawing-bearing variant** of
[`est-mep-estimate-assembly-edit-and-re-takeoff.md`](./est-mep-estimate-assembly-edit-and-re-takeoff.md)
(HON-38421). The logical flow is identical — seed a count assembly,
edit its description, re-take it off from the **Estimate Assemblies**
tab, verify the audit trail — with the following structural differences:

1. **Fixture**: `sharedDrawingTakeoffEstimate` replaces
   `sharedTakeoffEstimate`. The estimate was provisioned by
   `drawing-seed.spec.ts` (HON-38503) with a converted, calibrated
   drawing attached. Opening the estimate routes the user to the
   `/graphical-takeoff` surface rather than the standard
   `/estimate-takeoff` URL.

2. **Cleanup model**: all created line items are deleted explicitly as
   **Step 9** of the test body via `estimatesApi.deleteLineItems()`. A
   matching `afterEach` safety net still runs; it is a no-op when Step 9
   completes normally (the cleanup `Set` is cleared by Step 9), and
   fires only when the test fails partway through.

UI surfaces used (all verified in the `/graphical-takeoff` URL context):

- **Assemblies tab** (`#assembliesTakeoffContainer`) — content-search
  surface for seeding the assembly.
  - `AssembliesTabPage.ensureTrimbleAssembliesProvider()` — selects the
    Trimble Assemblies catalog provider.
  - `AssembliesTabPage.search(term)` — fires the search.
  - `AssembliesTabPage.selectResultByDescription(description)` — picks
    the exact catalog row (deterministic vs `selectFirstResult`).
  - `AssembliesTabPage.clickTakeoff()` → returns
    `AssemblyTakeoffPanelPage`.

- **Assembly Takeoff Panel** (`<mep-assembly-takeoff-panel
id="assemblyTakeoffPanel">`) — shared POM for the seed takeoff (Step
  3), the Edit modal (Step 5), and the re-takeoff (Step 7).

- **Audit Trail grid** (`#auditTrailGrid`) — per-row verification via
  `getCellValuesForRow` + stable-subset poll.
  - `AuditTrailGridPage.selectRowByDescription(description)` — enables
    the Edit toolbar button.
  - `AuditTrailGridPage.clickEditAssembly()` — opens the Edit Takeoff
    Assembly modal and returns an `AssemblyTakeoffPanelPage`.

- **Estimate Assemblies tab** (`#estimateAssembliesTakeoffContainer`) —
  per-estimate grid listing every assembly already in the estimate.
  - `EstimateAssembliesTabPage.selectRowByDescription(description)`.
  - `EstimateAssembliesTabPage.clickTakeoff()` → returns
    `AssemblyTakeoffPanelPage`.

### Backend flow

Three request cycles are exercised:

| Step                | Action                        | Endpoint                                                                        |
| ------------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| 3 — Seed            | Canvas annotation commit      | `POST /takeofforchestrators/takeofforchestrator/assembly-line-item` (202 async) |
| 5 — Edit            | Update existing assembly      | `POST /estimatelineitem/v2/assemblylineitem/update`                             |
| 7 — Re-takeoff      | Canvas annotation commit      | `POST /takeofforchestrators/takeofforchestrator/assembly-line-item` (202 async) |
| 9 — Delete (Step 9) | Bulk-delete all created items | `POST /takeofforchestrators/takeofforchestrator/delete`                         |

The orchestrator endpoints (Steps 3 and 7) are **async 202 accepted** — the response body may be empty or carry partial IDs. Line item IDs are extracted from the response when available and resolved via `estimatesApi.getAuditTrailItems()` API fallback once the audit-trail row appears.

### Why `sharedDrawingTakeoffEstimate`

Using the drawing-bearing estimate proves the assembly edit + re-takeoff
path works correctly on the `/graphical-takeoff` surface — the route
resolver, Angular bootstrap chain, and takeoff state slice all behave
differently on this surface vs the standard `/estimate-takeoff` URL
(different lazy-loaded feature modules, different resolver effects, and
the Fabric.js canvas stack lives in the same host frame). Running the
same scenario on both surfaces ensures no regression is masked by the
surface split.

### Canvas annotation commit for seed and re-takeoff (drawing-bearing variant)

Both the seed (Step 3) and re-takeoff (Step 7) use **canvas annotation**
commit — the user places count-circle annotations on the drawing and
right-clicks to Commit — rather than filling a panel field:

- **Graphical workflow coverage**: On a drawing-bearing estimate, the
  natural user workflow is to annotate the drawing directly. This spec
  exercises that path end-to-end with the async orchestrator endpoint
  (202), validating that canvas interactions + orchestrator commit work
  correctly on the `/graphical-takeoff` surface.
- **Async orchestrator**: Canvas annotation triggers
  `POST /takeofforchestrators/takeofforchestrator/assembly-line-item`
  (async 202) rather than the synchronous
  `/estimatelineitem/v2/assemblylineitem` endpoint. The 202 response may
  carry partial or no IDs — the test includes fallback resolution via
  `estimatesApi.getAuditTrailItems()` once the audit-trail row appears.
- **Annotation timing**: The re-takeoff uses `waitForCountTool()` to gate
  canvas interactions — the panel is pre-populated from local state (no
  content-details network round-trip), so the canvas draw-tool activation
  is asynchronous relative to panel visibility and must be explicitly
  waited for. This gate is not needed for the seed (the Assemblies tab
  panel path blocks on content details, giving the canvas tool time to
  activate).
- **Annotation coordinate tracking**: Each call to
  `placeCountAnnotations()` uses a distinct y-row (60 px vertical offset
  per call) so that re-takeoff annotations never land on seed annotation
  circles. This prevents Fabric.js from interpreting subsequent clicks as
  selection/deselection of existing circles rather than new annotations.

### Why we MUST mutate the description in the Edit step

Same rationale as HON-38421: the Estimate Assemblies tab's data source
filters on `catalog === Catalog.EstimateAssembly`. The
`updateAssemblyTakeoff` orchestrator only flips the assembly's `catalog`
from its library value (`TrimbleAssemblies`) to `EstimateAssembly` when
the user makes a **"material" edit** such as a description change.
Editing only the count keeps the assembly on its original library
catalog, so the row would never appear in the Estimate Assemblies tab
and the re-takeoff path could not be exercised.

## Test scenarios

### 1. Edit a count assembly on a drawing-bearing estimate and re-take it off from Estimate Assemblies tab

**Spec:** `src/tests/est-mep/graphical-assembly-edit-and-retakeoff.spec.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts` (HON-38503)

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` — reads
`envConfig.sharedDrawingTakeoffEstimateId` /
`sharedDrawingTakeoffProjectId` (pasted from `drawing-seed.spec.ts`
console output). The fixture confirms the estimate is reachable and has
at least one converted drawing with a calibrated scale before the test
starts.

**Pre-conditions**

- All pre-conditions from `est-mep-estimate-assembly-edit-and-re-takeoff.md`
  apply (live Cognito UI login, non-prod guard, Topaz / Trimble
  Assemblies provider visible for the seeded estimate's region /
  industry pairing).
- `sharedDrawingTakeoffEstimateId` and `sharedDrawingTakeoffProjectId`
  must be set in the active environment JSON. Run
  `drawing-seed.spec.ts` with `--grep @seed` once if missing.

**Constants used in the test**

| Constant              | Value                                       | Role                                              |
| --------------------- | ------------------------------------------- | ------------------------------------------------- |
| `assemblyDescription` | `1 x 15A S/P Switch (1/2" EMT)`             | Catalog name searched in Step 3 + audit-trail key |
| `editedDescription`   | `<assemblyDescription> - Estimate Assembly` | Description set by Step 5's edit                  |
| `seedCount`           | `5`                                         | Count filled in Step 3's panel                    |
| `reTakeoffCount`      | `10`                                        | Count filled in Step 8's re-takeoff panel         |

The two counts are intentionally different so the Step 8 audit-trail
assertion can distinguish the edited-seed row (`count = 5`) from the
re-takeoff row (`count = 10`) by count value alone, without needing a
row-id-based disambiguator.

**Steps**

1. **(Setup)** Capture `sharedDrawingTakeoffEstimate.estimateId` into
   `estimateIdForCleanup` BEFORE any side-effects so the `afterEach`
   safety net can still fire even if Step 3 fails.

2. Navigate to All Estimates grid, wait for the estimate row, open the
   estimate. Assert URL matches `/graphical-takeoff|drawings` — confirms
   the drawing routing is active.

3. **Seed the count assembly** via canvas annotation (Assemblies tab path):
   1. `EstimatePage.openAssembliesTab()`.
   2. `AssembliesTabPage.ensureTrimbleAssembliesProvider()`.
   3. `AssembliesTabPage.search(assemblyDescription)`.
   4. `AssembliesTabPage.selectResultByDescription(assemblyDescription)`.
   5. `AssembliesTabPage.clickTakeoff()` → enters canvas draw mode.
   6. `GraphicalTakeoffCanvasPage.waitForReady()`.
   7. `GraphicalTakeoffCanvasPage.placeCountAnnotationsAndCommit(seedCount)`.
      - Places `seedCount` count-circle annotations on distinct y-coordinates.
      - Right-clicks the last annotation to open context menu.
      - Clicks the Commit menu item.
      - Returns the orchestrator 202 response.
   8. Assert response `status() === 202` and `ok()`. Parse response body;
      extract `id` and `annotationGroupId` if present.
   9. Fallback ID resolution: if orchestrator body was empty, poll the
      audit trail API via `estimatesApi.getAuditTrailItems()` to extract
      the line item ID once the row appears (same fallback as
      `graphical-assembly-takeoff.spec.ts`).

4. **Verify seed row in Audit Trail** — stable-subset verification:
   1. Switch to Audit Trail tab; poll until the row keyed on
      `assemblyDescription` has `count > 0` (row appeared).
   2. Assert stable subset (numeric normalization: empty → 0):

      | Column   | Expected    |
      | -------- | ----------- |
      | `count`  | `seedCount` |
      | `length` | `0`         |

   3. Assert `drawingId ≠ "No drawing"` — canvas annotation links the row
      to the actual drawing (not the sentinel "No drawing" value).

5. **Open the Edit Takeoff Assembly modal.**
   1. `AuditTrailGridPage.selectRowByDescription(assemblyDescription)`.
   2. Register `waitForResponse` listener for
      `POST /estimatelineitem/v2/assemblylineitem/update(?:\?|$)` BEFORE
      the Edit click.
   3. `AuditTrailGridPage.clickEditAssembly()` → returns
      `AssemblyTakeoffPanelPage` in edit mode.

6. **Mutate description only, then commit.** `fillDescription(editedDescription)`
   → `clickCommit()`. Assert response `ok()`. Assert echoed `id ===
seedLineItem.id` (in-place mutation, not delete + recreate).
   Stability gate: panel hidden.

7. **Verify edited row in Audit Trail.** Re-open Audit Trail tab; poll
   until row keyed on `editedDescription` appears; assert:

   | Column   | Expected    |
   | -------- | ----------- |
   | `count`  | `seedCount` |
   | `length` | `0`         |

   Count must still be `seedCount` — the edit was description-only.

8. **Re-takeoff via Estimate Assemblies tab** with canvas annotation:
   1. `EstimatePage.openEstimateAssembliesTab()`.
   2. `EstimateAssembliesTabPage.selectRowByDescription(editedDescription)`.
   3. `EstimateAssembliesTabPage.clickTakeoff()` → enters canvas draw mode.
   4. `GraphicalTakeoffCanvasPage.waitForReady()`.
   5. `GraphicalTakeoffCanvasPage.waitForCountTool()` — the panel is
      pre-populated from local state (no network round-trip), so the canvas
      draw-tool activation is asynchronous. This gate is required here but
      skipped for the seed (content-details block provides the delay).
   6. `GraphicalTakeoffCanvasPage.placeCountAnnotationsAndCommit(reTakeoffCount)`.
      - Places `reTakeoffCount` annotations on distinct y-coordinates
        (call 2 offset: y + 60 px from call 1 to avoid landing on seed
        annotation circles).
      - Commits via right-click context menu.
      - Returns the orchestrator 202 response.
   7. Assert response `status() === 202` and `ok()`. Parse response body;
      extract `id` and `annotationGroupId` if present.
   8. Fallback ID resolution: same pattern as Step 3.

9. **Verify the audit trail carries TWO rows** with distinct counts:
   1. Re-open Audit Trail tab; poll until `editedDescription` row count
      reaches `2`.
   2. Assert row counts match `{seedCount, reTakeoffCount}`
      order-independently via `assertRowCountsForDescription`.
   3. **Verify re-takeoff row columns** — stable-subset check:

      | Column   | Expected         |
      | -------- | ---------------- |
      | `count`  | `reTakeoffCount` |
      | `length` | `0`              |

   4. Assert re-takeoff row `drawingId ≠ "No drawing"` — canvas annotation
      links this row to the actual drawing as well.

10. **Delete all created line items via API.**
    Call `estimatesApi.deleteLineItems(estimateId, lineItemIds, annotationGroupIds)`.
    Clear stashed IDs so the `afterEach` safety net is a no-op.

11. **(afterEach safety net)** If any line item / annotation group IDs
    remain (Step 10 not reached — test failed partway through),
    bulk-delete via `estimatesApi.deleteLineItems`. Log failures via
    `console.error` without re-throwing — stale items must not mask the
    real test failure.

**Non-goals for this spec**

- WBS / Designation / Typical edit flows — covered by HON-38421.
- Verifying the drawing tile renders on the graphical-takeoff surface —
  covered by `graphical-takeoff-foundation.spec.ts`.
- `verifyRowFromBackend` (dynamic API-vs-grid field-by-field verifier)
  for assembly parents — blocked by the same two issues as HON-38421
  (field-rename collision on `quantity → count`, precision floor on
  rendered numerics).
