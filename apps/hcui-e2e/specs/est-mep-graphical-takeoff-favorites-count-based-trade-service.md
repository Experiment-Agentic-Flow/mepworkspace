# EstMep — Graphical Favourites Count-Based Trade Service Takeoff

## Application overview

HCUI's Estimate detail page (`/graphical-takeoff`) opens when a user
double-clicks a **drawing-bearing** Estimate from the All Estimates grid.
This scenario enters via the **Favourites** tab (`#favoritesTakeoff`) and
takes off a **count-based Trade Service catalog item** that was pinned into
a user-owned Favourites list via API before the UI flow starts.

### Why Favourites tab + Trade Service (graphical canvas)

| Spec                                                                | Provider               | Tab                              | Canvas            |
| ------------------------------------------------------------------- | ---------------------- | -------------------------------- | ----------------- |
| `estimate-trade-service-item-takeoff.spec.ts`                       | Trade Service          | Items                            | No (panel commit) |
| `graphical-trade-service-takeoff.spec.ts`                           | Trade Service          | Items (Library)                  | Yes               |
| `trimble-recommendations-drilldown-takeoff.spec.ts`                 | Trade Service (seeded) | Favourites                       | No                |
| **`graphical-favorites-count-based-trade-service-takeoff.spec.ts`** | **Trade Service**      | **Favourites (user-owned list)** | **Yes**           |

The distinguishing combination is routing a Trade Service item pinned inside a
**user-created** Favourites list through the graphical canvas flow, exercising:

1. `Favorites.addTradeServiceItemById` — a new API method that pins an existing
   Trade Service catalog item into a Favourites list using `source: "TradeService"`
   and `sourceIdentifier: <tradeServiceItemId>`. The item ID is resolved by
   searching the Trade Service catalog API before creating the list entry.
2. `FavoritesTabPage.clickTakeoffAsLibraryItem()` — the non-assembly Takeoff
   path that opens `<mep-library-takeoff-panel>`. The same switch arm as the
   Custom Library Favourites spec (`est-mep-graphical-favorites-custom-library-takeoff.md`).
3. The LibraryTakeoffPanel's measure-type dropdown on a canvas surface — the
   dropdown selects "Count Based" but the actual count is driven by the number
   of left-click canvas annotations, NOT by a panel input field.

### Favourite list shape (user-created)

```
Favourites list  (categories: ["Estimating:Favorites", <region>])
└── Item  (POST /contentlist/lists/{listId}/items)
         source: "TopazComponent"
         sourceIdentifier: <componentId>
```

The `sourceIdentifier` must be the Topaz Component catalog's `componentId`
for the Trade Service item (resolved by the Topaz Component catalog search
API before the list item is POSTed). This mirrors the assembly path in
`Favorites.addAssemblyByDescription` where the Topaz `assemblyId` is
fetched before the list item POST.

### Backend flow

#### API setup (beforeEach)

| Step | Call                                                                | Captures                                    |
| ---- | ------------------------------------------------------------------- | ------------------------------------------- |
| 0    | `favoritesApi.deleteRunCreatedListsForCurrentUser()`                | —                                           |
| 1a   | `favoritesApi.createList("FavouriteList-<runId>")`                  | `favoriteListId`, `favoriteListDescription` |
| 1b   | `favoritesApi.addTradeServiceItemById(favoriteListId, SEARCH_TERM)` | `favoriteItemId`                            |

- **Step 0** (`deleteRunCreatedListsForCurrentUser`) is a prefix-scoped
  sweep that removes any `"FavouriteList-"` lists left over from a prior
  crashed run. The 4-char minimum-prefix guard in `deleteRunCreatedListsForCurrentUser`
  prevents accidental empty or single-char passes.
- **Step 1a** creates a fresh Favourites list named
  `"FavouriteList-<runId>"` so every run has its own isolated list and
  there is no collision with sibling runs.
- **Step 1b** calls `favoritesApi.addTradeServiceItemById`, which
  internally:
  1. Searches the Topaz Component catalog for the item matching `SEARCH_TERM`
     to resolve its `componentId`.
  2. POSTs to `POST /contentlist/lists/{listId}/items`
     with `{ description: SEARCH_TERM, sourceIdentifier: componentId, source: "TopazComponent",
itemProps: { measureType: "count" } }`.
  3. Returns the created `IFavoriteListItem` (captures `favoriteItemId` for
     teardown).

