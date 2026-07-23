# EstMep — Graphical Favorites Assembly Takeoff (Length + Count) Test Plan

Jira: HON-38505

## Application overview

HCUI's Estimate detail page (`/graphical-takeoff`) opens when a user
double-clicks a **drawing-bearing** Estimate from the All Estimates grid.
This scenario enters via the **Favorites** tab (`#favoritesTakeoff`) and
takes off a **length+count Trimble Assembly** that was pinned into a
Favorites list via API before the UI flow starts.

### Why Favorites tab + Trimble Assembly + Canvas (length and count)

The existing coverage matrix leaves one combination untested:

| Spec                                                            | Provider               | Tab           | Canvas            | Measure type                         |
| --------------------------------------------------------------- | ---------------------- | ------------- | ----------------- | ------------------------------------ |
| `favorites-assembly-takeoff.spec.ts`                            | Trimble Assemblies     | Favorites     | No (panel commit) | Length + Count (panel inputs)        |
| `graphical-assembly-takeoff.spec.ts`                            | Trimble Assemblies     | Assemblies    | Yes               | Count (canvas annotations)           |
| `graphical-favorites-custom-library-takeoff.spec.ts`            | Custom Library         | Favorites     | Yes               | Count (canvas annotations)           |
| **`graphical-favorites-assembly-takeoff-length-count.spec.ts`** | **Trimble Assemblies** | **Favorites** | **Yes**           | **Count annotations (LnC assembly)** |

This scenario is the graphical equivalent of `favorites-assembly-takeoff.spec.ts`
(HON-38428): the same Favorites tab + LnC Trimble Assembly combination, but
taken off on a drawing-bearing estimate's canvas surface, with count-circle
annotations placed before committing via the canvas context menu.

The distinguishing elements exercised are:

1. `favoritesApi.addAssemblyByDescription` — provisions a LnC Trimble Assembly
   into a Favorites list via the Topaz catalog search + List Management
   `POST /contentlistmanager/contentlist/lists/{listId}/items` (same chain as
   HON-38428).
2. `FavoritesTabPage.clickTakeoff()` — the assembly Takeoff path that opens
   `<mep-assembly-takeoff-panel>` on a graphical-route estimate. Verified
   against `libs/hcui/takeoff/favorites/feature/src/lib/container/`
   `favorite-takeoff-search.component.ts:48-67` (the `source === "Assemblies"`
   switch arm, same as HON-38428).
3. Canvas count annotations — `COUNT_PLACED` (3) count points and length polylines
   (left-click on canvas) are placed before the context-menu Commit via
   `canvas.placeCountAnnotations(COUNT_PLACED)`. The canvas toolbar must
   exit `toolbar-disabled` state (drawing scale loaded) before annotations
   can be placed.
4. Graphical orchestrator endpoint — `POST /takeofforchestrators/`
   `takeofforchestrator/assembly-line-item` (202 Accepted, async saga) rather
   than the synchronous `POST /estimatelineitem/v2/assemblylineitem` used by
   the non-graphical HON-38428 path.

### Favorites tab structure (recap from HON-38428)

The Favorites tab (`#favoritesTakeoff`) renders the unified content-search
component with `keywordSearchSupported = false` and
`filterCategoriesSupported = true`. There is **no keyword search input or
Search button**; instead the left panel is a filter tree
(`#categoryFilters → #categoryTreeList`) acting as a list-picker.

Selecting a list row in the filter tree IS the search trigger — the results
grid (`#resultsGrid`) populates automatically with the items inside the
selected list. Step 4 in the test plan below describes this action
("select the list in the filter tree") rather than a text-field interaction.

UI selectors used:

| Component                   | Selector                                                        |
| --------------------------- | --------------------------------------------------------------- |
| Favorites tab button        | `#favoritesTakeoff`                                             |
| Outer container             | `#favoritesTakeoffContainer`                                    |
| Filter tree (list-picker)   | `#categoryFilters → #categoryTreeList`                          |
| Filter tree rows            | `.dx-treelist-rowsview .dx-data-row` (skip `.dx-freespace-row`) |
| "Select a List" placeholder | `#begin-your-search`                                            |
| Results grid                | `#resultsGrid`                                                  |
| Results grid rows           | `.dx-data-row` (scoped to `#resultsGrid`)                       |
| Takeoff button              | `#buttonAddItem`                                                |
| Canvas container            | `#canvasContainer` (Fabric.js upper canvas)                     |
| Canvas toolbar              | `.canvas-toolbar-controls`                                      |
| Context-menu commit item    | `#commitRunMenuItem`                                            |
| Assembly takeoff panel      | `#assemblyTakeoffPanel`                                         |
| Audit Trail grid            | `#auditTrailGrid`                                               |

