# EstMep - Estimate Assembly Edit + Re-Takeoff (UI) Test Plan

Jira: HON-38421

## Application overview

This test plan extends the **Estimate Assembly Takeoff** scenario
documented in
[`est-mep-estimate-assembly-takeoff.md`](./est-mep-estimate-assembly-takeoff.md)
(HON-38340) to cover the two adjacent flows that HON-38340 explicitly
listed as non-goals:

- **Editing** an existing assembly takeoff via the audit-trail's
  "Edit Assembly" toolbar button.
- **Re-taking off** the (now edited) assembly from the **Estimate
  Assemblies** tab.

Where HON-38340 takes off a fresh assembly from the Trimble
Assemblies catalog (Assemblies tab → catalog search → Takeoff),
HON-38421 starts from an already-seeded assembly in the estimate
and exercises the two write paths above end-to-end against the
audit-trail grid.

UI surface used by this test (additions vs HON-38340 are **bold**):

- **Assemblies tab** (`#assembliesTakeoffContainer`) — used for the
  Step 3 seed. Same content-search surface as HON-38340 + one new
  helper:
  - **`AssembliesTabPage.selectResultByDescription(description)`** —
    selects the results-grid row whose textContent contains
    `description`. The deterministic alternative to
    `selectFirstResult()` for tests that need a specific catalog
    row (a catalog reorder would silently switch HON-38340's first-
    result seed; this method fails loudly instead).

- **Audit Trail grid** (`#auditTrailGrid`) — same surface as
  HON-38253 / HON-38322 / HON-38340 + two new helpers:
  - **`AuditTrailGridPage.selectRowByDescription(description)`** —
    clicks the leftmost row-selector cell on the row whose
    `itemDescription` text matches. Required because the audit-
    trail's toolbar Edit button (`#editAssemblyDesignationOrTypical`)
    is gated on `toolbarHelper.isEditButtonDisabled(rows)`, i.e.
    selection state.
  - **`AuditTrailGridPage.clickEditAssembly()`** — clicks
    `#editAssemblyDesignationOrTypical` and returns an
    `AssemblyTakeoffPanelPage` whose readiness probe has resolved.
    The button is enabled only when a row is selected AND eligible
    for in-place edit (not a Designation, not a Typical that needs
    the unable-to-edit popup), so the helper asserts enablement
    before clicking to surface a clear failure mode.

- **Edit Takeoff Assembly modal** — opens via the audit-trail's
  Edit toolbar button. The modal is the **same**
  `<mep-assembly-takeoff-panel id="assemblyTakeoffPanel">` the
  create flow uses, just instantiated with `[isEditMode]="true"`
  and a translated title. Verified against
  `libs/hcui/takeoff/assemblies/feature/src/lib/components/`
  `edit-assembly-panel/edit-assembly-panel.component.html:1-12`.
  We therefore **reuse `AssemblyTakeoffPanelPage` as-is**, plus
  one new helper:
  - **`AssemblyTakeoffPanelPage.descriptionInput`** +
    **`fillDescription(value)`** — types into
    `[data-test-input="itemDescription"]` (the editable textarea
    on non-Designation assemblies). The helper selects-all then
    fills + blurs via `Tab` so the form control commits the value
    before the Commit click triggers validation. Calling this on
    a Designation assembly will fail the visibility wait — by
    design; Designations expose a read-only `mep-item-description`
    with `[isEditable]="false"`.