#### `favoritesApi.addTradeServiceItemById` — implemented in `src/apis/favorites/favorites.ts`

Contract:

```typescript
async addTradeServiceItemById(
  favoriteListId: string,
  description: string,
  measureType: "count" | "length" = "count"
): Promise<IFavoriteListItem>
```

- **Step 1** — Search the Topaz Component catalog API to resolve the
  item's `componentId` (`sourceIdentifier`).
- **Step 2** — POST the item to the favourites list with
  `{ description, sourceIdentifier: componentId, source: "TopazComponent", itemProps: { measureType } }`.
  The `source` value `"TopazComponent"` is the `Catalog.TopazComponent` enum
  value — this is what the Favourites takeoff adapter uses internally to
  resolve the item via `TrimbleLibraryContentProvider` without requiring a
  prior Library Tab search. Use a string literal in the API client body
  (not an import from the trade-service package) to keep the Favorites API
  client module-independent.

#### Orchestrator endpoint (canvas commit)

```
POST /takeofforchestrators/takeofforchestrator/component-line-items
```

Returns `202 Accepted`. Body typically contains `{ id, annotationGroupId }`.
This is the same endpoint as the Custom Library graphical canvas flow
(`est-mep-graphical-favorites-custom-library-takeoff.md` / HON-38503).

## Test scenarios

### 1. Favourites Tab — count-based Trade Service canvas takeoff

**Spec:** `src/tests/est-mep/graphical-favorites-count-based-trade-service-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/drawing-seed.spec.ts`

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` — persistent
drawing-bearing Project + Estimate + Drawing + Scale provisioned once per
environment by `drawing-seed.spec.ts`.

### Constants used in the test

| Constant      | Value      | Role                                                                                                                                          |
| ------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `SEARCH_TERM` | `"TP7102"` | Trade Service catalog query that yields a single deterministic count-based item. Same term used by `graphical-trade-service-takeoff.spec.ts`. |
| Target Count  | `2`        | Number of distinct left-click canvas annotations.                                                                                             |
| Target Length | `0`        | Expected length (count-based items have no length dimension).                                                                                 |

### Pre-conditions

- `sharedDrawingTakeoffEstimate` must be resolvable (ids present in the
  active env JSON under `SharedDrawingTakeoffEstimateId` /
  `SharedDrawingTakeoffProjectId`). If not, run `drawing-seed.spec.ts`
  first and paste the printed ids into the env JSON.
- The test user's Trimble Identity account must have the two
  platform-seeded "Trimble Recommendations" roots in the Favourites tree
  so `FavoritesTabPage.expectVisible()` does not time out.
- The Trade Service catalog is region-gated (North American Electrical
  configuration). The test user must be in a region where Trade Service
  items are available.

### Steps

1. **(API, beforeEach — Step 0)** `favoritesApi.deleteRunCreatedListsForCurrentUser()`
   — clear residual `"FavouriteList-"` lists from prior failed runs.

2. **(API, beforeEach — Step 1a)** `favoritesApi.createList("FavouriteList-<runId>")`
   — captures `favoriteListId` and `favoriteListDescription`. The unique
   `runId` suffix prevents name collisions when CI re-runs the spec before
   teardown of a prior attempt.

3. **(API, beforeEach — Step 1b)** `favoritesApi.addTradeServiceItemById(favoriteListId, SEARCH_TERM)`
   — resolves the Trade Service catalog item ID for `"TP7102"` and pins
   it into the Favourites list. Captures `favoriteItemId` for teardown.

4. **(UI — Step 3)** Navigate to `/all-estimates`. Wait for the estimate
   row whose name matches `sharedDrawingTakeoffEstimate.estimateName`.
   Double-click the row to enter the graphical takeoff surface. Assert the
   resulting URL matches `/graphical-takeoff|drawings/` within 60 s.

5. Capture `rowCountBefore` by reading `auditTrail.itemDescriptionCells.count()`
   as a baseline before any takeoff action. The shared estimate may carry
   rows from prior (already-cleaned) runs or from other workers if the
   audit trail is not fully drained; the delta assertion in Step 12 is
   resilient to pre-existing rows.

6. **(UI — Step 3)** `estimatePage.openFavouritesTab()` → `FavoritesTabPage`.
   `favouritesTab.expectVisible()` waits for the filter tree to render at
   least one row before proceeding.

7. **(UI — Step 4)** `favouritesTab.selectFavoriteList("FavouriteList-<runId>")`
   — click the row in the left-side `#categoryTreeList` whose visible text
   matches the Favourites list name (anchored regex). Waits for the
   `#begin-your-search` placeholder to hide and at least one result row to
   appear in `#resultsGrid`.

