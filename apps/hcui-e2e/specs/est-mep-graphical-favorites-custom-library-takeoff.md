# EstMep — Graphical Favorites Custom Library Takeoff

## Application overview

HCUI's Estimate detail page (`/graphical-takeoff`) opens when a user
double-clicks a **drawing-bearing** Estimate from the All Estimates grid.
This scenario enters via the **Favourites** tab (`#favoritesTakeoff`) and
takes off a **count-based Custom Library item** that was pinned into a
Favourites list via API before the UI flow starts.

### Why Favourites tab + Custom Library (not Items tab)

HON-38417 and HON-38503 each cover one half of this path separately:

| Spec                                                | Provider           | Tab            | Canvas            |
| --------------------------------------------------- | ------------------ | -------------- | ----------------- |
| `estimate-custom-library-item-takeoff.spec.ts`      | Custom Library     | Items          | No (panel commit) |
| `graphical-custom-library-takeoff.spec.ts`          | Custom Library     | Items          | Yes               |
| `favorites-assembly-takeoff.spec.ts`                | Trimble Assemblies | Favourites     | No                |
| **`graphical-favorites-custom-library-takeoff.ts`** | **Custom Library** | **Favourites** | **Yes**           |

The distinguishing combination is routing a Custom Library item through the
Favourites tab on a drawing-bearing estimate, exercising:

1. `Favorites.addCustomLibraryItemById` — new API method that pins an existing
   Custom Library item into a Favourites list using `source: "ItemLibrary"` and
   `sourceIdentifier: <itemId>` without any Topaz catalog search.
2. `FavoritesTabPage.clickTakeoffAsLibraryItem()` — the non-assembly Takeoff
   path that opens `<mep-library-takeoff-panel>`. Verified against
   `libs/hcui/takeoff/favorites/feature/src/lib/container/`
   `favorite-takeoff-search.component.ts:48-67` (the `default` switch arm).
3. The LibraryTakeoffPanel's measure-type dropdown on a canvas surface — the
   dropdown selects Count Based but the actual count is driven by the number
   of left-click canvas annotations, NOT by a panel input field.

### Custom Library hierarchy (recap from HON-38417)

```
Custom Library (category: Estimating:ItemLibrary)
└── ItemList  (POST /contentlistmanager/contentlist/lists)
    └── Item  (POST /contentlistmanager/contentlist/lists/{listId}/items)
```

A **Favourites list** (category: `[Estimating:Favorites, <region>]`) stores
references to catalog items via `sourceIdentifier`. Pinning a Custom Library
item to a Favourites list stores the item id so the Favourites tab can
resolve and display it via the List Management service at search time.

### Backend flow

#### API setup (beforeEach)

| Step | Call                                                                     | Captures                 |
| ---- | ------------------------------------------------------------------------ | ------------------------ |
| 0a   | `customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-")`           | —                        |
| 0b   | `customLibrariesApi.createCountBasedCustomLibrary(name, { ... })`        | `clList.id`, `clItem.id` |
| 1a   | `favoritesApi.deleteRunCreatedListsForCurrentUser()`                     | —                        |
| 1b   | `favoritesApi.createList("FavouriteList-<runId>")`                       | `favoriteListId`         |
| 1c   | `favoritesApi.addCustomLibraryItemById(favoriteListId, clItem.id, name)` | —                        |

The Custom Library name and Favourites list description share the same `runId`
suffix so CI logs are easy to correlate without colliding on identical strings.

#### Orchestrator endpoint

```
POST /takeofforchestrators/takeofforchestrator/component-line-items
```

Canvas-orchestrator path (same as `graphical-custom-library-takeoff.spec.ts`).
Returns 202 Accepted with a body that typically includes `id` and
`annotationGroupId`.

## Test scenarios

### 1. Favourites Tab — count-based Custom Library canvas takeoff

**Spec:** `src/tests/est-mep/graphical-favorites-custom-library-takeoff.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts`

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` — persistent
drawing-bearing Project + Estimate + Drawing + Scale provisioned once per
environment by `drawing-seed.spec.ts`.

**Pre-conditions**

- `sharedDrawingTakeoffEstimate` must be resolvable (ids present in env JSON
  under `SharedDrawingTakeoffEstimateId` / `SharedDrawingTakeoffProjectId`).
- The test user's account must have at least the two platform-seeded
  "Trimble Recommendations" rows in the Favourites tree so
  `FavoritesTabPage.expectVisible()` does not time out.
- The Custom Library provider is universal (no region / industry gate).

**Steps**

0. **(API, beforeEach — Step 0a)** `customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-")`
   — clear artefacts from prior failed runs. The 4-char minimum-prefix guard
   rejects accidental empty / single-char passes.

1. **(API, beforeEach — Step 0b)** `customLibrariesApi.createCountBasedCustomLibrary(name, overrides)`
   where `name = "E2E-CustomLibrary-<runId>"`. Overrides: `catalogNumber`,
   `size: "1/2 in"`, `unitPrice: 25.5`, `netPrice: 25.5`, `laborHours: 0.5`.
   Captures `clList.id` and `clItem.id`.

2. **(API, beforeEach — Step 1a)** `favoritesApi.deleteRunCreatedListsForCurrentUser()`
   — prefix-scoped reset of `"FavouriteList-"` lists (same pattern as
   HON-38428). Performed in `beforeEach` so each test is self-healing.

