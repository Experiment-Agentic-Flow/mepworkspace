# EstMep - Custom Library Item Takeoff (UI) Test Plan

Jira: HON-38417

## Application overview

HCUI's Estimate detail page (`/estimate-takeoff`) opens when a user
double-clicks an Estimate row from the All Estimates grid
(`/all-estimates`) or from a project's Estimates list. The page exposes
a left sidebar of takeoff sources; HON-38417 enters via the **Items**
tab (`#estimateTakeoffSearch`) — the same catalog-search surface
HON-38344 exercises against the "Trade Service" provider. See
`est-mep-estimate-trade-service-item-takeoff.md` for the full sidebar
inventory, the "library" vs "Items" i18n note, and the Library Takeoff
side panel control table — those are unchanged here.

### What is a Custom Library?

The **Custom Library** is the user-owned half of the Item Library
feature. While the **Trimble Library** (also reachable from the Items
tab via the "Trimble Library" provider) is a vendor-curated read-only
catalog, the Custom Library lets a user create their own folders, item
lists, and items via the Item Library page. The two providers share
the same Item Library backend (`/contentlistmanager`), distinguished
only by the `categories` filter on each list:

| Provider name (UI) | Internal codename / category constant                          | Notes                                               |
| ------------------ | -------------------------------------------------------------- | --------------------------------------------------- |
| Trade Service      | `topazComponent` / Topaz Component provider                    | Vendor catalog (HON-38344).                         |
| Trimble Library    | `TrimbleContentExplorer` / `TRIMBLE_LIBRARY` category          | Vendor-curated user-readable catalog. Out of scope. |
| Custom Library     | `ItemLibrary` provider key / `Estimating:ItemLibrary` category | User-owned. **This scenario.**                      |

The "Custom Library" provider name comes from
`libs/shared/estimating/content-provider/item-library/feature/src/lib/`
`assets/i18n/en-US.json` → `"providerName": "Custom Library"`.
The internal codename "Item Library" survives in the source tree but
never surfaces in the UI; the en-US label "Custom Library" is what
appears in the Items-tab provider dropdown AND in the audit-trail
Source column (the latter via `apps/hcui/src/assets/i18n/en-US.json`
→ `"CustomLibrary": "Custom Library"`, keyed off the line item's
`catalog === Catalog.ItemLibrary` value).

### Custom Library hierarchy and the List Management service

Custom Library data is stored in the **List Management** microservice
at `${platformServicesUrl}/contentlistmanager` (verified in
`libs/shared/content/list-management/tokens.ts`). The shape is a
folder / item-list / item tree:

```
Custom Library (category: Estimating:ItemLibrary)
└── ItemList (POST /contentlist/lists)
    └── Item (POST /contentlist/lists/{listId}/items)
```

For HON-38417 we work at the **list-level** (Interpretation B,
confirmed by the spec author): a fresh top-level item list is created
via API, exactly one count-based item is added inside it, and both are
cleaned up in `afterEach`. The shared `sharedTakeoffEstimate` worker
fixture handles the parent Estimate / Project / LayersTree.

## Backend flow

### Setup (API)

Two backend resources are provisioned before the UI flow starts:

1. **The Estimate** — `sharedTakeoffEstimate` (worker-scoped) seeds a
   Trimble Connect project + Estimate + LayersTree exactly as in
   HON-38253 / HON-38344. No change here.

2. **The Custom Library** — `customLibrariesApi` (per-test) creates
   one item list and one count-based item inside it:

   ```
   POST  /contentlistmanager/contentlist/lists
   {
     "categories": ["Estimating:ItemLibrary"],
     "description": "E2E-CustomLibrary-<runId>",
     "parentId": null
   }
   ```

   ```
   POST  /contentlistmanager/contentlist/lists/{listId}/items
   {
     "description": "E2E-CustomLibrary-<runId>",
     "source": "ItemLibrary",
     "itemProps": { /* defaults from ItemLibraryListItemResolver */,
                    "measureType": "count" }
   }
   ```

   The `itemProps` shape mirrors
   `libs/shared/estimating/content/item-library/feature/src/lib/`
   `services/item-library-list-item.resolver.ts` so the audit-trail
   row produced by takeoff has the same pricing / labor defaults a
   UI-created item would have.

   The list and item share the same description (`E2E-CustomLibrary-<runId>`).
   The UI search step (5 below) types this description; with a single
   item in a single list, "the first result" is unambiguous regardless
   of the provider's ordering rules.