8. **(UI — Step 5)** `favouritesTab.selectFirstResult()` — click the first
   row in `#resultsGrid`. Waits for the Takeoff button (`#buttonAddItem`)
   to become enabled.

9. **(UI — Step 6 — pre-flight)** Register `page.waitForResponse` for
   `POST /takeofforchestrators/takeofforchestrator/component-line-items`
   **after** placing canvas annotations and **before** the Commit click
   (HON-38228 race-prevention: the listener must be in place before the
   click that triggers the POST — annotations alone do not fire the
   orchestrator).

10. **(UI — Step 6a)** `favouritesTab.clickTakeoffAsLibraryItem()` — clicks
    `#buttonAddItem`. Returns a `LibraryTakeoffPanelPage` handle. Assert the
    URL still matches the graphical takeoff surface.

11. **(UI — Step 6b)** `takeoffPanel.ensureCountBasedMeasure()` — confirm /
    select "Count Based" in the measure-type dropdown inside the Library
    Takeoff panel. The Trade Service item is count-based, so the dropdown
    should already show "Count Based"; this step explicitly guarantees it.

12. **(UI — Step 6c)** `canvas.waitForReady()` — waits for
    `#canvasContainer` to be visible. `canvas.waitForCountTool()` — asserts
    that `.canvas-toolbar-controls` has lost its `.toolbar-disabled` class
    (confirms the drawing asset has hydrated and annotation bindings are
    active).

13. **(UI — Step 6d)** `canvas.placeCountAnnotations(2)` — fires two
    distinct left-click events inside the canvas bounding box at safe offsets
    (`+100 px` / `+150 px`) using `page.mouse.click(x, y)` (native pointer
    sequence required — see the [Graphical Takeoff Foundation FAQ](./est-mep-graphical-takeoff-foundation-faq.md)).
    Each click places one count-circle node, mapping to **Count = 2**.

14. **(UI — Step 6e — Commit)** `Promise.all([orchestratorResponsePromise, canvas.commitViaContextMenu()])`
    — concurrent guard satisfying the HON-38228 architectural requirement:
    - `canvas.commitViaContextMenu()` triggers a native right-click at the
      last annotation coordinate to open the DevExtreme context menu, then
      fires a full pointer sequence (`page.mouse.click`) on `#commitRunMenuItem`
      (NOT `element.click({ force: true })` — see [repo memory](../memories/repo/graphical-takeoff-assembly.md)).
    - `orchestratorResponsePromise` resolves when the network response for
      the orchestrator POST arrives.

15. Assert `orchResp.ok()` (non-2xx throws immediately). Parse body for
    `id` (→ `createdLineItemId`) and `annotationGroupId`
    (→ `createdAnnotationGroupId`). If the body is empty or these fields are
    absent, fall back to `estimatesApi.getAuditTrailItems(estimateId)` to
    scan for the newly created row and extract the ids from there.

16. **(UI — Step 7)** `estimatePage.openAuditTrailTab()` — reopens the Audit
    Trail tab (the Favourites tab was the active right-panel tab during takeoff).
    Then `expect.poll(() => auditTrail.itemDescriptionCells.count())` resolves
    to `≥ rowCountBefore + 1` within 60 s. This confirms at least one new row
    has appeared in the Audit Trail grid.