## Backend flow

### Setup (API, beforeEach)

Two independent resource families are provisioned in `beforeEach`:

**1. Favorites list + assembly item**

| Step | Call                                                                   | Captures                                    |
| ---- | ---------------------------------------------------------------------- | ------------------------------------------- |
| 1a   | `favoritesApi.deleteRunCreatedListsForCurrentUser()`                   | —                                           |
| 1b   | `favoritesApi.createList("FavoriteList-<runId>")`                      | `favoriteListId`, `favoriteListDescription` |
| 1c   | `favoritesApi.addAssemblyByDescription(favoriteListId, ASSEMBLY_NAME)` | —                                           |

`ASSEMBLY_NAME = '1 1/2" PVC in Slab - 3 #1 THHN Copper'` — a
length+count (`LnC`) Trimble Assembly in the NA Electrical catalog. The same
assembly used by HON-38428 and HON-38494.

The `addAssemblyByDescription` implementation performs:

- **Step 1c-i** — Topaz catalog search:

  ```
  POST {topazAssembliesBaseUrl}/assemblies?pageNumber=1&pageSize=50&api-version=3
  {
    "filters": [
      { "property": "Continent",       "values": ["NA"] },
      { "property": "TradeDiscipline", "values": ["Electrical"] }
    ],
    "search": { "mode": "end", "text": "'1 1/2\" PVC in Slab - 3 #1 THHN Copper'" }
  }
  ```

  An explicit 60 s timeout is applied; the Topaz catalog search routinely
  exceeds Playwright's default 10 s `actionTimeout` on cold-start workers.
  The POM pins to the row whose `name` equals the description verbatim.

- **Step 1c-ii** — Add to list:
  ```
  POST /contentlistmanager/contentlist/lists/{listId}/items
  {
    "description": "1 1/2\" PVC in Slab - 3 #1 THHN Copper",
    "sourceIdentifier": "<assemblyId from step 1c-i>",
    "source": "Assemblies",
    "itemProps": { "itemType": "<group from step 1c-i, or 'Assembly'>" }
  }
  ```

**Pre-test reset** (`favoritesApi.deleteRunCreatedListsForCurrentUser()`):

Deletes user-deletable favorites lists whose `description` starts with
`FAVORITE_LIST_DESCRIPTION_PREFIX` ("FavoriteList-") under the
`[Estimating:Favorites, <region>]` category pair. Platform-seeded
"Trimble Recommendations - …" rows (`isSeeded: true`) are skipped.
Per-list failures log at `console.error` and do not throw.

### Orchestrator endpoint (UI → backend)

When the canvas Commit fires for a Trimble Assemblyfavorite, the saga
routes through:

```
Favorites tab — Takeoff click
  → canvas enters "Draw new" annotation mode
  → user places COUNT_PLACED count-circle annotations
  → user right-clicks → context menu → Commit

Commit click:
  → POST /takeofforchestrators/takeofforchestrator/assembly-line-item
      (202 Accepted, async saga — body typically {} or { id, annotationGroupId })
  → saga persists:
      • parent assembly line item (audit trail row)
      • per-component child line items
      • annotation group (linked to parent via annotationGroupId)
```

This is the **same** orchestrator endpoint as HON-38494
(`graphical-assembly-takeoff.spec.ts`), NOT the synchronous
`POST /estimatelineitem/v2/assemblylineitem` used by the non-graphical
HON-38428 path.

Because the 202 body is always `{}` (the saga is fully async) and
registering a `waitForResponse` listener was a prior source of
`TimeoutError`, no orchestrator response listener is registered.
`createdLineItemId` is always resolved via
`GET /estimatelineitem/v1/{estimateId}/view/audit-trail` (newest-first
scan) as the primary resolution path. See Known Constraints below.

## Test scenarios

### 1. Take off a length+count Trimble Assembly from a Favorites list on a drawing-bearing estimate and verify the audit trail

