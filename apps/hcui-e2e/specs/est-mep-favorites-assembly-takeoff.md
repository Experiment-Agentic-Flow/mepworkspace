# EstMep - Favourites Tab Assembly Takeoff (UI) Test Plan

Jira: HON-38428

## Application overview

HCUI's Estimate detail page (`/estimate-takeoff`) opens when a user
double-clicks an Estimate row from the All Estimates grid
(`/all-estimates`) or from a project's Estimates list. The page exposes
a left sidebar of takeoff sources; HON-38428 enters via the
**Favourites** tab (`#favoritesTakeoff`) — a list-picker surface that
surfaces the user's pre-curated favourites lists and lets them take
off any catalog item (Trimble Assembly, Trimble Library, Custom
Library, etc.) without re-searching the originating provider.

The Favourites tab is structurally different from the **Items**
(HON-38344 / HON-38417) and **Assemblies** (HON-38340) tabs:

| Tab            | Surface shape                                       | Search input?                             | Filter tree?                                |
| -------------- | --------------------------------------------------- | ----------------------------------------- | ------------------------------------------- |
| Items          | Catalog search (per provider)                       | Yes (`#contentSearchInput`)               | No (search-only)                            |
| Assemblies     | Catalog search + drilldown tree                     | Yes                                       | Yes (HON-38420)                             |
| **Favourites** | **List-picker on the left, item grid on the right** | **No — `keywordSearchSupported = false`** | **Yes — the favourites tree IS the picker** |

Verified at
`libs/shared/content/unified-search/feature/src/lib/container/`
`content-search/content-search.component.ts:69-75` —
`showSearchPanel$` and `showSearchFilterPanel$` map to the active
adapter's capability flags. The favourites provider's
`ListManagementSearchAdapter` sets `keywordSearchSupported = false`
and `filterCategoriesSupported = true`, so the unified-search
container hides the search panel entirely and renders the filter
tree as a list-picker over the user's favourite lists.

UI surface used by this test:

- **Favourites tab content** (`#favoritesTakeoffContainer`) — outer
  container rendered by the takeoff-container-switcher when
  `containerType === Favorites`. Wraps the unified content-search
  component (`<mep-content-search>`).
  - **Filter tree host** (`#categoryFilters` → `#categoryTreeList`) —
    DevExtreme `<dx-tree-list>` rendering the user's favourite lists
    plus the platform-seeded "Trimble Recommendations - Electrical"
    and "Trimble Recommendations - Mechanical" rows.
    - Rows: `.dx-treelist-rowsview .dx-data-row` (scoped to skip
      header rows AND `.dx-freespace-row` viewport-flushers).
    - Cell template: `selectedListCheckMarkCellTemplate` at
      `libs/shared/content/unified-search/ui/src/lib/`
      `default-components/search-filter-tree/`
      `search-filter-tree.component.html:38-54`. The cell wraps the
      visible `{{ cell.data.filterHeading }}` text in two nested
      `<div>`s (outer for the highlighting ngClass, inner for the
      text interpolation). The POM matches the row by an
      **anchored-regex** `hasText` (`/^\s*<escaped>\s*$/`) rather
      than `getByText(..., { exact: true })` because the nested-div
      wrapper structure made the latter resolve zero matches
      against the live DOM.
    - The selected-row check icon (`.ticons.ticons-check`) sets
      `[attr.data-test-description]="cell.data.filterHeading"`, but
      ONLY after the row has been selected, so it cannot be used to
      find a row pre-click. The unselected sibling
      `manage-content-list` tree (My Content → Favorite Lists) DOES
      stamp the attribute on every cell, but that surface is NOT
      the takeoff tab.
  - **Results grid** (`#resultsGrid`) — DevExtreme grid rendering the
    items inside the picked list. Rows are `.dx-data-row`; a single
    click on a data cell selects the row.
  - **"Select a List" placeholder** (`#begin-your-search`) — visible
    until a list is picked from the tree. The POM asserts this is
    HIDDEN after the click as a structural gate against landing on a
    non-leaf row.
  - **Takeoff button** (`#buttonAddItem`) — the action-panel's primary
    button; visible label is "Takeoff" via the
    `coreTakeoffFeature.takeoffSearch.addTakeoffButton` translation.
    Disabled until a result row is selected
    (`enableAddSearchItemButton$`).