3. **(API, beforeEach — Step 1b)** `favoritesApi.createList("FavouriteList-<runId>")`
   — captures `favoriteListId` and `favoriteListDescription` (the exact
   string the UI tree-picker step needs).

4. **(API, beforeEach — Step 1c)** `favoritesApi.addCustomLibraryItemById(favoriteListId, clItem.id, name)`
   — pins the Custom Library item into the Favourites list.

5. **(UI — Step 3)** Navigate to `/all-estimates`, wait for the estimate row,
   double-click → `/graphical-takeoff`. Assert URL matches
   `/graphical-takeoff|drawings` within 60 s.

6. Capture `rowCountBefore` from the Audit Trail tab (Stage-1 polling baseline).

7. **(UI — Step 4)** `estimatePage.openFavouritesTab()` → `FavoritesTabPage`.
   `expectVisible` waits for the list-picker tree to render at least one row.

8. **(UI — Step 5a)** `favouritesTab.selectFavoriteList("FavouriteList-<runId>")`
   — anchored-regex tree click; waits for `#begin-your-search` to hide and
   at least one result row to appear.

9. **(UI — Step 5b)** `favouritesTab.selectFirstResult()` — click the first
   row in the results grid; waits for the Takeoff button to be enabled.

10. **(UI — Step 6a)** Register `page.waitForResponse` listener for
    `POST /takeofforchestrators/takeofforchestrator/component-line-items`
    **before** any click (HON-38228 race-prevention).

11. **(UI — Step 6b)** `favouritesTab.clickTakeoffAsLibraryItem()` → opens
    `LibraryTakeoffPanelPage`. Assert URL still matches canvas surface.

12. **(UI — Step 6c)** `takeoffPanel.ensureCountBasedMeasure()` — confirm /
    select "Count Based" in the measure-type dropdown.

13. **(UI — Step 6d–e)** `canvas.waitForReady()` + `canvas.waitForCountTool()`.

14. **(UI — Step 6f)** `canvas.placeCountAnnotations(2)` — two left-click
    annotations at unique coordinates.

15. **(UI — Step 6g)** `Promise.all([orchestratorResponsePromise, canvas.commitViaContextMenu()])`
    — concurrent guard satisfying the HON-38228 architectural requirement.

16. Assert `orchResp.ok()` (202). Parse body for `id` and `annotationGroupId`.

17. **(UI — Step 7, Stage 1)** `expect.poll(() => auditTrail.itemDescriptionCells.count())`
    ≥ `rowCountBefore + 1` within 60 s.

18. **(UI — Step 7, Stage 2)** `expect.poll(() => findTargetRowIndex(auditTrail, customLibraryName))`
    ≥ 0 within 60 s. Match criteria (all values via `normalizeCellText`):
    - `catalog === "Custom Library"`
    - `itemDescription === customLibraryName`
    - `drawingId !== ""` AND `!== "No drawing"`
    - `count === 2`
    - `Math.abs(length) < 0.005`

19. Assert drawingId cell (normalized) contains
    `sharedDrawingTakeoffEstimate.drawingName`.

**Expected outcomes**

- Orchestrator POST returns 202 with a non-empty `id`.
- Audit-trail grid gains at least one new row within 60 s.
- The new row's `catalog` cell (normalized) equals `"Custom Library"`.
- The new row's `itemDescription` cell (normalized) equals `"E2E-CustomLibrary-<runId>"`.
- The new row's `drawingId` cell (normalized) equals the shared drawing's name (not `"No drawing"`).
- The new row's `count` equals `2` (two canvas annotations).
- The new row's `length` is effectively `0` (count-based; grid renders as empty).

**Cleanup (afterEach — Step 8)**

Three independent `try/catch` blocks in creation order:

1. `estimatesApi.deleteLineItems(estimateId, [lineItemId], [annotationGroupId])`.
2. `favoritesApi.deleteList(favoriteListId)` — targeted, not a full sweep.
3. `customLibrariesApi.deleteList(customLibraryListId)` — cascades to the item.

**Worker teardown**

`sharedDrawingTakeoffEstimate` persists across runs (no teardown).

## Non-goals

- **Length-based Custom Library items via Favourites.** A follow-up ticket.
- **Custom Library items across multiple Favourites lists.** Separate ticket.
- **WBS-aware audit-trail verification.** Same stop-gap as HON-38344 / HON-38417 / HON-38503.

## Notes for reviewers

- `Favorites.addCustomLibraryItemById` is the key new API method — `source: "ItemLibrary"`
  is used as a string literal (not imported from `CustomLibraries`) to keep
  the two API clients module-independent. The value is a stable protocol constant
  (verified against `libs/data-models/estimate-models/src/lib/models/catalog.ts`).
- `findTargetRowIndex` in the spec adds `itemDescription === expectedItemDescription`
  to the five-field fingerprint — prevents false matches from orphaned rows that
  share the same catalog / drawingId / count signature from a prior failed run.
- Prefix isolation: `"E2E-CustomLibrary-"` and `"FavouriteList-"` are not a
  `startsWith`-prefix of each other in either direction, so the two cleanup sweeps
  are fully independent and cannot interfere with each other.