**Spec:** `src/tests/est-mep/graphical-favorites-assembly-takeoff-length-count.spec.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts`

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` — persistent
drawing-bearing Project + Estimate + Drawing + Scale provisioned once per
environment by `drawing-seed.spec.ts`. The drawing must have a
**calibrated (non-NoScale) scale** applied so the canvas toolbar exits its
`toolbar-disabled` state before annotations are placed.

**Pre-conditions**

- `sharedDrawingTakeoffEstimate` must be resolvable: `SharedDrawingTakeoffEstimateId`
  and `SharedDrawingTakeoffProjectId` present in the active environment JSON.
- Live Cognito UI login committed by `loggedInContext` (WBS bootstrap verified
  via `localStorage.workBreakdownStructures.customerForest`).
- `estimatesApi` and `favoritesApi` fixtures available; prod-guard allows
  the active environment.
- The seeded drawing-bearing Estimate's region matches the favorites list's
  region category — `favoritesApi` reads the region from the same
  `applicationSettings` localStorage slice as `sharedDrawingTakeoffEstimate`.
- The `topazAssembliesApiBaseUrl` env field is unset OR points at a non-prod
  Topaz host. The fixture falls back to the stage Topaz instance
  (`https://stg-topaz.mepdevelopment.net/assembly`) when omitted; the
  `assertNonProdHost` guard rejects any production hostname before any POST
  fires.
- The seeded Estimate's region/industry pairing (US/CA Electrical) makes the
  Trimble Assemblies provider and the chosen `ASSEMBLY_NAME` available
  via the Topaz catalog NA + Electrical filter set.
- The test user's account has at least the two platform-seeded
  "Trimble Recommendations" rows in the Favorites tree so
  `FavoritesTabPage.expectVisible()` does not time out.

**Steps**

1. **(API, beforeEach — Step 1a)** Call
   `favoritesApi.deleteRunCreatedListsForCurrentUser()` to delete the test
   suite's own residual favorites lists (prefix-scoped reset, see Backend
   flow above).

2. **(API, beforeEach — Step 1b)** Call
   `favoritesApi.createList("FavoriteList-<runId>")`. Captures
   `favoriteListId` and `favoriteListDescription`.

3. **(API, beforeEach — Step 1c)** Call
   `favoritesApi.addAssemblyByDescription(favoriteListId,`
   `'1 1/2" PVC in Slab - 3 #1 THHN Copper')`. The Topaz catalog lookup
   and list-item POST are executed internally; the spec captures nothing
   at this call site.

4. **(UI)** Navigate to `/all-estimates` and wait for the
   `sharedDrawingTakeoffEstimate` Estimate row to appear
   (`waitForEstimateRow` polling, same as HON-38428 / HON-38494).

5. **(UI)** Double-click the Estimate's row via
   `BasePage.resilientDblClickRow`. Because the Estimate carries drawings,
   the orchestration effect routes directly to `/graphical-takeoff` (no
   "Continue without drawings" modal). Assert URL matches
   `/graphical-takeoff|drawings` within 60 s.

6. **(UI)** Capture `rowCountBefore` from the Audit Trail tab as a baseline
   before any takeoff action.

7. **(UI — Step 3)** Click the **Favorites** tab (`#favoritesTakeoff`).
   Call `FavoritesTabPage.expectVisible()`: gates on `#favoritesTakeoffContainer`
   being visible AND at least one row in `#categoryTreeList` being rendered
   (every user has at least two platform-seeded rows; an empty tree indicates
   a load failure).

8. **(UI — Step 4)** Select `FavoriteList-<runId>` from the left filter
   tree via `FavoritesTabPage.selectFavoriteList(favoriteListDescription)`.
   The POM anchors the row by an anchored-regex `hasText`
   (`/^\s*<escaped>\s*$/`) on the row's `textContent`. After the click,
   the POM waits for:
   - `#begin-your-search` placeholder to be hidden (list was selected).
   - At least one row to materialise in `#resultsGrid` (items loaded).

   > **Note on "Search":** The Favorites tab has no keyword search input
   > or Search button — `keywordSearchSupported = false` on the
   > `ListManagementSearchAdapter`. Selecting a list row in the filter
   > tree IS the search trigger. Step 4 in the user's test plan refers to
   > this filter-tree selection action.

9. **(UI — Step 5)** Click the first (and only) row in `#resultsGrid` via
   `FavoritesTabPage.selectFirstResult()`. The POM waits for the DevExtreme
   LoadPanel overlay to detach and the Takeoff button (`#buttonAddItem`)
   to become enabled.