- **Estimate Assemblies tab** (`#estimateAssembliesTakeoffContainer`)
  — **new POM** (`EstimateAssembliesTabPage`). Distinct from the
  **Assemblies** tab:

  | Tab                     | Surface                                 | Source                                              |
  | ----------------------- | --------------------------------------- | --------------------------------------------------- |
  | Assemblies              | Catalog search (`<mep-takeoff-search>`) | Trimble Assemblies catalog provider                 |
  | **Estimate Assemblies** | **Per-estimate grid + Takeoff toolbar** | **Assemblies already taken off into this estimate** |

  Selecting a row in the per-estimate grid and clicking Takeoff
  re-takes off that assembly (creates a fresh assembly line item
  using the existing assembly's definition as the template).

  Locator surface inventory:
  - `#estimateAssembliesTakeoffContainer` — outer container.
  - `#estimateAssembliesTakeoffGrid` — DevExtreme grid configured
    with `selection.mode = 'single'` + `showRowSelector: true`.
    **Selection mechanic note**: in single-select mode DevExtreme
    does NOT render a leftmost checkbox column; selection is
    bound to row clicks. But the `itemDescription` column has
    `allowEditing = true` + the grid runs `editing.mode = 'cell'`
    with `selectTextOnEditStart = true`, so clicking the
    description cell opens the inline editor and never fires
    `onSelectionChanged`. The two date columns (`createdDate`,
    `lastUpdatedDate`) are explicitly `allowEditing = false` and
    tagged with `cssClass: 'read-only-cell'` — clicking a
    `.read-only-cell` triggers the row-click selection path
    instead. Verified against
    `libs/hcui/takeoff/estimate-assemblies/feature/src/lib/components/`
    `estimate-assemblies-grid/estimate-assemblies-grid.component.ts:129-147`.
  - `#createButton` (scoped to the container) — the "Takeoff"
    toolbar button. Anchored at the container level because
    `#createButton` is the toolbar template's **default** id for
    any `createAction` toolbar item that does not override the id
    field — multiple grids on the page would collide if we ever
    located it page-globally.
  - Takeoff side panel: same `<mep-assembly-takeoff-panel>` the
    create flow uses (reuse `AssemblyTakeoffPanelPage`).

- **EstimatePage** — adds **`estimateAssembliesTabLink`** and
  **`openEstimateAssembliesTab()`** to the existing tab inventory.

### Backend flow

HON-38421 exercises three distinct endpoints on the same base
path. The end-of-path anchor `(?:\?|$)` is critical for the
`waitForResponse` predicates because the same base path hosts
several sibling POSTs that fire from the same panel
(`/calculate-pricelabor`, `/replace`, `/replaceAssembly`):

| Step           | Action                        | Endpoint                                                      |
| -------------- | ----------------------------- | ------------------------------------------------------------- |
| 3 — Seed       | Initial assembly takeoff      | `POST /estimatelineitem/v2/assemblylineitem`                  |
| 5 — Edit       | Update existing assembly      | `POST /estimatelineitem/v2/assemblylineitem/update`           |
| 8 — Re-takeoff | Create new assembly line item | `POST /estimatelineitem/v2/assemblylineitem` (same as Step 3) |

**Important contracts** (verified against
`libs/hcui/takeoff/assemblies/data-access/src/lib/+state/`
`assembly-takeoff.effects.ts:286` +
`services/assembly-takeoff.service.ts:22`):

- The **Edit** flow dispatches `AssemblyAction.takeoffEdited`,
  routed by `updateAssemblyTakeoff$` to
  `assemblyTakeoffService.updateAssemblyTakeoff(...)` →
  `POST .../update`. NOT `/replace`:
  `editAssembly` on `EstimateLineItemService` exists but the
  audit-trail Edit flow does not invoke it.
- The **`/update` response body** is the bare-bones `{ id }` echo
  of the updated parent's id, NOT a full `IEstimateLineItem`. Do
  not over-assert on the body.
- The Edit is an **in-place mutation**, not delete + recreate —
  the response's `id` is the SAME id as the seed's parent.
- The **Re-takeoff** flow always creates a fresh line item even
  when the source assembly already exists in the estimate
  (different parent id from the seed).

### Why we MUST mutate the description in the Edit step

The Estimate Assemblies tab's data source filters on
`catalog === Catalog.EstimateAssembly`. The
`updateAssemblyTakeoff` orchestrator only flips the assembly's
`catalog` from its library value (`TrimbleAssemblies`) to
`EstimateAssembly` when the user makes a **"material" edit** such
as the description. Editing JUST the count keeps the assembly on
its original library catalog, so the row would never appear in
Step 7's Estimate Assemblies tab and the re-takeoff path could
not be exercised.

This is also why the spec's Step 6 mutates ONLY the description
and intentionally leaves the count untouched — both to satisfy
the catalog-flip requirement AND so Step 9's audit-trail
assertion can prove the edit was scoped (the edited seed row's
count remains at `seedCount`; the re-takeoff row carries the
distinct `reTakeoffCount`).

### Why this spec does not use `verifyRowFromBackend` on assembly rows

The dynamic verifier (HON-38420) was authored against an HON-38344
probe of a **non-assembly** Trade Service item. Two structural
issues prevent it from running clean against an assembly parent
today:

1. **Field-rename collision.** `BACKEND_TO_GRID_FIELD` maps
   `quantity → count`, but for an assembly parent the server
   returns `quantity: 0` and stores the user-entered count under
   `assemblyCount`. The verifier therefore asserts Expected
   count = 0 while the grid renders the real count from
   `assemblyCount`.
2. **Precision floor on rendered numerics.** The grid's `labor`
   cell rounds to 3 decimals and `netPrice` / `unitPrice` to 2,
   while the backend response carries higher precision (e.g.
   `labor: 1.7635`, `netPrice: 227.384315`). The validator
   compares the rounded grid value against the unrounded backend
   value and diffs at the 4th / 3rd decimal.

Extending the verifier to handle these is tracked as a follow-up.
For HON-38421 we use the same stable-subset check HON-38340
settled on: `length`, `count`, `origin`, `drawingId`.

## Test scenarios

### 1. Edit a count assembly takeoff and re-take it off from Estimate Assemblies tab

**Spec:** `src/tests/est-mep/estimate-assembly-edit-and-re-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (page-level seed
shared by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` provisions the
Trimble Connect project + Estimate + LayersTree via the platform
APIs once per worker. The estimate seed is the SAME one HON-38340
uses, so the assembly catalog availability (US/CA Electrical +
Trimble Assemblies provider) is identical.

**Pre-conditions**

- All pre-conditions from `est-mep-estimate-assembly-takeoff.md`
  apply (live Cognito UI login, prod-guard, LayersTree, Topaz /
  Trimble Assemblies provider visible for the seeded estimate's
  region / industry pairing — US/CA + Electrical, UK +
  Mechanical, or UK + Electrical).
- The seeded Estimate is **brand new** — no prior assemblies are
  expected on the audit-trail or Estimate Assemblies grids when
  the test starts. The Step 4 audit-trail assertion uses a
  description-keyed lookup rather than an absolute row-count
  baseline, so residual rows from a previous test in the same
  worker (if cleanup failed) would not flake the seed
  verification — but the Step 9 row-count delta assertion DOES
  expect exactly 2 rows for the edited description, so any prior
  test that left rows behind under that exact description would
  trip it.

**Constants used in the test**

| Constant              | Value                                       | Role                                              |
| --------------------- | ------------------------------------------- | ------------------------------------------------- |
| `assemblyDescription` | `1 x 15A S/P Switch (1/2" EMT)`             | Catalog name searched in Step 3 + audit-trail key |
| `editedDescription`   | `<assemblyDescription> - Estimate Assembly` | Description after Step 6's edit                   |
| `seedCount`           | `5`                                         | Count typed in Step 3 + unchanged through Edit    |
| `reTakeoffCount`      | `10`                                        | Count typed on Step 8's re-takeoff panel          |

The two counts are intentionally DIFFERENT so the Step 9 audit-trail
assertion can distinguish the edited-seed row (count = 5) from the
re-takeoff row (count = 10) without disambiguating by row id.

The `- Estimate Assembly` suffix is intentionally self-documenting
in screenshots and CI logs (a maintainer reading a failed audit-trail
screenshot immediately knows the row was mutated by the edit-modal
step). The string is ASCII-only and short, keeping the row lookups
stable across DOM whitespace normalisation.

**Steps**

1. **(Setup)** Capture `sharedTakeoffEstimate.estimateId` into
   `estimateIdForCleanup` BEFORE any side-effects, so the
   `afterEach` bulk-delete can still run even if the seed below
   fails partway through.

2. Navigate to `/all-estimates`, wait for the seeded Estimate's
   row, and double-click to reach `/estimate-takeoff`. Same
   orchestration chain as HON-38253 / HON-38340.

3. **Seed the count assembly** via the Assemblies tab — drives
   the same path a real user takes:
   1. `EstimatePage.openAssembliesTab()`.
   2. `AssembliesTabPage.ensureTrimbleAssembliesProvider()`.
   3. `AssembliesTabPage.search(assemblyDescription)`.
   4. `AssembliesTabPage.selectResultByDescription(assemblyDescription)`
      — deterministic vs `selectFirstResult` because the test
      depends on the SPECIFIC assembly's component decomposition.
   5. Register a `waitForResponse` listener for
      `POST /estimatelineitem/v2/assemblylineitem(?:\?|$)`
      **before** Commit (HON-38228 race-prevention).
   6. `clickTakeoff()` → fill Count = `seedCount` → Commit.
   7. Capture the response body as `seedLineItem`; assert the
      parent id is truthy and `itemDescription === assemblyDescription`.
   8. Stash the parent id + every child id into the cleanup Set
      via `stashIdsForCleanup`.
   9. Stability gate: assert the panel auto-closes
      (`assemblyTakeoffPanel` hidden).

4. **Verify the seeded row in the Audit Trail.** Switch to the
   Audit Trail tab, wait for at least one row keyed on
   `assemblyDescription`, then assert via
   `assertSingleAuditRowMatches` that the row carries the stable
   subset:

   | Column      | Expected     |
   | ----------- | ------------ |
   | `length`    | `0`          |
   | `count`     | `seedCount`  |
   | `origin`    | `Manual`     |
   | `drawingId` | `No drawing` |

5. **Open the Edit Takeoff Assembly modal.**
   1. `AuditTrailGridPage.selectRowByDescription(assemblyDescription)`
      — toggles the leftmost row-selector cell on the seeded row
      and waits for the Edit toolbar button
      (`#editAssemblyDesignationOrTypical`) to enable.
   2. Register a `waitForResponse` listener for
      `POST /estimatelineitem/v2/assemblylineitem/update(?:\?|$)`
      **before** the Edit click.
   3. `AuditTrailGridPage.clickEditAssembly()` — returns an
      `AssemblyTakeoffPanelPage` (the SAME panel POM the create
      flow uses; `[isEditMode]="true"` is internal to the
      product).

6. **Mutate description, then Save Changes.** Type
   `editedDescription` into the panel via
   `panel.fillDescription(editedDescription)` and click Commit.
   - **Do NOT touch the count field** — the edit is
     description-only by contract (see _Why we MUST mutate the
     description_ above). Leaving the count untouched also lets
     Step 7's audit-trail check verify that the edit was scoped.
   - Await the `update` response; if not OK, throw with the
     server body so a 4xx surfaces the real error.
   - Assert the response body (`{ id }` echo only — NOT a full
     `IEstimateLineItem`) carries the SAME id as `seedLineItem.id`
     — `updateAssemblyTakeoff` is an in-place mutation, not a
     delete + recreate.
   - Stability gate: panel auto-closes.

7. **Verify the edited row in the Audit Trail.** Re-open the
   Audit Trail tab so the grid refreshes against the post-edit
   server state, then assert via `assertSingleAuditRowMatches`:

   | Column      | Expected     | Notes                                                         |
   | ----------- | ------------ | ------------------------------------------------------------- |
   | `length`    | `0`          |                                                               |
   | `count`     | `seedCount`  | **MUST be unchanged from Step 4** — edit was description-only |
   | `origin`    | `Manual`     |                                                               |
   | `drawingId` | `No drawing` |                                                               |

   The row is now keyed on `editedDescription` (the library
   description no longer matches the row's `itemDescription`
   cell after the rename). If this assertion ever sees a
   different count value we have either (a) accidentally
   mutated count in Step 6, or (b) a server regression in
   `updateAssemblyTakeoff` that's clobbering unrelated fields.

8. **Re-takeoff via the Estimate Assemblies tab.**
   1. `EstimatePage.openEstimateAssembliesTab()` — the new POM.
   2. `EstimateAssembliesTabPage.selectRowByDescription(editedDescription)`
      — clicks a `.read-only-cell` (NOT the description cell —
      that would open the inline editor and never fire
      `onSelectionChanged`; see the POM JSDoc for the
      DevExtreme-grid edit-mode mechanic). The toolbar Takeoff
      button enables synchronously on the next
      change-detection tick.
   3. Register a `waitForResponse` listener for
      `POST /estimatelineitem/v2/assemblylineitem(?:\?|$)`
      **before** the Takeoff click — same create endpoint as
      Step 3.
   4. `EstimateAssembliesTabPage.clickTakeoff()` → fill Count =
      `reTakeoffCount` (override the panel's pre-populated
      seed count) → Commit.
   5. Capture the response body as `reTakeoffLineItem`; assert
      the parent id is truthy AND **distinct from** the seed
      parent id (re-takeoff always creates a fresh line item).
   6. Stash the new parent id + every child id into the cleanup
      Set.
   7. Stability gate: panel auto-closes.

9. **Verify the audit trail now carries TWO rows** for
   `editedDescription`. Re-open the Audit Trail tab, then:
   1. Wait for exactly 2 rows whose textContent matches the
      description (`.toBe(2)`).
   2. Via `assertRowFieldValuesForDescription`, assert the multiset
      of `count` cell values across those 2 rows equals
      `[seedCount, reTakeoffCount]`. The comparison is
      **order-independent** (both sides sorted ascending), so a
      future change to the audit-trail's default ordering does
      not flake the assertion as long as the multiset matches.
   3. Via `assertRowTextValuesForDescription`, assert the multiset
      of `origin` cell values across those 2 rows equals
      `["Manual", "Manual"]` (order-independent).
   4. Via `assertRowTextValuesForDescription`, assert the multiset
      of `drawingId` cell values across those 2 rows equals
      `["No drawing", "No drawing"]` (order-independent).

**Expected outcomes**

- **Seed (Step 4)** — exactly one audit-trail row with
  description = `assemblyDescription`, carrying `count = seedCount`,
  `length = 0`, `origin = "Manual"`, `drawingId = "No drawing"`.
- **Edit (Step 6 response)** — `update` POST returns 2xx with
  `{ id }` echoing `seedLineItem.id` (in-place mutation, not
  delete + recreate).
- **Post-edit (Step 7)** — the row is now keyed on
  `editedDescription`. Its count cell is UNCHANGED — still
  `seedCount`. All other stable-subset cells unchanged.
- **Re-takeoff (Step 8 response)** — fresh `assemblylineitem`
  POST returns 2xx with a parent id DISTINCT from the seed's.
- **Post-re-takeoff (Step 9)** — exactly 2 audit-trail rows match
  the edited description. The multiset of their count cells is
  `{seedCount, reTakeoffCount}`. Both rows carry `origin = "Manual"`
  and `drawingId = "No drawing"`. Per-row field-by-field
  identification of which row is the seed vs the re-takeoff is
  **explicitly out of scope** (see _Non-goals_ — requires either
  a `data-test-row-id` attribute on the row or a per-row-selector
  extension to `verifyRowFromBackend`, both tracked as follow-ups).

**Cleanup (afterEach)**

- Bulk-DELETE every line item the test created via
  `estimatesApi.deleteLineItems(estimateId, Array.from(lineItemIdsForCleanup))`.
  The cleanup Set is populated in three places: after the seed
  (`stashIdsForCleanup(seedLineItem)`) and after the re-takeoff
  (`stashIdsForCleanup(reTakeoffLineItem)`). The edit response
  is NOT stashed because `updateAssemblyTakeoff` is in-place —
  it returns the SAME id as the seed and any children it lists
  are the same line items the seed already stashed. Dedup via
  `Set<string>` keeps the delete payload minimal.
- Cleanup runs even on test failure. Failures log at
  `console.error` (matches HON-38253 / HON-38322 / HON-38340 /
  HON-38417 / HON-38428 — error level is CI-dashboard friendly
  without failing the test result).

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and
  the parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **Field-by-field verification of the re-takeoff row.** Step 9
  asserts the multiset of count values and the multiset of text
  fields (`origin`, `drawingId`) across the 2 matching rows but
  does NOT compare every column of the re-takeoff row individually
  against `reTakeoffLineItem`. Reliable per-row identification
  with duplicate descriptions requires either:
  - A `data-test-row-id` attribute on the row (not currently
    rendered), OR
  - Extending `verifyRowFromBackend` to accept a row selector
    (in addition to a description keyword).
    Both are tracked as follow-ups.
- **Editing the count field** in the Edit Takeoff Assembly
  modal. Count-only edits keep the assembly on its library
  catalog (`TrimbleAssemblies`), so the row never appears in
  the Estimate Assemblies tab and the re-takeoff path cannot
  be exercised. A separate spec could cover count-only edits
  that DON'T need the re-takeoff path.
- **Editing Designation assemblies.** `mep-item-description`
  renders as a read-only `<div>` for Designations
  (`[isEditable]="false"`), so the `fillDescription` helper's
  visibility wait would fail by design. Designation editing is
  a different UX (Edit Designation modal, not the assembly
  takeoff panel) and is out of scope.
- **Replacing an assembly** via the `/replace` or
  `/replaceAssembly` endpoints. The audit-trail's Edit button
  routes through `/update`; the Replace path is invoked from
  different UI affordances and is out of scope.
- **Graphical (drawing-based) edits or re-takeoffs.** Same
  exclusion as HON-38340 — the graphical path routes through
  a different annotation saga.
- **Derived audit-trail columns** (`netPrice`, `priceTotal`,
  `laborTotal`, `discountMultiplier`) — same rationale as
  HON-38253 / HON-38322 / HON-38340 (formula varies by region /
  locale formatting; precision-floor mismatch against backend
  values).
- **WBS column verification** — same rationale as HON-38340
  (values depend on the test customer's WBS forest and are not
  deterministic across environments).
- **Multiple-edit sequences.** This spec exercises ONE edit + ONE
  re-takeoff. Edit → re-takeoff → edit-the-re-takeoff is a
  separate scenario (the second edit would mutate the
  re-takeoff's catalog flag in turn).

## Notes for reviewers

- **API timeouts bumped to 60 s** on `Projects.createProject` and
  `Estimates.createEstimate`. Trimble Connect Stage
  (`app.stage.connect.trimble.com`) is intermittently slow —
  direct curl probes against `/tc/api/2.0/projects` have observed
  10.5 s response times on normal-load days, exceeding
  Playwright's inherited 10 s `actionTimeout`. 60 s is a
  defensive ceiling that covers observed slow days without
  masking a genuinely dead backend (the 90 s saga-deadline poll
  downstream sits above this so a slow create still has room to
  complete without the LIST poll giving up first).
- **`IEstimateLineItem.children` now typed explicitly** as
  `readonly IEstimateLineItem[] | undefined` (was previously
  reachable only via the `[key: string]: unknown` index
  signature). The shape is self-referential by design —
  orchestrator responses return nested `IEstimateLineItem`
  objects for component rows. Explicit typing lets
  `stashIdsForCleanup` iterate children without an inline
  `as readonly { id?: unknown }[]` cast that would otherwise be
  needed to escape the `unknown`-typed index signature.
- **`assertRowCountsForDescription` uses an atomic per-row
  `evaluateAll` read** rather than zipping two independent
  `allInnerTexts()` calls. A naive zip would leave a
  Playwright microtask gap between the description read and
  the count read; if DevExtreme re-renders the grid in that
  gap (background refresh, virtualization tick, change-detection
  cycle, SignalR push), the row at index `i` in the description
  list may no longer correspond to the row at index `i` in the
  count list. Atomic per-row reads close that window. If the
  grid ever adopts pinned columns (left- or right-fixed), each
  logical row would render as TWO sibling `.dx-data-row`
  elements — the helper would need to re-key by
  `aria-rowindex` (stable across tables) and merge the two
  halves before reading. Documented inline in the helper.
- **Why the spec seeds via UI rather than API.** An earlier
  revision used a "snapshot-and-replay" API method that POSTed
  a captured `EstimateLineItem` graph fixture. That traded
  ~30s wall-clock for a 500+ line JSON fixture per template,
  a fixed seed count baked into the capture, and ongoing
  maintenance whenever the Topaz/Trimble Assemblies catalog
  drifted. UI seeding is supporting infrastructure for this
  spec; the actual coverage is the Edit + Re-takeoff path
  (Steps 5-9). Driving the same Assemblies-tab flow a real
  user takes keeps the test honest — if that flow ever breaks,
  this spec catches it even though it's not the primary
  coverage area.
- **Estimate Assemblies grid uses `.read-only-cell` for
  selection clicks**, not the leftmost row-selector cell. The
  grid runs `selection.mode = 'single'` + `showRowSelector: true`
  which in DevExtreme does NOT render a leftmost checkbox
  column — selection is bound to row clicks instead. But the
  `itemDescription` column has `allowEditing = true` + grid
  `editing.mode = 'cell'` with `selectTextOnEditStart = true`,
  so clicking the description opens the inline editor and
  never fires `onSelectionChanged`. The `createdDate` and
  `lastUpdatedDate` columns are explicitly `allowEditing =
false` + tagged with `cssClass: 'read-only-cell'`. Clicking
  a `.read-only-cell` triggers the row-click selection path
  → dispatches `onSelectionChanged` → enables the Takeoff
  button. Documented at length in `EstimateAssembliesTabPage`'s
  class JSDoc.
- **The Estimate Assemblies tab's `#createButton` is anchored
  at the container level** because that id is the toolbar
  template's **default** id for any `createAction` toolbar
  item that does not override the id field — multiple grids
  on the page (audit-trail toolbar, estimate-items toolbar,
  etc.) would collide if we ever located it page-globally.