### Residual cleanup (API, top of each test)

Per the test plan ("Clean up the residual Custom Library if there
are any before Step 1"), the test calls
`customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-")` at the
start of the run. This deletes every list whose description starts
with the test prefix and is owned by the test user — covering
artefacts left behind when a prior run crashed before reaching its
`afterEach` cleanup.

The 4-character minimum-prefix guard inside
`CustomLibraries.deleteResidualLists` rejects accidental empty /
single-char calls so a typo cannot wipe every list the user owns.

### Takeoff (UI → backend)

The takeoff flow itself mirrors HON-38344 step-for-step: the user
selects a result row in the Items tab, clicks Takeoff, the Library
Takeoff side panel opens, count is typed, Commit is clicked, and the
orchestrator's `GenerateLineItemOrchestratorEffects` /
`EstimateTakeoffAction.createLineItem` chain issues
**`POST /estimatelineitem/v1/{estimateId}/components/create`** with
the Item Library payload.

The only material difference from HON-38344 is the source provider —
`Catalog.ItemLibrary` instead of `Catalog.TopazComponent` — which
flows through the response's `catalog` field and surfaces in the
audit-trail Source column as the en-US string `"Custom Library"`.

## Test scenarios

### 1. Take off a count-based Custom Library item via UI and verify the audit-trail row

**Spec:** `src/tests/est-mep/estimate-custom-library-item-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (page-level seed
shared by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` provisions the
Trimble Connect project + Estimate + LayersTree via the platform APIs
once per worker.

**Per-test fixture:** `customLibrariesApi` provisions the Custom
Library list + item via the List Management API at the top of each
test. Cleanup deletes the list (cascading to the item) in `afterEach`.

**Pre-conditions**

- All pre-conditions from `est-mep-estimate-trade-service-item-takeoff.md`
  apply (live Cognito UI login, prod-guard, LayersTree).
- The seeded Estimate's region / industry pairing includes the
  Custom Library provider. The Custom Library provider is universal
  (it does not depend on a vendor catalog), so any region / industry
  the takeoff test suite exercises today is supported.

**Steps**

1. **(API setup, per-test)** Call
   `customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-")` to
   clean up artefacts from any prior failed run, then
   `customLibrariesApi.createCountBasedCustomLibrary(name)` where
   `name = "E2E-CustomLibrary-<runId>"`. Captures the resulting
   `list.id` and `item.id` for the `afterEach` cleanup.
2. Navigate to `/all-estimates` and wait for the seeded Estimate row
   to surface.
3. Double-click the seeded Estimate's row to reach
   `/estimate-takeoff` (same resilient dblclick + resolver gate that
   HON-38253 / HON-38344 document).
4. Click the **Items** tab (`#estimateTakeoffSearch`).
5. Select **"Custom Library"** in the provider dropdown via
   `LibraryTabPage.ensureProvider("Custom Library")`. The dropdown
   default depends on the test user's stored
   `rememberLastUsedProvider` value — `ensureProvider` is idempotent,
   so this is safe whether the previous worker test left the
   dropdown on Trade Service, Custom Library, or anything else.
6. Type the Custom Library name (`E2E-CustomLibrary-<runId>`) into
   the search input and click Search. Wait for the search-spinner
   overlay to retract.
7. Click the first (and only) result row in the results grid.
8. Click **Takeoff** (`#buttonAddItem`).
9. Register a `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v1/{estimateId}/components/create` **before**
   the Commit click — HON-38228 race-prevention pattern.
10. On the library takeoff panel (`#libraryTakeoffPanel`):
    - Verify the measure-type dropdown is on **"Count Based"** (the
      default for the count-based item we created). Use
      `ensureCountBasedMeasure` for idempotency.
    - Type **`5`** into the count input.
    - Click **Commit**.
11. Capture the `id` and `itemDescription` from the create response.
12. Switch to the **Audit Trail** tab.

**Expected outcomes**

- The create POST returns 2xx with a non-empty `id` and
  `itemDescription` matching the description we sent at item creation
  (`E2E-CustomLibrary-<runId>`).
- The library takeoff panel becomes hidden once the commit succeeds.
- A new audit-trail row exists whose `itemDescription` cell equals
  the description returned by the POST.
- `AuditTrailGridPage.verifyRowFromBackend(created, { extraInvariants:
{ catalog: "Custom Library" } })` matches every column the
  validator covers. The `catalog` invariant pins the Source column
  to its UI-translated value (the raw `created.catalog` comes back
  as `"ItemLibrary"`; the translation lives in en-US.json and is not
  derivable from the response alone).
- `AuditTrailGridPage.expectWbsCellsEmpty(created)` confirms every
  WBS column rendered for this row is empty (we never selected a
  WBS tag on the takeoff panel). This mirrors the WBS stop-gap on
  HON-38344 and will be removed alongside it when full WBS coverage
  lands.

**Cleanup (afterEach)**

- DELETE the estimate line item via
  `estimatesApi.deleteLineItem(estimateId, lineItemId)` using the id
  captured in step 11.
- DELETE the Custom Library list via
  `customLibrariesApi.deleteList(listId)`. The List Management
  service cascades the delete to the item we added in step 1, so we
  do not need to delete the item separately.
- Both cleanup blocks log failures at **error** level (matches the
  HON-38344 pattern) so CI dashboards surface stale resources
  prominently. Each cleanup runs in its own try/catch so a failure
  in one path does not skip the other.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the
  parent Trimble Connect project when the worker exits.

## Non-goals for this test

- **Length-based Custom Library items.** Same shape as HON-38417 but
  with `measureType: "length"` and a length quantity. A follow-up
  ticket can add this once the count-based variant is stable; the
  `CustomLibraries` API client already exposes the symmetry via a
  private `createCustomLibraryWithItem(name, "length")` helper.
- **Folders / hierarchical Custom Libraries.** The List Management
  API supports nested lists via `parentId`, but every HON-38417
  scenario lives at the top level (`parentId: null`). Hierarchical
  flows are a separate ticket.
- **Multi-item Custom Libraries.** Step 6 of the spec selects "the
  first result"; a multi-item list would force the test to either
  rely on grid ordering or invent disambiguation logic. A future
  scenario that exercises grid ordering should add that as an
  explicit assertion rather than smuggle it in.
- **Editing the Custom Library item via UI.** Outside the takeoff
  flow this scenario exercises.
- **WBS-aware audit-trail verification.** WBS columns are checked
  for emptiness via `expectWbsCellsEmpty`, but full WBS coverage
  (subscribing the seed estimate to real trees and asserting
  populated values) is out of scope for HON-38417; tracked
  separately. See _Expected outcomes_ above and the WBS block in
  `audit-trail-fields.ts`. NOTE: catalog-supplied columns
  (`catalogNumber`, `componentProperties.*`, pricing / labor) ARE
  verified via the backend-driven `verifyRowFromBackend` —
  whatever the create POST returns is asserted against the grid.
  Step 1b explicitly populates `catalogNumber`, `unitPrice`,
  `netPrice`, and `laborHours` with non-trivial values precisely
  so this coverage exercises real data, not the resolver's
  all-zero defaults. The non-goal is hand-verifying those columns
  against hard-coded Expected values; the validator does it
  dynamically.

## Notes for reviewers

- This PR is **stacked on `feature/HON-38344`** (recommended branching
  strategy for this ticket). The diff against `develop` therefore
  includes the HON-38344 work; the diff against `feature/HON-38344`
  is the HON-38417-only delta (Custom Library API client, fixture,
  POM rename, new spec doc + spec). Reviewers should diff against
  `feature/HON-38344` for the focused review.
- `LibraryTabPage.ensureTradeServiceProvider()` was renamed to
  `ensureProvider(name)` so HON-38344 and HON-38417 share one
  parameterised method instead of duplicating the open + select
  flow per provider. The HON-38344 spec was updated to the new
  signature in this PR.
- No new env-config field is required for the List Management
  service — it is hosted on the same MEP Platform Services origin
  (`https://<env>-services.trimbleplatform.ninja`) as Estimates and
  Projects. The `customLibrariesApi` fixture reuses
  `envConfig.estimatesApiBaseUrl` and the client appends
  `/contentlistmanager` internally.
- The `Catalog.ItemLibrary` → `"Custom Library"` translation is the
  only audit-trail column that cannot be derived from the create POST
  response — the response carries the raw `"ItemLibrary"` value and
  the UI's i18n file owns the user-facing label. This is passed
  via `extraInvariants` rather than being added to
  `BACKEND_TO_GRID_FIELD` because the translation is provider-
  specific (other providers have different `catalog` raw values) and
  centralising it in the field map would force every provider scenario
  to share one canonical translation table.