10. **(UI — Step 5)** Click **Takeoff** via `FavoritesTabPage.clickTakeoff()`.
    The `<mep-assembly-takeoff-panel>` opens (same panel as HON-38340 /
    HON-38428; verified at
    `libs/hcui/takeoff/favorites/feature/src/lib/container/`
    `favorite-takeoff-search.component.ts:48-67`, `source === "Assemblies"`
    arm). Assert URL still matches `/graphical-takeoff|drawings` — the
    Takeoff click on a canvas route must NOT navigate away.

11. **(UI)** Call `canvas.waitForReady()` to gate on `#canvasContainer`
    visible and the toolbar shedding `.toolbar-disabled` (drawing background
    loaded and scale calibrated). Must be called before any annotation.

12. **(UI — Step 6)** Call `canvas.placeCountAnnotations(COUNT_PLACED)` to
    place `COUNT_PLACED` (3) count-circle annotations on the Fabric.js upper
    canvas via native `page.mouse` events. Uses the
    `#foreground-canvas-container canvas.upper-canvas` bounding box so
    annotations land on the drawing area regardless of toolbar height
    differences between dev/stage builds.

13. **(UI — Step 6, Commit)** Call `canvas.commitViaContextMenu()` to
    right-click at the last annotation position, open the DX context menu,
    and native-click `#commitRunMenuItem`. No orchestrator response listener
    is registered — the 202 body is always `{}` (async saga) and IDs are
    resolved exclusively via the audit trail API in Step 16 (see Known
    constraints).

14. **(UI — Step 7, Stage 1)** Open the Audit Trail tab. Poll via
    `expect.poll(() => auditTrail.itemDescriptionCells.count())` ≥
    `rowCountBefore + 1` within 120 s to confirm at least one new row
    has appeared.

15. **(UI — Step 7, Stage 2)** Locate the target row via
    `findParentRowIndex()` — scan DOM rows newest-to-oldest for the
    four-field fingerprint:
    - `itemDescription` normalized === `ASSEMBLY_NAME`
    - `catalog` normalized === `"Trimble Assemblies"`
    - `count` === `COUNT_PLACED` (3)
    - `drawingId` normalized !== `""` AND !== `"No drawing"`

    Poll within 60 s. The newest-first scan ensures that orphaned rows
    from prior interrupted runs (sharing the same description) do not
    match the current run's row.

16. **(UI — Step 7)** Assert the located parent row's `drawingId` cell:

    | Column      | Expected value                                                         | Why                                                                                            |
    | ----------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
    | `drawingId` | equals `sharedDrawingTakeoffEstimate.drawingName` (not `"No drawing"`) | Drawing-backed takeoff; confirms graphical context is preserved through the Favorites tab path |

    `origin`, `length`, and `count` are **not** separately asserted — the
    four-field fingerprint in Step 15 already locks onto the correct row
    via `count === COUNT_PLACED` and `drawingId ≠ "No drawing"`. The
    `drawingId` cell assertion confirms the exact drawing name rather than
    just its non-empty presence.

17. **(API — Step 8, ID resolution)** Call
    `estimatesApi.getAuditTrailItems(estimateId)` and scan newest-first
    for a row matching `itemDescription === ASSEMBLY_NAME` +
    `assemblyCount === COUNT_PLACED` + `drawingId !== ""` to resolve
    `createdLineItemId` and `createdAnnotationGroupId`. This is the
    **primary** resolution path (not a fallback) — no orchestrator response
    listener is registered. Throw if no matching row is found.

18. **(API — Step 8)** Delete the estimate line item via
    `estimatesApi.deleteLineItems(estimateId, [createdLineItemId],`
    `[createdAnnotationGroupId])`. The orchestrator's delete saga handles
    cascade for already-deleted ids, so passing the full set is safe even
    if the parent's delete cascades server-side. Clear `createdLineItemId`
    and `createdAnnotationGroupId` to prevent double-delete in `afterEach`.

**Expected outcomes**

- Audit-trail grid gains at least one new row within 120 s.
- A row matching the four-field fingerprint (`itemDescription` =
  `'1 1/2" PVC in Slab - 3 #1 THHN Copper'`, `catalog` =
  `"Trimble Assemblies"`, `count` = `COUNT_PLACED` (3), `drawingId` ≠
  `"No drawing"`) is located in the grid.
- The new row's `drawingId` equals `sharedDrawingTakeoffEstimate.drawingName`
  — confirms the graphical context is preserved through the Favorites tab
  path.