- **Assembly takeoff side panel** (`<mep-assembly-takeoff-panel>`,
  `#assemblyTakeoffPanel`) — the SAME panel the Assemblies tab opens.
  Verified at `libs/hcui/takeoff/favorites/feature/src/lib/container/`
  `favorite-takeoff-search.component.ts:48-67`: when the picked
  favourite's `source === "Assemblies"` (or `"AssemblyLibrary"`), the
  favourites takeoff routes through the same `<mep-assembly-takeoff-panel>`
  - `AssemblyTakeoffFacade.takeoffAssembly(catalog, itemId)` chain.
    The POM therefore reuses `AssemblyTakeoffPanelPage` as-is.

- **Audit Trail grid** (`#auditTrailGrid`) — same surface and locator
  strategy as HON-38253 / HON-38322 / HON-38340.

### What is a Favourites list?

A **Favourites list** is a user-owned content list — the same backend
resource as a Custom Library item list (HON-38417), distinguished only
by its `categories` array:

| Resource            | `categories`                           | Surfaces in                           |
| ------------------- | -------------------------------------- | ------------------------------------- |
| Custom Library list | `["Estimating:ItemLibrary"]`           | Items tab → Custom Library provider   |
| **Favourites list** | `["Estimating:Favorites", "<region>"]` | **Favourites tab (current scenario)** |

The category constant is verified at
`libs/shared/estimating/content/favorites/feature/src/feature-scope.ts:1`
(`FEATURE_SCOPE_IDENTIFIER = "Estimating:Favorites"`) and the favourites
search adapter at
`libs/shared/estimating/content-provider/favorite-lists/feature/src/lib/`
`search-config/favorite-lists-search-config.factory.ts:23` filters list
lookups by **both** the favourites category AND the user's region —
so a list created without both will not surface in the Favourites tab.

### System-seeded vs user-owned lists

Two `isSeeded: true` rows are mounted into every user's favourites
tree by the backend:

- "Trimble Recommendations - Electrical"
- "Trimble Recommendations - Mechanical"

These are platform-owned: `DELETE /contentlist/lists/{id}` returns
`404 ListNotFound` for them, and the UI disables the per-row delete
icon. The `Favorites.deleteRunCreatedListsForCurrentUser()` helper
filters these out before iterating so the pre-test reset (Step 1a)
is noise-free. Verified against
`libs/shared/content/list-management/model/src/lib/content-list.model.ts`
(the `isSeeded` flag).

## Backend flow

### Setup (API)

Three backend resources are provisioned before the UI flow starts:

1. **The Estimate** — `sharedTakeoffEstimate` (worker-scoped) seeds a
   Trimble Connect project + Estimate + LayersTree exactly as in
   HON-38253 / HON-38340. No change here.

2. **The favourites list** — `favoritesApi` (per-test) creates one
   top-level favourites list:

   ```
   POST /contentlistmanager/contentlist/lists
   {
     "categories": ["Estimating:Favorites", "<region>"],
     "description": "FavouriteList-<runId>",
     "parentId": null
   }
   ```

   The region tag is sourced from the same `applicationSettings`
   localStorage slice that `sharedTakeoffEstimate` reads for the
   orchestrator payload — without it the list won't surface in the
   Favourites tab (the search adapter's category filter is an
   intersection).

