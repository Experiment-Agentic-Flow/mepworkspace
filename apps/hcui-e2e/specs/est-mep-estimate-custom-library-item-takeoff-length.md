# EstMep - Custom Library Length-Based Item Takeoff (UI) Test Plan

Jira: HON-38418

## Application overview

This test plan documents the length-based counterpart to the count-based Custom
Library takeoff scenario covered in
[`est-mep-estimate-custom-library-item-takeoff.md`](./est-mep-estimate-custom-library-item-takeoff.md)
(HON-38417). The UI surface, navigation chain, provider dropdown, and
audit-trail validation strategy are identical; the only material differences
are:

| Dimension                  | Count-based (HON-38417)                        | Length-based (this scenario)                      |
| -------------------------- | ---------------------------------------------- | ------------------------------------------------- |
| API create helper          | `createCountBasedCustomLibrary()`              | `createLengthBasedCustomLibrary()`                |
| `itemProps.measureType`    | `"count"`                                      | `"length"`                                        |
| Library Takeoff panel step | `ensureCountBasedMeasure()` + `fillCount("5")` | `ensureLengthBasedMeasure()` + `fillLength("10")` |
| Audit-trail count cell     | `5`                                            | `0` / empty                                       |
| Audit-trail length cell    | `0` / empty                                    | `10`                                              |
| Library / item name prefix | `E2E-CustomLibrary-`                           | `E2E-CL-Length-`                                  |

HCUI's Estimate detail page (`/estimate-takeoff`) opens when a user
double-clicks an Estimate row from the All Estimates grid (`/all-estimates`).
The page exposes a left sidebar of takeoff sources; this scenario enters via
the **Items** tab (`#estimateTakeoffSearch`) — the same catalog-search surface
HON-38417 exercises. See `est-mep-estimate-custom-library-item-takeoff.md` for
the full sidebar inventory, the Custom Library hierarchy notes, and the
Library Takeoff side panel control table — those are unchanged here.

### What is a length-based Custom Library item?

A length-based item has `itemProps.measureType === "length"`. When a user
selects such an item and clicks Takeoff, the Library Takeoff side panel
(`#libraryTakeoffPanel`) mounts the **Length** `<dx-number-box>` input
(`[data-test-input="length"]`) instead of the Count input. The user enters a
length value and clicks Commit. The resulting audit-trail row carries:

- `assemblyLength` equal to the entered length value
- `count` equal to `0` (count-based quantity is unused for length items)

This is the mirror of the count-based path, where `count` is set and
`assemblyLength` is `0`.

### Custom Library hierarchy and the List Management service

Identical to HON-38417. Data lives at
`${platformServicesUrl}/contentlistmanager`. Shape:

```
Custom Library (category: Estimating:ItemLibrary)
└── ItemList  (POST /contentlist/lists)
    └── Item  (POST /contentlist/lists/{listId}/items,  measureType: "length")
```

The `sharedTakeoffEstimate` worker fixture handles the parent Estimate /
Project / LayersTree.

---

## Backend flow

### Setup (API)

Two backend resources are provisioned before the UI flow starts:

1. **The Estimate** — `sharedTakeoffEstimate` (worker-scoped) seeds a Trimble
   Connect project + Estimate + LayersTree exactly as in HON-38417.

2. **The Custom Library** — `customLibrariesApi` (per-test) creates one
   item list and one **length-based** item inside it:

   ```
   POST  /contentlistmanager/contentlist/lists
   {
     "categories": ["Estimating:ItemLibrary"],
     "description": "E2E-CustomLibrary-Length-<runId>",
     "parentId": null
   }
   ```

   ```
   POST  /contentlistmanager/contentlist/lists/{listId}/items
   {
     "description": "E2E-CustomLibrary-Length-<runId>",
     "source": "ItemLibrary",
     "itemProps": { /* defaults from ItemLibraryListItemResolver */,
                    "measureType": "length" }
   }
   ```

   The `itemProps` shape mirrors
   `libs/shared/estimating/content/item-library/feature/src/lib/`
   `services/item-library-list-item.resolver.ts`. The list and item share the
   same description so the UI search step (Step 5) can type one string and
   receive exactly one result row.

### Residual cleanup (API, top of each test)

The test calls
`customLibrariesApi.deleteResidualLists("E2E-CL-Length-")` at the
start of each run. The prefix `"E2E-CL-Length-"` satisfies the
cross-spec isolation rule: neither it nor the count-based prefix
`"E2E-CustomLibrary-"` is a `startsWith`-prefix of the other — in
either direction — so no spec's cleanup can accidentally delete
another spec's freshly created lists.

### Takeoff (UI → backend)

