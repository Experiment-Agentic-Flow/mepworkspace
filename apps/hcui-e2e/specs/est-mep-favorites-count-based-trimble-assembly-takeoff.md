# EstMep - Favourites Tab Count-Only Trimble Assembly Takeoff (UI) Test Plan

Jira: HON-38426

## Application overview

This scenario covers the same **Favourites tab** surface as HON-38428
(`est-mep-favorites-assembly-takeoff.md`), but against a **count-only**
Trimble Assembly instead of a length+count assembly.

The UI surface, backend resources, and flow are identical to HON-38428;
the differences are captured in the [Test scenarios](#test-scenarios)
section.

HCUI's Estimate detail page (`/estimate-takeoff`) opens when a user
double-clicks an Estimate row. The Favourites tab (`#favoritesTakeoff`)
is a list-picker surface — the user selects a pre-curated favourites list
from the left filter tree, which populates a results grid on the right.
Selecting a result row and clicking **Takeoff** opens the Assembly Takeoff
side panel (`<mep-assembly-takeoff-panel>`, `#assemblyTakeoffPanel`).

For a **count-only** assembly the panel's length input is disabled
(`isLengthDisabled = true`). Only the count input accepts input; clicking
**Commit** dispatches the same
`POST /estimatelineitem/v1/<estimateId>/assemblies/create` saga as
HON-38428.

See `est-mep-favorites-assembly-takeoff.md` for the full surface
description, selector rationale, and backend flow. Only the differences
from that spec are documented here.

## Key differences from HON-38428

| Aspect               | HON-38428 (length+count)                | HON-38426 (count-only)                |
| -------------------- | --------------------------------------- | ------------------------------------- |
| Assembly             | `1 1/2" PVC in Slab - 3 #1 THHN Copper` | `1 x 15A S/P Switch (1/2" EMT)`       |
| `testData` key       | `trimbleAssemblyNameLengthAndCount`     | `trimbleAssemblyNameCount`            |
| Panel inputs         | Length **and** Count                    | Count **only** (length disabled)      |
| Audit trail `length` | `10`                                    | `0` (empty cell — normalised to zero) |
| Audit trail `count`  | `5`                                     | `5`                                   |
| Shared helper        | `runFavoritesAssemblyTakeoffFlow`       | `runFavoritesAssemblyTakeoffFlow`     |

## Backend flow

Identical to HON-38428. See `est-mep-favorites-assembly-takeoff.md`
§ "Backend flow" for the full detail on the favourites list creation,
pre-test reset, and Topaz catalog search flow.

The only backend difference: the count-only assembly
(`1 x 15A S/P Switch (1/2" EMT)`) resolves to a different Topaz
`assemblyId` from the length+count assembly. The
`favoritesApi.addAssemblyByDescription` call handles the catalog search
transparently — no change to the API helper is required.

## Test scenarios

### 1. Take off a count-only Trimble Assembly from a favourites list and verify the audit trail

**Spec:** `src/tests/est-mep/favorites-count-based-trimble-assembly-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts`

**Worker-scoped fixture:** `sharedTakeoffEstimate` (non-drawing estimate).

**Per-test fixture:** `favoritesApi` provisions the favourites list;
`lineItemCleanup` manages line-item deletion on both happy and failure paths.

**Pre-conditions**

All pre-conditions from HON-38428 apply. Additionally:

- `envConfig.testData.trimbleAssemblyNameCount` is non-empty and equals
  `"1 x 15A S/P Switch (1/2\" EMT)"` — the count-only Trimble assembly
  already validated via the Assemblies tab in HON-38342.

**Steps**

1. **(API setup — `beforeEach`)**
   1. Call `favoritesApi.deleteRunCreatedListsForCurrentUser()` — prefix-scoped
      reset of run-created favourites lists (same rationale as HON-38428).
   1. Call `favoritesApi.createList("FavouriteList-<runId>")`.
   1. Call `favoritesApi.addAssemblyByDescription(list.id,
"1 x 15A S/P Switch (1/2\" EMT)")`. The helper resolves the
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
   immediately before step 9 (HON-38228 race-prevention pattern).

9. Fill **Count** (`[data-test-input="count"]`) with `5`.
   The **Length** input is disabled for this count-only assembly — do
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
  | `length`    | `0`            | Count-only assembly — no length input was filled; cell renders empty, normalised to 0. |
  | `count`     | `5`            | Count typed in step 9.                                                                 |
  | `origin`    | `Manual`       | No graphical takeoff performed.                                                        |
  | `drawingId` | `No drawing`   | Non-drawing estimate.                                                                  |

  The `catalog` column is not asserted (same rationale as HON-38428).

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
  not asserted (same rationale as HON-38428).

**Cleanup**

- **Line items** (`afterTest` / fixture teardown) — `lineItemCleanup.deleteAll(estimatesApi)`
  on the happy path; fixture teardown handles the failure path automatically.
- **Favourites list** (`afterEach`) — `favoritesApi.deleteList(favoriteListIdForCleanup)`.
  Best-effort (try/catch) so a transient 500 does not mask the test result.

## Non-goals for this test

All non-goals from HON-38428 apply. Additionally:

- **Length-input interaction.** The length input is disabled for count-only
  assemblies. This test does not verify the disabled state of the input
  beyond the implicit "we did not fill it and the commit succeeded" signal
  from a correct audit-trail `length = 0` assertion.
- **Length-enabled assembly path via Favourites tab.** Covered by HON-38428.
- **Length+count assembly path via Favourites tab.** Covered by HON-38428.

## Notes for reviewers

- **Same assembly as HON-38342.** `1 x 15A S/P Switch (1/2" EMT)` is the
  count-only assembly validated via the Assemblies tab in HON-38342
  (`estimate-assembly-count-takeoff.spec.ts`). Using the same assembly
  keeps the Topaz catalog id and its components list known-good for the
  test user's region (US/CA Electrical NA) and makes the blast radius of
  a catalog-side regression immediately visible across both takeoff paths.
- **Shared helper.** Both HON-38428 and HON-38426 use
  `runFavoritesAssemblyTakeoffFlow` from
  `src/utils/favorites-assembly-takeoff-helpers.ts`. Passing `count`
  only (omitting `length`) causes the helper to skip `panel.fillLength`
  — the panel's disabled state is never challenged, matching the
  pattern `runAssemblyTakeoffFlow` uses for count-only assemblies.
- **`verifyAuditTrailChildren` is now shared.** The description-only
  positional child verifier previously lived as a module-scoped function
  in `favorites-assembly-takeoff.spec.ts` and a copy in
  `trimble-recommendations-drilldown-takeoff.spec.ts`. It was promoted
  to `src/utils/audit-trail-assertions.ts` as part of this ticket's
  refactoring pass so all three Favourites-tab tests share a single
  implementation.
