# EstMep - Favourites Tab Length-Only Trimble Assembly Takeoff (UI) Test Plan

## Application overview

This scenario covers the same **Favourites tab** surface as
`est-mep-favorites-assembly-takeoff.md` (length+count) and
`est-mep-favorites-count-based-trimble-assembly-takeoff.md` (count-only),
but against a **length-only** Trimble Assembly.

The UI surface, backend resources, and flow are identical to the two
sibling specs; the differences are captured in the
[Test scenarios](#test-scenarios) section.

HCUI's Estimate detail page (`/estimate-takeoff`) opens when a user
double-clicks an Estimate row. The Favourites tab (`#favoritesTakeoff`)
is a list-picker surface — the user selects a pre-curated favourites list
from the left filter tree, which populates a results grid on the right.
Selecting a result row and clicking **Takeoff** opens the Assembly Takeoff
side panel (`<mep-assembly-takeoff-panel>`, `#assemblyTakeoffPanel`).

For a **length-only** assembly the panel's count input is disabled
(`isCountDisabled = true`). Only the length input accepts input; clicking
**Commit** dispatches the same
`POST /estimatelineitem/v1/<estimateId>/assemblies/create` saga as the
length+count and count-only siblings.

See `est-mep-favorites-assembly-takeoff.md` for the full surface
description, selector rationale, and backend flow. Only the differences
from that spec are documented here.

## Key differences from the sibling specs

| Aspect               | Length+count                            | Count-only                            | Length-only (this spec)               |
| -------------------- | --------------------------------------- | ------------------------------------- | ------------------------------------- |
| Assembly             | `1 1/2" PVC in Slab - 3 #1 THHN Copper` | `1 x 15A S/P Switch (1/2" EMT)`       | `12 x 3" EB Duct Bank`                |
| `testData` key       | `trimbleAssemblyNameLengthAndCount`     | `trimbleAssemblyNameCount`            | `trimbleAssemblyNameDuct`             |
| Panel inputs         | Length **and** Count                    | Count **only** (length disabled)      | Length **only** (count disabled)      |
| Audit trail `length` | `10`                                    | `0` (empty cell — normalised to zero) | `10`                                  |
| Audit trail `count`  | `5`                                     | `5`                                   | `0` (empty cell — normalised to zero) |
| Shared helper        | `runFavoritesAssemblyTakeoffFlow`       | `runFavoritesAssemblyTakeoffFlow`     | `runFavoritesAssemblyTakeoffFlow`     |

## Backend flow

Identical to the sibling specs. See `est-mep-favorites-assembly-takeoff.md`
§ "Backend flow" for the full detail on the favourites list creation,
pre-test reset, and Topaz catalog search flow.

The only backend difference: the length-only assembly
(`12 x 3" EB Duct Bank`) resolves to a different Topaz `assemblyId` from
the length+count and count-only assemblies. The
`favoritesApi.addAssemblyByDescription` call handles the catalog search
transparently — no change to the API helper is required.

## Test scenarios

### 1. Take off a length-only Trimble Assembly from a favourites list and verify the audit trail

**Spec:** `src/tests/est-mep/favorites-length-based-trimble-assembly-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts`

**Worker-scoped fixture:** `sharedTakeoffEstimate` (non-drawing estimate).

**Per-test fixture:** `favoritesApi` provisions the favourites list;
`lineItemCleanup` manages line-item deletion on both happy and failure paths.

**Pre-conditions**

All pre-conditions from the sibling specs apply. Additionally:

- `envConfig.testData.trimbleAssemblyNameDuct` is non-empty and equals
  `"12 x 3\" EB Duct Bank"` — the length-only Trimble assembly already
  validated via the Assemblies tab (`estimate-assembly-length-takeoff.spec.ts`).

**Steps**

1. **(API setup — `beforeEach`)**
   1. Call `favoritesApi.deleteRunCreatedListsForCurrentUser()` — prefix-scoped
      reset of run-created favourites lists (same rationale as the sibling specs).
   1. Call `favoritesApi.createList("FavouriteList-<runId>")`.
   1. Call `favoritesApi.addAssemblyByDescription(list.id,
"12 x 3\" EB Duct Bank")`. The helper resolves the
      Topaz `assemblyId` and POSTs the item to the list.

2. Navigate to `/all-estimates`; wait for the seeded Estimate row.

3. Double-click the Estimate row to reach `/estimate-takeoff`.

4. Open the **Favourites** tab (`#favoritesTakeoff`); wait for the tab
   content to be visible and the filter tree to have at least one row.

5. Pick `FavouriteList-<runId>` in the left filter tree
   (`FavoritesTabPage.selectFavoriteList`). Wait for the "Select a List"
   placeholder to retract and the results grid to populate.

6. Select the first row in the results grid (`selectFirstResult`);
   wait for the Takeoff button to become enabled.

7. Click **Takeoff** (`clickTakeoff`). The Assembly Takeoff side panel opens.

8. Register a `page.waitForResponse` listener for
   `POST /estimatelineitem/v1/<estimateId>/assemblies/create`
   immediately before step 9 (race-prevention pattern).

9. Fill **Length** (`[data-test-input="length"]`) with `10`.
   The **Count** input is disabled for this length-only assembly — do
   NOT interact with it.

10. Click **Commit**. Capture the create POST response.

11. Confirm the panel auto-closes (`#assemblyTakeoffPanel` becomes hidden).

12. Switch to the **Audit Trail** tab.

**Expected outcomes**

- A new audit-trail parent row exists whose `itemDescription` matches
  the assembly's catalog name exactly.

- Parent row cell values:

  | Column      | Expected value | Why                                                                                    |
  | ----------- | -------------- | -------------------------------------------------------------------------------------- |
  | `length`    | `10`           | Length typed in step 9.                                                                |
  | `count`     | `0`            | Length-only assembly — no count input was filled; cell renders empty, normalised to 0. |
  | `origin`    | `Manual`       | No graphical takeoff performed.                                                        |
  | `drawingId` | `No drawing`   | Non-drawing estimate.                                                                  |

  The `catalog` column is not asserted (same rationale as the sibling specs).

- Row-count delta is asserted as `>= rowCountBefore + 1`.

- Exactly one row matches the assembly description (cardinality guard —
  `expectExactlyOneRow`).

- The create POST `children` array is **non-empty** (asserted
  explicitly before delegating to the child verifier — a zero-children
  response is a catalog or saga regression, not an edge case).

- **Child-row verification (Step 7b)** — Expand the parent row and
  verify all detail rows positionally against the create POST's
  `children` array (cardinality + per-row description match via the
  shared `verifyAuditTrailChildren` helper in
  `src/utils/audit-trail-assertions.ts`).

- Derived columns (`netPrice`, `priceTotal`, `laborTotal`) are
  not asserted (same rationale as the sibling specs).

**Cleanup**

- **Line items** (`afterTest` / fixture teardown) — `lineItemCleanup.deleteAll(estimatesApi)`
  on the happy path; fixture teardown handles the failure path automatically.
- **Favourites list** (`afterEach`) — `favoritesApi.deleteList(favoriteListIdForCleanup)`.
  Best-effort (try/catch) so a transient 500 does not mask the test result.

## Non-goals for this test

All non-goals from the sibling specs apply. Additionally:

- **Count-input interaction.** The count input is disabled for length-only
  assemblies. This test does not verify the disabled state of the input
  beyond the implicit "we did not fill it and the commit succeeded" signal
  from a correct audit-trail `count = 0` assertion.
- **Length-enabled / length+count assembly paths via Favourites tab.**
  Covered by the sibling specs.

## Notes for reviewers

- **Same assembly as the Assemblies-tab length test.** `12 x 3" EB Duct Bank`
  is the length-only assembly validated via the Assemblies tab in
  `estimate-assembly-length-takeoff.spec.ts`. Using the same assembly
  keeps the Topaz catalog id and its components list known-good for the
  test user's region and makes the blast radius of a catalog-side
  regression immediately visible across both takeoff paths.
- **Shared helper.** All three Favourites-tab specs (length+count,
  count-only, length-only) use `runFavoritesAssemblyTakeoffFlow` from
  `src/utils/favorites-assembly-takeoff-helpers.ts`. Passing `length`
  only (omitting `count`) causes the helper to skip `panel.fillCount`
  and assert `panel.isCountEnabled()` is `false` — the panel's disabled
  state is explicitly challenged rather than silently trusted.
- **`verifyAuditTrailChildren` is shared.** No new assertion helpers were
  required — the description-only positional child verifier already
  lives in `src/utils/audit-trail-assertions.ts`.