The takeoff flow mirrors HON-38417 step-for-step with one branch change at
Step 7: the measure-type dropdown is switched to **"Length Based"** via
`ensureLengthBasedMeasure()` and the length quantity is entered via
`fillLength()`. The same
**`POST /estimatelineitem/v1/{estimateId}/components/create`** endpoint is
called by the orchestrator's `GenerateLineItemOrchestratorEffects` /
`EstimateTakeoffAction.createLineItem` chain.

The resulting line item's `catalog` field is `"ItemLibrary"`, which the
audit-trail grid translates to `"Custom Library"` via the en-US i18n file —
identical to the count-based scenario.

---

## Test scenarios

### 1. Take off a length-based Custom Library item via UI and verify the audit-trail row

**Spec:** `src/tests/est-mep/estimate-custom-library-item-takeoff-length.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts` (page-level seed shared
by every Estimate-detail UI scenario)

**Worker-scoped fixture:** `sharedTakeoffEstimate` provisions the Trimble
Connect project + Estimate + LayersTree via the platform APIs once per worker.

**Per-test fixture:** `customLibrariesApi` provisions the Custom Library
list + item via the List Management API at the top of each test. Cleanup
deletes the list (cascading to the item) in `afterEach`.

**Pre-conditions**

- All pre-conditions from `est-mep-estimate-custom-library-item-takeoff.md`
  apply (live Cognito UI login, prod-guard, LayersTree).
- The seeded Estimate's region / industry pairing includes the Custom Library
  provider. The Custom Library provider is universal (it does not depend on a
  vendor catalog).

**Constants used in the test**

| Constant         | Value                   | Role                                                                                                                                         |
| ---------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `lengthQuantity` | `"10"`                  | Length value entered in the panel input. Non-trivial integer; produces readable `assemblyLength` in the audit-trail row.                     |
| `unitPrice`      | `25.5`                  | Non-trivial decimal; exposes locale-formatting issues in the audit-trail validator.                                                          |
| `laborHours`     | `0.5`                   | Surfaces in Items-tab grid and audit-trail `labor` column.                                                                                   |
| `sizeString`     | `"1/2 in"`              | Typical MEP catalog size string; renders verbatim in the audit-trail `sizeString` cell.                                                      |
| Name prefix      | `E2E-CL-Length-<runId>` | Satisfies the prefix isolation rule: neither `"E2E-CL-Length-"` nor `"E2E-CustomLibrary-"` is a startsWith of the other in either direction. |

**Steps**

1. **(API setup — per test)**
   - **Step 1a (Residual cleanup):** Call
     `customLibrariesApi.deleteResidualLists("E2E-CL-Length-")`
     to delete artefacts from any prior failed run. Each per-list failure is
     logged at `error` level but not thrown.
   - **Step 1b (Provision):** Call
     `customLibrariesApi.createLengthBasedCustomLibrary(customLibraryName, { catalogNumber, size, unitPrice, netPrice, laborHours })`
     where `customLibraryName = "E2E-CL-Length-<runId>"`. Capture
     `list.id` into `createdCustomLibraryListId` (for `afterEach` cleanup)
     after asserting both `list.id` and `item.id` are truthy.

2. **(Step 2 — Estimate via API)** Handled by the worker-scoped
   `sharedTakeoffEstimate` fixture. Assign `sharedTakeoffEstimate.estimateId`
   to `estimateIdForCleanup` as the **first line** of the test body so
   `afterEach` can delete the line item even if a subsequent step throws.

3. **(Step 3 — Navigate)** Navigate to `/all-estimates`, wait for the seeded
   Estimate row, and double-click to reach `/estimate-takeoff`. Wait for
   `EstimatePage.waitForReady()`.

4. **(Step 4 — Items tab)** Call `estimatePage.openLibraryTab()`.

5. **(Step 5 — Provider + Search)** Call
   `itemsTab.ensureProvider("Custom Library")`, then
   `itemsTab.search(customLibraryName)`. Wait for the search overlay to
   retract.

6. **(Step 6 — Select + Takeoff)** Call `itemsTab.selectFirstResult()`.
   Register the `page.waitForResponse(...)` listener for
   `POST /estimatelineitem/v1/{estimateId}/components/create` **before**
   clicking Takeoff (HON-38228 race-prevention pattern). Call
   `itemsTab.clickTakeoff()`.

7. **(Step 7 — Length-based panel)**
   - Call `takeoffPanel.ensureLengthBasedMeasure()` to confirm / switch the
     measure-type dropdown to **"Length Based"**.
   - Call `takeoffPanel.fillLength(lengthQuantity)` to enter `"10"` into the
     length `<dx-number-box>` input.
   - Call `takeoffPanel.clickCommit()`.

