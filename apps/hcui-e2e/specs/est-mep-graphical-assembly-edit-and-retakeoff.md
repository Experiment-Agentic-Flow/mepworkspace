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

Three endpoints are exercised, same base path as HON-38421:

| Step                 | Action                            | Endpoint                                                |
|----------------------|-----------------------------------|---------------------------------------------------------|
| 3 — Seed             | Initial assembly takeoff          | `POST /estimatelineitem/v2/assemblylineitem`            |
| 5 — Edit             | Update existing assembly          | `POST /estimatelineitem/v2/assemblylineitem/update`     |
| 7 — Re-takeoff       | Create new assembly line item     | `POST /estimatelineitem/v2/assemblylineitem` (same as 3)|
| 9 — Delete (Step 9)  | Bulk-delete all created items     | `POST /takeofforchestrators/takeofforchestrator/delete` |

### Why `sharedDrawingTakeoffEstimate`

Using the drawing-bearing estimate proves the assembly edit + re-takeoff
path works correctly on the `/graphical-takeoff` surface — the route
resolver, Angular bootstrap chain, and takeoff state slice all behave
differently on this surface vs the standard `/estimate-takeoff` URL
(different lazy-loaded feature modules, different resolver effects, and
the Fabric.js canvas stack lives in the same host frame). Running the
same scenario on both surfaces ensures no regression is masked by the
surface split.

### Why panel-based commit for the seed (not canvas annotation)

The seed in Step 3 uses `AssemblyTakeoffPanelPage.fillCount() +
clickCommit()` rather than placing canvas annotations:

- The goal of this spec is the **edit + re-takeoff** path, not graphical
  annotation. Canvas annotation takeoff is covered by
  `graphical-assembly-takeoff.spec.ts` (HON-38494).
- Panel-based commit fires `POST /estimatelineitem/v2/assemblylineitem`
  (the same endpoint HON-38421 uses), returning a full
  `IEstimateLineItem` with parent + children that the cleanup `Set` can
  consume directly. Canvas annotation fires the async orchestrator
  (202) whose body may not carry a full `IEstimateLineItem`.
- Keeping the seed path identical to HON-38421 isolates the test's only
  structural variable to the fixture/URL context.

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

| Constant              | Value                                       | Role                                                |
|-----------------------|---------------------------------------------|-----------------------------------------------------|
| `assemblyDescription` | `1 x 15A S/P Switch (1/2" EMT)`             | Catalog name searched in Step 3 + audit-trail key   |
| `editedDescription`   | `<assemblyDescription> - Estimate Assembly` | Description set by Step 5's edit                    |
| `seedCount`           | `5`                                         | Count filled in Step 3's panel                      |
| `reTakeoffCount`      | `10`                                        | Count filled in Step 7's re-takeoff panel           |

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

3. **Seed the count assembly** via the Assemblies tab:
   1. `EstimatePage.openAssembliesTab()`.
   2. `AssembliesTabPage.ensureTrimbleAssembliesProvider()`.
   3. `AssembliesTabPage.search(assemblyDescription)`.
   4. `AssembliesTabPage.selectResultByDescription(assemblyDescription)`.
   5. Register `waitForResponse` listener for
      `POST /estimatelineitem/v2/assemblylineitem(?:\?|$)` BEFORE commit.
   6. `clickTakeoff()` → `fillCount(seedCount)` → `clickCommit()`.
   7. Assert response `ok()`. Parse as `IEstimateLineItem`; assert parent
      `id` is truthy and `itemDescription === assemblyDescription`.
   8. Stash parent id + every child id via `stashIdsForCleanup`.
   9. Stability gate: `assemblyTakeoffPanel` hidden.

4. **Verify seed in Audit Trail.** Switch to Audit Trail tab; poll until
   the row keyed on `assemblyDescription` appears; assert stable subset:

   | Column      | Expected      |
   |-------------|---------------|
   | `count`     | `seedCount`   |
   | `origin`    | `Manual`      |
   | `drawingId` | `No drawing`  |
   | `length`    | `0`           |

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

   | Column      | Expected      |
   |-------------|---------------|
   | `count`     | `seedCount`   |
   | `origin`    | `Manual`      |
   | `drawingId` | `No drawing`  |
   | `length`    | `0`           |

   Count must still be `seedCount` — the edit was description-only.

8. **Re-takeoff via Estimate Assemblies tab.**
   1. `EstimatePage.openEstimateAssembliesTab()`.
   2. `EstimateAssembliesTabPage.selectRowByDescription(editedDescription)`.
   3. Register `waitForResponse` listener for
      `POST /estimatelineitem/v2/assemblylineitem(?:\?|$)`.
   4. `clickTakeoff()` → `fillCount(reTakeoffCount)` → `clickCommit()`.
   5. Assert response `ok()`. Parse as `IEstimateLineItem`; assert new
      `id` is truthy AND `id !== seedLineItem.id`.
   6. Stash new parent id + children via `stashIdsForCleanup`.
   7. Stability gate: panel hidden.

9. **Verify the audit trail carries TWO rows.**
   1. Re-open Audit Trail tab; poll until `editedDescription` row count
      reaches `2`.
   2. Assert the two rows carry the distinct counts `{seedCount,
      reTakeoffCount}` order-independently via
      `assertRowCountsForDescription`.

10. **Delete all created line items via API (Step 7 in user request).**
    Call `estimatesApi.deleteLineItems(estimateId, Array.from(lineItemIdsForCleanup))`.
    Clear `lineItemIdsForCleanup` so the `afterEach` safety net is a
    no-op.

11. **(afterEach safety net)** If `lineItemIdsForCleanup` is non-empty
    (Step 10 not reached — test failed partway through), bulk-delete
    remaining ids via `estimatesApi.deleteLineItems`. Log failures via
    `console.error` without re-throwing — stale line items matter only
    in aggregate and must not mask the real test failure.

**Non-goals for this spec**

- Graphical canvas annotation for the seed — covered by
  `graphical-assembly-takeoff.spec.ts` (HON-38494).
- WBS / Designation / Typical edit flows — covered by HON-38421.
- Verifying the drawing tile renders on the graphical-takeoff surface —
  covered by `graphical-takeoff-foundation.spec.ts`.
- `verifyRowFromBackend` (dynamic API-vs-grid field-by-field verifier)
  for assembly parents — blocked by the same two issues as HON-38421
  (field-rename collision on `quantity → count`, precision floor on
  rendered numerics). Tracked as a follow-up.
