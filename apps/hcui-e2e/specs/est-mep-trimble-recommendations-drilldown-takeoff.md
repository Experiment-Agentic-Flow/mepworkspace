# EstMep - Trimble Recommendations Drilldown Takeoff (UI) Test Plan

Jira: HON-38431

## Application overview

The **Favourites** tab on the Estimate detail page surfaces every
favourites list the user can see — both **user-owned** lists (managed
from `My Content → Favorite Lists`) AND two **platform-seeded** roots
that exist on every account:

- `Trimble Recommendations - Electrical`
- `Trimble Recommendations - Mechanical`

User-owned lists are flat (just a name + a set of items beneath it).
The two platform-seeded "Trimble Recommendations" roots are
**multi-level category trees** containing curated assemblies + items
from the Trimble Assemblies and Trade Service catalogs, organised
by trade discipline. A user can drill into the tree and click a
**leaf** category to populate the right-side results grid with the
items that live in that leaf.

This test exercises the drilldown path through the
`Trimble Recommendations - Electrical` seeded list, takes the first
item it finds at the first leaf, and verifies the audit trail.

| Surface                  | HON-38428                           | **HON-38431**                                                   |
| ------------------------ | ----------------------------------- | --------------------------------------------------------------- |
| Favourites list source   | User-created via API                | **Platform-seeded** (no API setup needed)                       |
| Tree shape               | Single-level (the user's list)      | **Multi-level** (`Recommendations → Category → Sub → … → Leaf`) |
| Leaf-pick mechanic       | Click the row by exact text         | **Recursive "first child" walker**                              |
| Panel type after Takeoff | Known (Assembly)                    | **Source-dependent** — Assembly OR Library                      |
| Quantity entry           | length + count (assembly known)     | **Conditional on which inputs are enabled**                     |
| Cleanup                  | DELETE line items + favourites list | DELETE line items only (no list to delete)                      |

### UI surface inventory

- **Favourites tab anchor** (`#favoritesTakeoff`) — same as HON-38428.
- **Outer container** (`#favoritesTakeoffContainer`) — same.
- **Left-side filter tree** (`#categoryFilters` →
  `#categoryTreeList`) — the DevExtreme TreeList that lists
  favourites lists at depth 1. For seeded roots, the same TreeList
  ALSO renders the nested categories (depths 2, 3, …) **lazily** via
  the `SearchFilterEffects.beginLoadChildrenForCategory$` effect when
  a container row is expanded. Verified against
  `libs/shared/content/unified-search/ui/src/lib/default-components/`
  `search-filter-tree/search-filter-tree.component.html`.
- **Right-side results grid** (`#resultsGrid`) — same DevExtreme
  data-grid HON-38428 uses. Populates only after a **leaf**
  category is clicked (clicking a container row toggles expand only;
  the `filterSearch` action does not fire).
- **"Select a List" placeholder** (`#begin-your-search`) — same
  pre-click placeholder as HON-38428.
- **Takeoff button** (`#buttonAddItem`) — scoped to the
  Favourites container, same as HON-38428.

### Recursive drilldown contract

The user explicitly asked for a deterministic, content-agnostic
walker — the actual catalog can be reorganised by the
Recommendations curators without breaking the test. The walker
**always picks the first child** at each level:

```
firstRoot = first row at aria-level=1
container = firstRoot
WHILE container is not a leaf:
  ensure container is expanded (click chevron if collapsed)
  wait for its first child to materialise at aria-level + 1
  container = that first child
click(container)  # leaf click fires `filterSearch`
```

**Leaf detection.** A row is a leaf when its `aria-expanded`
attribute is **`null` / not present** on the DOM element. DevExtreme
TreeList implements the WAI-ARIA TreeGrid pattern:

- `aria-expanded="false"` → container, collapsed.
- `aria-expanded="true"` → container, expanded.
- attribute absent → leaf.

We use `aria-expanded` rather than the CSS hooks
`.dx-treelist-collapsed` / `.dx-treelist-expanded`. The
HON-38420 probe demonstrated that the CSS classes are not reliable
for state detection — the `.dx-treelist-icon-container` template
toggles visibility, not class, so an icon-class descendant check
can match even an expanded row. `aria-expanded` is authoritative.

**Why we read `aria-level` off `nth(cursor + 1)` after expansion.**
DevExtreme TreeList runs in **virtualized scrolling** in this app.
When a container expands and the new children push siblings below
the viewport, those siblings are unmounted from the DOM by the
virtualizer. The total `.dx-data-row` count can **decrease** even
on a successful expansion (the HON-38420 probe measured 16 → 7
when "Distribution" expanded). Counting global rows is therefore
not a reliable "did the expansion add rows" signal. The
position-stable signal is: read the `aria-level` of the row at
`nth(cursor + 1)` and compare against `parentLevel + 1`. This walker
shares the design with `AssembliesTabPage.drillToFirstLeaf` —
the FavoritesTabPage extension here mirrors that contract.

### Source-dependent takeoff panel

When Takeoff is clicked, the favourites container's
`onSearchItemTakeoffClicked` handler inspects the selected item's
`catalog` discriminator and mounts a different side panel:

| Grid row `Source` cell | Catalog discriminator  | Side panel mounted                                         |
| ---------------------- | ---------------------- | ---------------------------------------------------------- |
| **Trimble Assemblies** | `Catalog.Assemblies`   | `<mep-assembly-takeoff-panel>` (id `assemblyTakeoffPanel`) |
| **Trade Service**      | `Catalog.TradeService` | `<mep-library-takeoff-panel>` (id `libraryTakeoffPanel`)   |

The two panels commit through different endpoints:

| Panel            | Commit endpoint                                            | Response shape                                                        |
| ---------------- | ---------------------------------------------------------- | --------------------------------------------------------------------- |
| Assembly takeoff | `POST /estimatelineitem/v2/assemblylineitem`               | `IEstimateLineItem` with `children: IEstimateLineItem[]` (parent + N) |
| Library takeoff  | `POST /estimatelineitem/v1/{estimateId}/components/create` | `IEstimateLineItem` (single line item, no children)                   |

The spec therefore **detects the source from the grid row's
`Source` cell BEFORE clicking Takeoff** and routes to the correct
panel POM after the click. Both paths converge on the same
`afterEach` cleanup — the cleanup helper drains the parent + any
children into a shared `Set<string>` so the Trade-Service path (no
children) and the Assembly path (parent + N children) work
through the same delete saga.

### Conditional quantity entry

Once the panel is open, the test inspects which numeric inputs
are enabled and fills the appropriate combination:

| Panel            | Inputs detection                                                                                                                         | Fill strategy                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Assembly takeoff | `isLengthEnabled()` AND `isCountEnabled()` on the panel POM                                                                              | Both enabled → length=10 + count=5. Only count enabled → count=5. Only length enabled → length=10. |
| Library takeoff  | `<mep-takeoff-measure>` mounts EXACTLY ONE input at a time based on the `measureType` dropdown selection (`countBased` vs `lengthBased`) | Probe which input is visible and fill it: count=5 OR length=10.                                    |

The numeric values (length=10, count=5) match HON-38428 / HON-38420 /
HON-38340, keeping a single set of "small but non-trivial" deterministic
takeoff quantities across the assembly takeoff suite.

### Backend flow

| Phase              | Endpoint                                                                            | Anchor                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Setup              | Worker fixture: `POST /tc/api/2.0/projects` + `POST /estimateorchestrator/estimate` | Same as every other Estimate-detail UI spec.                                                               |
| Takeoff (Assembly) | `POST /estimatelineitem/v2/assemblylineitem(?:\?\|$)`                               | `(?:\?\|$)` keeps the regex from matching the sibling `/update`, `/replace`, `/calculate-pricelabor` POSTs |
| Takeoff (Library)  | `POST /estimatelineitem/v1/{estimateId}/components/create(?:\?\|$)`                 | Catches both with and without query-string suffix.                                                         |
| Cleanup            | `POST /estimateorchestrator/estimate/{id}/lineitem/delete`                          | Same bulk-delete saga every test uses for cleanup.                                                         |

## Test scenarios

### 1. Drill into Trimble Recommendations - Electrical, take off the first leaf's first item

**Spec:** `src/tests/est-mep/trimble-recommendations-drilldown-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (worker-scoped
`sharedTakeoffEstimate` fixture provisions the Trimble Connect
project + Estimate once per worker).

**Pre-conditions**

- All pre-conditions from `est-mep-estimate-assembly-takeoff.md` apply
  (live Cognito UI login, prod-guard, LayersTree, Trimble Assemblies
  - Trade Service providers visible for the seeded estimate's
    region / industry pairing).
- The user account is in the **US/CA + Electrical** locale +
  industry pairing (matches the existing assembly takeoff specs).
  The `Trimble Recommendations - Electrical` seeded root surfaces
  for every Electrical-industry user — verified via Topaz's
  per-user seeded-list endpoint.
- **No user-owned favourites list manipulation** — this spec
  does not create, modify, or delete any user-owned favourites
  list. It only NAVIGATES the platform-seeded root, which is
  read-only from the user's perspective.

**Constants used in the test**

| Constant         | Value                                  | Role                                                  |
| ---------------- | -------------------------------------- | ----------------------------------------------------- |
| `seededRootName` | `Trimble Recommendations - Electrical` | Anchor for the drilldown starting point (skip-aware)  |
| `assemblyLength` | `10`                                   | Length value when the panel's length input is enabled |
| `assemblyCount`  | `5`                                    | Count value when the panel's count input is enabled   |

The `seededRootName` is used **only** to confirm the drilldown
starts at the correct root (the seeded Electrical recommendations).
The rest of the path is content-agnostic — whatever first-child
chain the catalog reorganises into, the test follows it.

**Steps**

1. **(Setup)** `sharedTakeoffEstimate` provides `estimateId`. Stash
   it into `estimateIdForCleanup` BEFORE any side-effects so the
   `afterEach` bulk-delete still runs even if the navigation below
   fails.

2. Navigate to `/all-estimates`, wait for the seeded Estimate's row,
   and double-click to reach `/estimate-takeoff`. Same orchestration
   chain as HON-38253 / HON-38340 / HON-38420 / HON-38428.

3. `EstimatePage.openFavouritesTab()` — clicks `#favoritesTakeoff`,
   awaits the FavoritesTabPage's two-stage readiness probe
   (container visible + at least one tree row rendered).

4. **Verify the seeded root is visible** in the filter tree. Asserts
   the seeded root row exists at depth 1, with a clear failure
   message if it does not (e.g. account region not Electrical,
   seeded-categories endpoint failure). The test does NOT proceed
   into the drilldown if the seeded root is missing — that's a
   pre-condition failure, not a takeoff failure.

5. **Recursive drilldown** to the first leaf via the new
   `FavoritesTabPage.drillToFirstLeaf()` walker. The walker mirrors
   `AssembliesTabPage.drillToFirstLeaf` exactly:
   - Starts at the first row at `aria-level=1` (the seeded root).
   - At each container, expands it if `aria-expanded="false"`, waits
     for the first child to materialise at `aria-level + 1`,
     advances the cursor to that child.
   - Terminates when `aria-expanded` is absent (leaf), then clicks
     the leaf to fire the `filterSearch` action.
   - Awaits **two** post-click signals: the
     `#begin-your-search` placeholder retracts, and at least one
     row materialises in `#resultsGrid`.
   - Returns the `description` of the leaf clicked (used in step 9's
     audit-trail lookup as the parent row's `itemDescription`).

6. **Read the Source cell of the first results-grid row** via a new
   `FavoritesTabPage.getFirstResultRowSource()` helper. Returns one
   of the canonical `"Trimble Assemblies"` / `"Trade Service"`
   strings. The test branches on this string to:
   - Register the correct `waitForResponse` predicate for the
     subsequent commit.
   - Pick which panel POM to instantiate after Takeoff.

7. `FavoritesTabPage.selectFirstResult()` — reuses the existing
   helper from HON-38428. Click + LoadPanel-detach gate + Takeoff
   button enablement gate are all already in place.

8. **Click Takeoff and Commit** with conditional quantity entry:
   - Register `page.waitForResponse(...)` for the source-correct
     endpoint **before** clicking Commit (HON-38228 race
     prevention).
   - For Assembly source: open `AssemblyTakeoffPanelPage` via the
     existing `FavoritesTabPage.clickTakeoff()`. Read
     `isLengthEnabled()` / `isCountEnabled()` and fill the
     enabled inputs with `assemblyLength` / `assemblyCount`.
     **At least one** of length / count must be enabled — if
     both are disabled, the spec fails with a diagnostic-rich
     error pointing at the catalog row.
   - For Library source: open `LibraryTakeoffPanelPage` via a new
     `FavoritesTabPage.clickTakeoffAsLibraryItem()` helper. Read
     which numeric input is currently visible (`countInput`
     vs `lengthInput`, gated by the measure-type dropdown). Fill
     with the corresponding constant.
   - Click Commit on either panel. Capture the POST response body
     as `IEstimateLineItem`.
   - Stash the parent id + every child id into the cleanup Set
     via the same `stashIdsForCleanup` shape used in
     HON-38420 / HON-38421 / HON-38428.
   - Stability gate: panel auto-closes (`assemblyTakeoffPanel`
     hidden OR `libraryTakeoffPanel` hidden).

9. **Verify the audit-trail row** (parent + children). Open the
   Audit Trail tab, then:
   - Wait for at least one row whose textContent contains the
     leaf-clicked `description`.
   - Assert the stable subset on the parent row:
     - `length` = `assemblyLength` if length was filled, else `0`.
     - `count` = `assemblyCount` if count was filled, else `0`.
     - `origin` = `Manual`.
     - `drawingId` = `No drawing`.
   - For the Assembly source path, verify presence of each child
     row by description-matching against the POST response's
     `children` array (mirrors HON-38420 / HON-38428's positional
     child verification). For the Library source path, no
     children to verify.
   - **Assert `apiChildrenSeen > 0`** before delegating to the
     child verifier on the Assembly path — same defence-in-depth
     guard HON-38428 added during pre-push review (Lens 1.2).

10. **(afterEach)** Bulk-delete every line item the test created
    via `estimatesApi.deleteLineItems(estimateId, ids)`. Same
    `Set<string>`-keyed cleanup pattern as HON-38420 / HON-38421 /
    HON-38428. No favourites-list deletion (none was created).

**Expected outcomes**

- The seeded `Trimble Recommendations - Electrical` root is
  reachable in the filter tree without any API setup.
- The drilldown walker reaches a leaf in ≤ 20 advance steps.
- The leaf click populates `#resultsGrid` with at least one row.
- The first grid row's `Source` cell is either
  `"Trimble Assemblies"` or `"Trade Service"` (any other value
  fails with a diagnostic error pointing to the unexpected
  string and the grid row index).
- The Takeoff POST returns 2xx with a parent line item id.
- The audit-trail parent row reflects the filled quantities,
  `origin = "Manual"`, `drawingId = "No drawing"`.
- For the Assembly path, all children from the POST response
  surface as audit-trail rows.

**Cleanup**

- `afterEach`: bulk-DELETE every line item id stashed during
  the test. Failures log at `console.error` (matches the
  established pattern — CI-dashboard visible without failing
  the test result).
- Worker teardown: the `sharedTakeoffEstimate` fixture deletes
  the Estimate and the parent Trimble Connect project.

## Non-goals for this test

- **Modifying the platform-seeded Trimble Recommendations list.**
  The seeded list is read-only from the user's perspective
  (`isSeeded: true`). The spec navigates it; it does not attempt
  to add / remove items from it.
- **Asserting which specific category or leaf the walker
  terminates on.** The walker is content-agnostic by design.
  The day's first leaf could be `Distribution / Services / 30A`
  or `LED Lighting / 4ft Strip Light` depending on how the
  Trimble Recommendations curators organise the catalog.
- **Asserting on the leaf's `itemDescription` matching a
  specific catalog SKU.** Same reason — the catalog can drift.
- **Comparing the audit-trail parent row's pricing or labor
  cells** against the POST response. Same precision-floor
  caveat documented in HON-38421 (the grid rounds `labor` to
  3 decimals, `netPrice` / `unitPrice` to 2, while the backend
  carries higher precision).
- **The Mechanical seeded recommendations root** — out of scope.
  A future spec can mirror this one against
  `Trimble Recommendations - Mechanical` if the Mechanical user
  workflow gains separate ticket coverage.
- **User-owned favourites lists** — fully covered by HON-38428.
- **Re-takeoff from the audit trail** — covered by HON-38421.

## Notes for reviewers

- **FavoritesTabPage gets three new methods** for HON-38431:
  `drillToFirstLeaf()`, `getFirstResultRowSource()`, and
  `clickTakeoffAsLibraryItem()`. The existing methods
  (`selectFavoriteList`, `selectFirstResult`, `clickTakeoff`)
  are **untouched** — HON-38428's contract is preserved.
- **`drillToFirstLeaf` shares its mechanic with
  `AssembliesTabPage.drillToFirstLeaf`.** The walker logic is
  duplicated rather than extracted to a shared helper because
  the two trees may diverge over time (the Favourites adapter
  configures the filter tree slightly differently from the
  Trimble Assemblies provider). Extracting to a shared utility
  is tracked as a follow-up if a third drilldown surface ever
  needs the walker.
- **No Favorites API client / fixture is added on this branch.**
  HON-38428 introduces both — they're on `feature/HON-38428` and
  will land on `develop` when that PR merges. This spec
  deliberately avoids dependencies on either because the
  platform-seeded list needs no API setup.
- **Source detection uses the grid `Source` cell text**, not a
  HEAD/peek API call. The Source column is a stable
  `data-test-field="source"` cell in the results-grid template
  (verified against
  `libs/shared/content/unified-search/ui/src/lib/`
  `default-components/search-results/`
  `search-results.component.html`). Reading the cell text is
  side-effect-free, matches what the user sees, and avoids
  authoring an additional API method just to disambiguate.
- **Conditional fill is intentional, not a fragile branch.** The
  enabled-state of the assembly panel's inputs is a product
  contract: `<mep-assembly-takeoff-panel>` exposes the union of
  `lengthBased` + `countBased` inputs and disables the
  irrelevant one based on the assembly's `measureType`
  descriptor. Reading `isLengthEnabled()` / `isCountEnabled()`
  on the panel and filling accordingly is the only path that's
  robust against a catalog change that swaps the first leaf's
  measure type.