17. **(UI — Step 7, Stage 2)** `expect.poll(() => findTargetRowIndex(auditTrail, COUNT_PLACED))`
    resolves to `≥ 0` within 60 s. Match criteria (all values via
    `normalizeCellText`):
    - `catalog === "Trade Service"`
    - `drawingId !== ""` AND `!== "No drawing"`
    - `count === COUNT_PLACED` (`2`)
    - `Math.abs(length) < 0.005` (count-based; grid renders length as empty)

18. Assert the matched row's `drawingId` cell (normalized) contains
    `sharedDrawingTakeoffEstimate.drawingName` — confirming the canvas
    annotation was linked to the correct drawing asset.

### Expected outcomes

- **Orchestrator**: The `POST /takeofforchestrators/takeofforchestrator/component-line-items`
  returns `202 Accepted` with a non-empty `id` in the body.
- **Audit Trail — Stage 1**: The total row count increases by at least 1
  within 60 s.
- **Audit Trail — Stage 2**: The new row's `catalog` cell equals
  `"Trade Service"`, its `count` equals `2`, its `length` is effectively `0`,
  and its `drawingId` cell contains the shared drawing's name (not
  `"No drawing"`).

### Cleanup (afterEach — Step 8)

Two independent `try/catch` blocks, executed in reverse creation order so a
failure in the first block does not skip the second:

1. `estimatesApi.deleteLineItems(estimateId, [createdLineItemId], [createdAnnotationGroupId])`
   — removes the line item and its canvas annotation group from the shared
   estimate. Uses the orchestrator's cascade-delete saga
   (`POST /takeofforchestrators/takeofforchestrator/delete`) through the
   existing `Estimates.deleteLineItems` wrapper so both the estimate row
   and the drawing annotation are wiped atomically.
2. `favoritesApi.deleteList(favoriteListId)` — targeted deletion of the
   single run-scoped list. Cascades to the pinned Trade Service item (the
   backend's List Management DELETE is a cascade). Not a full sweep (that
   would use `deleteRunCreatedListsForCurrentUser` and is intentionally
   reserved for the beforeEach pre-test reset only).

### Worker teardown

`sharedDrawingTakeoffEstimate` persists across runs (no teardown).

## Non-goals for this test

- **Length-based Trade Service items via Favourites.** A follow-up ticket.
- **Trade Service items across multiple Favourites lists.** Separate ticket.
- **Drilldown through the "Trimble Recommendations" seeded tree.** Covered
  by `est-mep-trimble-recommendations-drilldown-takeoff.md` (HON-38431).
- **Validating Extended Cost Columns.** `netPrice`, `priceTotal`,
  `laborTotal`, `discountMultiplier` are excluded to avoid localization
  formatting anomalies and high-precision rounding mismatches.
- **WBS-aware audit-trail verification.** Same stop-gap as HON-38344 /
  HON-38417 / HON-38503.

## Notes for reviewers

- `Favorites.addTradeServiceItemById` uses `source: "TopazComponent"` (not
  `"TradeService"`) in the favourites list-item POST body. The Favourites
  takeoff adapter resolves items via `TrimbleLibraryContentProvider`
  (`providerKey: "TopazComponent"`) so pinning with `source: "TopazComponent"`
  allows the takeoff to resolve the item without a prior Library Tab search.
  Use a string literal in the API client body (not an import from the
  trade-service package) to keep the Favorites API client module-independent.
- The canvas commit path (`commitViaContextMenu`) is identical to the
  Custom Library graphical canvas spec. Do NOT use `element.click({ force: true })`
  on `#commitRunMenuItem` — DevExtreme needs the full native pointer event
  sequence; see the [Graphical Takeoff Foundation FAQ](./est-mep-graphical-takeoff-foundation-faq.md).
- `#assemblyTakeoffPanel` is present in the DOM throughout the graphical
  takeoff route (hidden via CSS) but never becomes CSS-visible after commit.
  Do NOT assert its visibility post-commit.
- The orchestrator `202` body may arrive empty. Parse defensively; the
  `afterEach` fallback (`estimatesApi.deleteLineItems`) operates on the
  shared estimate as a cascade and will clean up even if `createdLineItemId`
  is undefined.