3. **The favourite assembly item** — `favoritesApi.addAssemblyByDescription(...)`
   resolves the Topaz catalog `assemblyId` for the requested
   description, then POSTs the item to the list:
   - **Step 3a — Topaz catalog search**

     ```
     POST {topazAssembliesBaseUrl}/assemblies?pageNumber=1&pageSize=50&api-version=3
     {
       "filters": [
         { "property": "Continent",       "values": ["NA"] },
         { "property": "TradeDiscipline", "values": ["Electrical"] }
       ],
       "search": { "mode": "end", "text": "<assembly description>" }
     }
     ```

     The filter set mirrors what the HCUI app sends for the US/CA
     Electrical estimate the test user works against (verified at
     `libs/shared/estimating/content-provider/topaz-assemblies/`
     `feature/src/lib/search-config/content-filters/`
     `content-filter.factory.ts:11-21`). `mode: "end"` matches a
     substring-at-end against the catalog name; the POM pins to the
     row whose `name` equals the requested description verbatim and
     throws with a candidate list on miss.

     An explicit 60s timeout is set on this POST — the catalog
     search routinely exceeds Playwright's default 10s
     `actionTimeout` on cold-start Stage workers (empirically
     reproduced on the first HON-38428 run).

   - **Step 3b — Add the assembly to the favourites list**

     ```
     POST /contentlistmanager/contentlist/lists/{listId}/items
     {
       "description": "<assembly description>",
       "sourceIdentifier": "<assemblyId from step 3a>",
       "source": "Assemblies",
       "itemProps": { "itemType": "<group from step 3a, or 'Assembly'>" }
     }
     ```

     The body shape is verified against
     `libs/shared/estimating/content/favorites/feature/src/lib/`
     `services/favorites-list-item.resolver.ts:26-33` — the UI builds
     this exact payload when a user clicks "Add Items to List" in
     the favourites side-panel.

### Pre-test reset (API, top of each test)

The test calls `favoritesApi.deleteRunCreatedListsForCurrentUser()`
at the top of every run. This deletes the favourites lists this test
suite created — defined as user-deletable lists whose `description`
starts with the exported constant `FAVOURITE_LIST_DESCRIPTION_PREFIX`
(`"FavouriteList-"`) — under the `[Estimating:Favorites, <region>]`
category pair. This covers artefacts left behind when a prior run
crashed before reaching its `afterEach` cleanup, while leaving any
human-curated favourites untouched.

Scope filter chain (all must pass for a list to be deleted):

- **Filtered by category pair** so we never touch lists tagged for a
  different region or category.
- **Bearer-token-scoped** to the CURRENT authenticated user — only
  the test user's own lists are candidates.