8. **(Step 8a — Capture response)** Await `createLineItemResponse`.
   `createResponse.ok()`. Parse `created = await createResponse.json()`.
   Assert `created.id` is truthy, then assign `createdLineItemId = created.id`.
   Assert `created.itemDescription === customLibraryName` (equality, not
   just truthy — guards against residual-item collision and server-side
   description mutations).

9. **(Step 8b — Verify the audit-trail grid)**
   - Wait for `takeoffPanel.panel` to be hidden (`toBeHidden`, timeout 15 s).
   - Open the Audit Trail tab via `estimatePage.openAuditTrailTab()`.
   - Call `auditTrail.verifyRowFromBackend(created, { extraInvariants: { catalog: "Custom Library", count: 0, length: 10 } })`.
   - Call `auditTrail.expectWbsCellsEmpty(created)`.

10. **(Step 9 — Cleanup in afterEach)**
    - `estimatesApi.deleteLineItem(estimateIdForCleanup, createdLineItemId)`.
    - `customLibrariesApi.deleteList(createdCustomLibraryListId)`.

**Expected outcomes**

- The create POST returns 2xx with a non-empty `id` and `itemDescription`
  matching `customLibraryName` exactly.
- The Library Takeoff panel becomes hidden once the commit succeeds.
- A new audit-trail row exists whose `itemDescription` cell equals the
  description returned by the POST.
- `AuditTrailGridPage.verifyRowFromBackend(created, { extraInvariants: { catalog: "Custom Library", count: 0, length: 10 } })`
  matches every column the validator covers. The `catalog` invariant pins
  the Source column to its UI-translated value (`"ItemLibrary"` raw →
  `"Custom Library"` en-US). The `count: 0` and `length: 10` invariants
  are required for length-based items — the default `BACKEND_TO_GRID_FIELD`
  mapping routes `quantity → count` and `assemblyLength → length`, which
  is inverted for this scenario, so explicit overrides are needed.
- The audit-trail row's `assemblyLength` cell reflects the entered length
  value (`10`); the `count` cell is `0` / empty.
- `AuditTrailGridPage.expectWbsCellsEmpty(created)` confirms every WBS
  column is empty.

**Cleanup (afterEach)**

- DELETE the estimate line item via
  `estimatesApi.deleteLineItem(estimateId, lineItemId)` using the id captured
  in step 8.
- DELETE the Custom Library list via
  `customLibrariesApi.deleteList(listId)`. The List Management service
  cascades the delete to the item, so the item does not need separate
  deletion.
- Both cleanup blocks run in independent try/catch blocks and log failures at
  `error` level. A failure in one path does not skip the other.

**Cleanup (worker teardown)**

- The `sharedTakeoffEstimate` fixture deletes the Estimate and the parent
  Trimble Connect project when the worker exits.

---

## Non-goals for this test

- **Count-based Custom Library items.** Covered by HON-38417
  (`estimate-custom-library-item-takeoff.spec.ts`).
- **Folders / hierarchical Custom Libraries.** Lives at top level
  (`parentId: null`); nested flows are a separate ticket.
- **Multi-item Custom Libraries.** A single item per list keeps the search
  result deterministic.
- **Editing the Custom Library item via UI.** Outside the takeoff flow.
- **WBS-aware audit-trail verification.** WBS columns are checked for
  emptiness only; full WBS coverage is tracked separately.
- **Extended cost column hand-verification.** `verifyRowFromBackend` drives
  the assertion dynamically from the create POST response — no hardcoded
  expected values.
- **Validating the Items-tab results grid columns.** The grid is used only
  to select the item; column content validation is out of scope.
- **Error-path / server-error handling for the POST `/components/create`
  endpoint.** Negative-path coverage (4xx/5xx responses, error toast
  assertions) is intentionally deferred to a dedicated error-scenario ticket.

---

## Notes for implementors

- Use `createLengthBasedCustomLibrary()` — the public wrapper added to
  `src/apis/custom-libraries/custom-libraries.ts` that calls the private
  `createCustomLibraryWithItem(name, "length", overrides)`.
- Use the residual cleanup prefix `"E2E-CL-Length-"`. Neither
  `"E2E-CL-Length-"` nor `"E2E-CustomLibrary-"` is a `startsWith`-prefix
  of the other in either direction, satisfying the cross-spec isolation rule.
- `ensureLengthBasedMeasure()` and `fillLength()` already exist on
  `LibraryTakeoffPanelPage` — no new POM methods are required.
- The `verifyRowFromBackend` + `extraInvariants: { catalog: "Custom Library" }`
  pattern is identical to HON-38417. Copy that block verbatim.
- `generateRunId()` from `../../utils/run-id` must be called inside the test
  body (not at module scope) so each test invocation gets a fresh id.