- `createdLineItemId` is resolved from the audit trail API scan.
- `estimatesApi.deleteLineItems` succeeds and `createdLineItemId` is cleared.

**Cleanup (afterEach)**

Two independent `try/catch` blocks, executed in creation order:

1. If `createdLineItemId` is still set (test failed before Step 18):
   `estimatesApi.deleteLineItems(estimateId, [createdLineItemId],`
   `[createdAnnotationGroupId])`. Both ids are cleared unconditionally
   afterwards to prevent double-delete.

2. If `favoriteListIdForCleanup` is set:
   `favoritesApi.deleteList(favoriteListIdForCleanup)` — targeted delete
   of ONLY the list this test created, NOT a blanket sweep. The
   `beforeEach` prefix-scoped reset already handles residues from crashed
   prior runs.

**Worker teardown**

`sharedDrawingTakeoffEstimate` persists across runs (no teardown). The
drawing, project, and estimate are shared across the entire worker session.

## Fixtures used

| Fixture                        | Scope  | Purpose                                                                                                                                   |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `sharedDrawingTakeoffEstimate` | worker | Reads persistent drawing-bearing Project + Estimate + Drawing + Scale from env config; validates ids present and drawing scale calibrated |
| `estimatesApi`                 | test   | `getAuditTrailItems`, `deleteLineItems`                                                                                                   |
| `favoritesApi`                 | test   | `deleteRunCreatedListsForCurrentUser`, `createList`, `addAssemblyByDescription`, `deleteList`                                             |
| `page`                         | worker | Shared live page with NgRx state preserved (see `loggedInPage` rationale)                                                                 |

## Non-goals

- **Multi-region support.** The Topaz catalog search is hardcoded to
  `Continent: NA` + `TradeDiscipline: Electrical`. UK Mechanical / UK
  Electrical estimates require a separate filter-set rewrite and matching
  catalog entries.
- **Assembly detail child-row verification.** The graphical orchestrator
  returns 202 with an async saga; child rows in the audit trail master-detail
  grid may not materialise within a deterministic poll window. A follow-up
  ticket should cover full child-row parity verification (same pattern as
  HON-38428 Step 7b) once the saga response contract is confirmed stable
  for drawing-backed assembly line items.
- **Multiple annotation sequences.** (3) count points and length polylines are placed.
- **WBS-aware audit-trail verification.** Same stop-gap as HON-38344 /
  HON-38417 / HON-38503.

## Known constraints

- **Orchestrator response not intercepted** — the `POST /assembly-line-item`
  saga is fully async and returns `{}`. Registering a `waitForResponse`
  listener was a prior source of `TimeoutError`. `createdLineItemId` is
  always resolved via the audit trail API scan (Step 17); there is no
  inline id extraction from the POST body.
- **`#assemblyTakeoffPanel` CSS-hidden after canvas commit** — the panel is
  present in the DOM throughout and IS briefly visible before the commit fires
  (while `clickTakeoff()` → `expectVisible()` resolves). After the canvas
  commit the panel becomes CSS-hidden; do NOT wait for `state: "visible"`
  post-commit. (Verified and documented in repo memory `graphical-takeoff-assembly.md`.)
- **Native pointer events required for canvas interactions** — use
  `page.mouse.click(x, y)` (full pointer event sequence) for canvas
  annotations and the DX context-menu Commit item. `element.click({ force: true })`
  dispatches only a synthetic click event and silently fails against the
  Fabric.js canvas and DevExtreme context menus.
- **Shared estimate accumulates orphaned rows** — prior interrupted runs
  leave audit trail rows. `findParentRowIndex` scans newest-to-oldest to
  always target THIS run's row. The delta-count assertion
  (`rowCount ≥ rowCountBefore + 1`) proves a new row was added regardless
  of prior history.
- **Canvas toolbar gate** — annotations placed before the canvas toolbar
  exits `toolbar-disabled` silently fail (the scale has not loaded yet
  and coordinate systems are not initialised). Always wait for
  `.canvas-toolbar-controls:not(.toolbar-disabled)` before any canvas
  interaction.
- **Audit trail API shape** — `catalog` is `"Assemblies"` in the API
  (the grid column template maps this to "Trimble Assemblies" in the UI).
  `assemblyCount` is the field for the count column; `drawingId` is the
  raw drawing identifier (not the display name). Array is returned
  newest-first.