- **Seeded lists skipped** — `isSeeded: true` rows ("Trimble
  Recommendations - …") are filtered out; deletion attempts would
  otherwise 404 and accumulate cleanup-failure noise.
- **Run-prefix filter** — `description.startsWith("FavouriteList-")`.
  Lists a human (or another tool) created against the same account
  with a different prefix are preserved.

Per-list failures inside the reset log at `console.error` (CI-dashboard
friendly) but do not throw, so a single stale list with a transient
permissions issue cannot block the rest of the cleanup from running.
The summary line is promoted to error level when any individual
delete failed.

#### Why prefix-scoped, not "delete-everything-for-user"

The first iteration of this spec used an unfiltered
`deleteAllListsForCurrentUser()` modelled after the C# automation
repo's `EstimationMEPTestFixture.ResetData()`. The HON-38428 review
flagged the latent race:

- `playwright.config.ts` currently pins `workers: 1` +
  `fullyParallel: false`, and CI is configured to serialise builds
  against the dev tenant. Under TODAY's configuration the unfiltered
  sweep is safe.
- However, raising `workers` above 1 is on the roadmap as suite
  execution time grows. Under that configuration, the unfiltered
  sweep races: worker A wipes everything, worker A creates its list,
  worker B wipes everything (including worker A's fresh list), and
  worker A's subsequent `selectFavoriteList` call hits a "list not
  found" timeout. The flake would be nearly impossible to reproduce
  locally because the local run is single-worker.

Prefix-scoping is the safest minimal-blast-radius fix: each test's
delete sweep only touches lists carrying its own suite's prefix, so
a sibling worker's freshly-created list (which carries the same
prefix but a different run-id) is also targeted — but the create-
then-select sequence inside any one test is now atomic with respect
to the prefix filter, because the create happens AFTER the sweep
inside the same `beforeEach`. The actual residual safety comes from
the `generateRunId()` suffix ensuring no two concurrent workers ever
pick the same list description.

#### Why this deliberately diverges from the C# automation repo

The C# repo's `EstimationMEPTestFixture.ResetData()` performs the
same unfiltered "delete everything for user" sweep for Projects,
Estimates, WBS, and `Estimating:ItemLibrary` content-lists, with no
run-id / name-prefix marker. Those resets share the same latent race
as the original favourites reset.

Aligning with the C# repo by leaving favourites unfiltered would
have been the lower-friction choice, but the review correctly
flagged that the right direction of alignment is the OTHER way —
favourites moves first, the C# resets follow. This method should be
treated as the reference implementation for the prefix-scoped
pattern when those migrations happen.

### Takeoff (UI → backend)

The takeoff flow itself mirrors HON-38340 step-for-step: the user
picks a favourite list, selects the (only) item in the results grid,
clicks Takeoff, the assembly takeoff side panel opens, length + count
are typed, Commit is clicked, and the orchestrator's
`generateLineItem$` effect maps the partial line item to
**`POST /estimatelineitem/v2/assemblylineitem`** (the same create
endpoint HON-38340 exercises).

Important: the same base path hosts several SIBLING POST endpoints
that the assembly takeoff flow exercises BEFORE the create:

- `POST …/v2/assemblylineitem/calculate-pricelabor` — fired from the
  debounced length/count effect when the panel fields change.
- `POST …/v2/assemblylineitem/update`,
  `POST …/v2/assemblylineitem/replace`, and
  `POST …/v2/assemblylineitem/replaceAssembly` — used by the edit /
  replace flows (not exercised by this scenario).

The test's `waitForResponse` predicate anchors to end-of-path
(`/v2/assemblylineitem(?:\?|$)/`) to avoid matching the price-labor
sibling, which fires earlier and would resolve the listener with a
body that lacks the `id` we use for cleanup.

## Test scenarios

### 1. Take off a length+count Trimble assembly from a favourites list and verify the audit trail

**Spec:** `src/tests/est-mep/favorites-assembly-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (page-level seed
shared by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` provisions the
Trimble Connect project + Estimate + LayersTree via the platform APIs
once per worker.

**Per-test fixture:** `favoritesApi` orchestrates the favourites list

- Topaz assembly lookup + add-item via the List Management and Topaz
  Assemblies APIs at the top of each test. Cleanup deletes only the
  specific list this test created in `afterEach` (NOT all lists — the
  pre-test reset already nukes residues; the post-test delete is
  targeted and well-behaved).

**Pre-conditions**

- All pre-conditions from `est-mep-estimate-assembly-takeoff.md` apply
  (live Cognito UI login, prod-guard, LayersTree, Trimble Assemblies
  provider available for the seeded estimate's region / industry).
  The Topaz assembly-search filter set in
  `Favorites.searchAssemblyByDescription` is hardcoded to
  `Continent: NA` + `TradeDiscipline: Electrical` — so this scenario
  is valid ONLY for the **US/CA Electrical** estimate the test user
  works against today. UK Mechanical / UK Electrical estimates would
  need a matching filter-set rewrite plus matching assembly catalog
  entries; see the "Multi-region testing" entry in the Non-goals
  section below for the explicit out-of-scope statement.
- The seeded Estimate's region matches the favourites list's region
  category. The `favoritesApi` fixture reads the region from the same
  `applicationSettings` localStorage slice that `sharedTakeoffEstimate`
  uses, so they always match by construction.
- The `topazAssembliesApiBaseUrl` env field is unset OR points at a
  non-prod Topaz host. The fixture falls back to the stage Topaz
  instance (`https://stg-topaz.mepdevelopment.net/assembly`) when
  the field is omitted; the `assertNonProdHost` guard rejects any
  production hostname before any POST fires.

**Steps**

1. **(API setup, per-test)**
   1. Call `favoritesApi.deleteRunCreatedListsForCurrentUser()` to
      delete the test suite's own residual favourites lists — i.e.
      user-deletable lists under the
      `[Estimating:Favorites, <region>]` category pair whose
      `description` starts with the exported
      `FAVOURITE_LIST_DESCRIPTION_PREFIX` ("FavouriteList-"). Seeded
      "Trimble Recommendations - …" rows are also filtered out and
      skipped, as are human-curated lists carrying any other prefix.
   1. Call `favoritesApi.createList("FavouriteList-<runId>")`. The
      `runId` is sourced from the shared `Utils/run-id.ts`
      `generateRunId()` helper (matches the convention in
      `create-project.spec.ts`, `estimate-item-takeoff.spec.ts`,
      `estimate-item-takeoff-length.spec.ts`,
      `estimate-custom-library-item-takeoff.spec.ts`) so a residual list
      from a crashed prior run cannot collide on create.
   1. Call `favoritesApi.addAssemblyByDescription(list.id,
'1 1/2" PVC in Slab - 3 #1 THHN Copper')`. The client
      internally resolves the Topaz `assemblyId` then POSTs the item
      to the list — the spec only sees a single call.

2. Navigate to `/all-estimates` and wait for the seeded Estimate row
   to surface (same `waitForEstimateRow` polling as HON-38253 /
   HON-38340).

3. Double-click the seeded Estimate's row to reach `/estimate-takeoff`
   (same resilient dblclick + resolver gate that HON-38253 / HON-38340
   document).

4. Click the **Favourites** tab (`#favoritesTakeoff`). Wait for the
   tab content to be ready — `FavoritesTabPage.expectVisible()`
   gates on the outer container being visible AND at least one row
   in the favourites tree being rendered (every user has at least
   two seeded rows, so an empty tree always indicates a load
   failure).

5. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v2/assemblylineitem` **before** the
   subsequent Commit click — HON-38228 race-prevention pattern. The
   listener is registered at this point (rather than just before
   Commit) so its predicate is in place ahead of any panel-side
   network activity. Match on URL + method only; assert
   `response.ok()` AFTER `await` resolves so a 4xx surfaces the
   real server payload instead of timing out.

6. Pick `FavouriteList-<runId>` in the left filter tree via
   `FavoritesTabPage.selectFavoriteList(description)`. The POM
   anchors the row by an exact-text regex (`/^\s*<escaped>\s*$/`)
   on the row's `textContent`, then waits for two post-click
   readiness signals:
   - The "Select a List" placeholder (`#begin-your-search`) retracts.
   - At least one row in `#resultsGrid` materialises.

7. Click the first (and only) row in `#resultsGrid` via
   `FavoritesTabPage.selectFirstResult()`. The POM waits for the
   DevExtreme LoadPanel overlay to detach and for the Takeoff
   button (`#buttonAddItem`) to become enabled.

8. Click **Takeoff** via `FavoritesTabPage.clickTakeoff()`. The
   `<mep-assembly-takeoff-panel>` opens (same panel the Assemblies
   tab uses — verified at
   `libs/hcui/takeoff/favorites/feature/src/lib/container/`
   `favorite-takeoff-search.component.ts:48-67`). The POM reuses
   `AssemblyTakeoffPanelPage` as-is.

9. On the assembly takeoff panel:
   - Fill **Length** (`[data-test-input="length"]`) with `10`.
   - Fill **Count** (`[data-test-input="count"]`) with `5`.

   Order matters: length first, then count, so the debounced
   `calculateAssemblyPriceLabor$` effect coalesces both edits into
   ONE recalculate round-trip rather than two.

10. Click **Commit** (`#submitButton` scoped to
    `#assemblyTakeoffPanel`). Capture the response: the JSON body is
    an `EstimateLineItem` whose `id` is the parent assembly
    line-item id and whose `children` array carries the per-component
    line items. Stash both the parent id AND the child ids so the
    `afterEach` cleanup can bulk-delete every line item the commit
    created.

11. Confirm the panel auto-closes (`#assemblyTakeoffPanel` becomes
    hidden) so subsequent navigation does not race against stale
    DOM.

12. Switch to the **Audit Trail** tab.

**Expected outcomes**

- A new audit-trail row exists whose `itemDescription` cell exactly
  matches the library assembly's description as displayed in the
  search results.

- That parent row's cells reflect the typed Length and Count:

  | Column      | Expected value | Why                                                               |
  | ----------- | -------------- | ----------------------------------------------------------------- |
  | `length`    | `10`           | Length typed in step 9.                                           |
  | `count`     | `5`            | Count typed in step 9.                                            |
  | `origin`    | `Manual`       | Same as HON-38253 / HON-38322 / HON-38340 — no graphical takeoff. |
  | `drawingId` | `No drawing`   | No drawing linked.                                                |

  The `catalog` column is **not** asserted — same rationale as
  HON-38340 (its rendering depends on the provider's `providerKey`
  routed through the audit-trail cell template, whose mapping can
  shift between releases).

- The audit-trail grid records takeoff EVENTS, not the resulting
  line-item tree. A single assembly commit produces exactly one new
  audit-trail row (the parent). Row-count delta is asserted as
  `>= rowCountBefore + 1` so a stale row left over from a previous-
  run cleanup failure cannot mask a missing new row.

- The create POST response's `children` array is **non-empty**
  (asserted explicitly at the spec call site — see Step 7b below).
  For the chosen assembly (`1 1/2" PVC in Slab - 3 #1 THHN Copper`),
  the Topaz catalog has always returned multiple component children;
  a zero-children response indicates either a catalog regression or
  a saga regression (assembly composer skipped expansion).

- **Child-row verification (Step 7b)** — Expand the assembly's
  master-detail row in the audit trail and capture every detail row
  via `AuditTrailGridPage.snapshotAllAssemblyDetailRows()`. Assert:
  1. **Positional cardinality**: `detailSnapshot.length === apiChildren.length`.
     A divergence here means either the grid filtered/grouped some
     rows (a product bug) or the snapshot helper missed rows below
     the bottom of the virtualised viewport (a harness bug).
  2. **Per-row description match**: `detailSnapshot[i].itemDescription
=== apiChildren[i].itemDescription` for each `i`. The detail
     grid renders in stable `aria-rowindex` order which matches the
     create POST's child array order; mismatches indicate the
     render order has drifted from the API's child order.

  Verification stops at the FIRST mismatch so the diagnostic points
  at the FIRST drifting row.

- Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
  `discountMultiplier`) are **not** asserted — same rationale as
  HON-38253 / HON-38322 / HON-38340 (formula varies by region /
  locale formatting).

**Cleanup (afterEach)**

- Bulk-DELETE every line item the commit created (parent + children)
  via `estimatesApi.deleteLineItems(estimateId, ids)`. The takeoff
  orchestrator's `/delete` saga handles cascade for already-deleted
  ids, so passing the full set is safe even if the parent's delete
  cascades to its children server-side.
- DELETE **only** the specific favourites list this test created
  via `favoritesApi.deleteList(favoriteListIdForCleanup)` — NOT a
  blanket "delete all". The pre-test reset already nukes residues
  unconditionally; the post-test delete is targeted and
  well-behaved.
- Both cleanup blocks log failures at **error** level (matches the
  HON-38340 / HON-38417 pattern) so CI dashboards surface stale
  resources prominently. Each cleanup runs in its own try/catch so
  a failure in one path does not skip the other.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **Non-assembly favourites.** The Favourites tab supports taking off
  Trimble Library items, Custom Library items, and Luckins items as
  well as assemblies. HON-38428 covers only the assembly path; other
  source types route through `<mep-library-item-takeoff-panel>`
  instead of `<mep-assembly-takeoff-panel>` (the
  `favorite-takeoff-search.component.ts:48-67` switch) and need their
  own scenarios.
- **Graphical (drawing-based) favourites takeoff.** Same exclusion as
  HON-38340 — the graphical path routes through the
  `createAssemblyLineItemAnnotations` saga (different POST URL).
- **Editing an existing favourites takeoff via UI.** Out of scope.
- **Folders / hierarchical favourites lists.** The List Management
  API supports nested lists via `parentId`; HON-38428 lives at the
  top level (`parentId: null`).
- **Multi-item favourites lists.** Step 7 picks "the first result";
  a multi-item list would force the test to either rely on grid
  ordering or invent disambiguation logic.
- **Derived audit-trail columns** (`netPrice`, `priceTotal`,
  `laborTotal`, `discountMultiplier`) — same rationale as
  HON-38253 / HON-38322 / HON-38340.
- **WBS column verification** — same rationale as HON-38340.
- **Dynamic per-column child-row verification.** Step 7b verifies
  positional cardinality + per-row description match against the
  create POST's children array. Full cell-by-cell verification of
  each child against backend values would require promoting
  HON-38420's module-scoped `verifyRowAgainstApi` helper into a
  shared utility — tracked as a follow-up ticket. The current
  depth covers the "verify from backend, parent + children"
  contract the HON-38428 ticket reviewer asked for at the depth
  the suite supports today.
- **Multi-region testing.** The Topaz catalog filters
  `Continent: NA` + `TradeDiscipline: Electrical` are hard-coded
  in `Favorites.searchAssemblyByDescription` because the test
  estimate is fixed to US/CA Electrical. Other regions would need
  matching filter sets and matching assembly catalog entries.

## Notes for reviewers

- **No new env-config field is required for the List Management
  service** — it is hosted on the same MEP Platform Services origin
  (`https://<env>-services.trimbleplatform.ninja`) as Estimates,
  Projects, and Custom Libraries. The `favoritesApi` fixture reuses
  `envConfig.estimatesApiBaseUrl` for that surface and the client
  appends `/contentlistmanager` internally — same shape as
  `customLibrariesApi`.
- **Topaz Assemblies IS a separate host** — `topazAssembliesApiBaseUrl`
  is a new optional env field that defaults to the dev/stg Topaz
  instance (`https://stg-topaz.mepdevelopment.net/assembly`) per
  the product code's `dev / stg` switch arm at
  `libs/shared/estimating/content/topaz/tokens.ts:27-42`. The
  `assertNonProdHost` guard's allowlist was extended to recognise
  `(dev|stg|staging|test)-*.mepdevelopment.net` so the new host
  passes the prod-guard. Production Topaz lives on a different
  Trimble Cloud subdomain and is explicitly NOT allowlisted.
- **Pre-test reset deletes EVERY user-deletable favourites list,
  not a prefix-matched subset** (unlike HON-38417's Custom Library
  residual cleanup). The ticket calls for a clean-slate reset; the
  category-pair filter + bearer-token scope keep the blast radius
  to the current user's favourites in the current region.
- **`IFavoriteList` is a distinct type alias from `ICustomLibraryList`**
  even though the wire shape is identical today. The two resources
  are semantically different at the contract level (different
  categories, different consumers, different lifecycles) and
  aliasing lets a future divergence in the wire shape (e.g. a
  favourites-only metadata field) be expressed without retroactively
  widening `ICustomLibraryList`.
- **The favourites tab POM uses anchored-regex `hasText` matching,
  NOT `getByText(..., { exact: true })`.** The
  `selectedListCheckMarkCellTemplate` wraps the visible text in two
  nested `<div>`s and Playwright's `getByText` with exact matching
  did not resolve a match against either wrapper on the live DOM
  (empirically reproduced — verified during the HON-38428 pre-commit
  review). The regex approach matches the row's `textContent`
  exactly with whitespace tolerance, sidestepping the wrapper
  question entirely.
