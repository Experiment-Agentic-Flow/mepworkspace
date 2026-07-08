# EstMep - Assembly Length Takeoff (UI) Test Plan

Jira: HON-38341

## Application overview

This test plan extends the assembly takeoff scenario documented in
[`est-mep-estimate-assembly-takeoff.md`](./est-mep-estimate-assembly-takeoff.md)
(HON-38340 — length+count assembly) to cover the **length-only** assembly
takeoff workflow. Where HON-38340 takes off `1 1/2" PVC in Slab - 3 #1 THHN
Copper` (a length+count assembly with both inputs enabled), HON-38341 takes
off `12 x 3" EB Duct Bank` whose count input is **disabled** on the takeoff
panel — only length is supplied before committing.

The UI surface, backend flow, and cleanup strategy are identical to
HON-38340. This document records only the differences specific to
HON-38341.

UI surface used by this test:

- **Assemblies tab content** (`#assembliesTakeoffContainer`) — same search
  component as HON-38340.
  - **Provider dropdown** (`ng-select#content-sources`) — Trimble Assemblies
    provider selected by `ensureTrimbleAssembliesProvider`.
  - **Search input** (`#contentSearchInput`) and **Search button**
    (`#btnSearch`).
  - **Results panel** (`#results-panel-view`) — row selected via
    `selectResultByDescription` (exact-match, not first-result) so a catalog
    reorder fails the test loudly rather than silently switching the seed.
  - **Takeoff button** (`#buttonAddItem`).

- **Assembly takeoff side panel** (`#assemblyTakeoffPanel`).
  - For a **length-only** assembly, `<mep-takeoff-measure>` mounts with
    `isMeasureTypeVisible="false"` (a plain HTML string attribute, not an
    Angular property binding — the component reads it via `@Input()` as a
    string and coerces to boolean internally), so BOTH inputs are rendered in the DOM.
    However the count `dx-number-box` has its form control **disabled**
    (`isCountDisabled = true` for a length-based `assemblyType`), so only
    the length input is filled. The test does NOT call `fillCount` — the
    helper skips it when `count` is not supplied.
  - **Commit** button: `#submitButton` scoped inside `#assemblyTakeoffPanel`.

- **Audit Trail grid** (`#auditTrailGrid`) — same surface as HON-38340.
  The parent row's `count` cell is expected to be **empty** (normalised to
  `0`) because no count was entered for a length-only assembly.

### Backend flow

Identical to HON-38340:

```
takeoffCommitted (assemblies/data-access)
  → generateLineItem (orchestrator/data-access)
  → createAssembly  (estimate/data-access)
  → POST /estimatelineitem/v1/<estimateId>/assemblies/create
```

The POST returns `{ header: EstimateLineItem, components: [] }`. The
`header.id` is the parent line item id; `components` carries the
per-component child line items. Both are stashed by `lineItemCleanup` for
deterministic teardown.

### Shared helper

The core flow is driven by `runAssemblyTakeoffFlow` from
`src/utils/assembly-takeoff-helpers.ts`, which is also used by HON-38340
(length+count) and will be reused by HON-38342 (count-only). The helper
accepts an optional `count` parameter; omitting it causes the helper to
skip `panel.fillCount`, which is the correct behaviour for this
length-only assembly.

## Test scenarios

### 1. Take off a length-only assembly via UI and verify the audit-trail grid

**Spec:** `src/tests/est-mep/estimate-assembly-length-takeoff.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts`

**Worker-scoped fixture:** `sharedTakeoffEstimate`

**Pre-conditions**

Same as HON-38340. Additionally:

- The `12 x 3" EB Duct Bank` assembly must be available in the Trimble
  Assemblies catalog for the seeded estimate's region/industry pairing
  (US Electrical). If the assembly is not present, the
  `selectResultByDescription` call will time out with a clear "no row
  matching description" error.

**Steps**

> **Step-numbering note:** This spec lists 13 steps; `runAssemblyTakeoffFlow`
> in `assembly-takeoff-helpers.ts` documents 11 JSDoc steps. The difference is
> intentional: the helper collapses spec steps 1–2 (navigate + double-click)
> into a single JSDoc step and treats the audit-trail baseline capture (step 3
> here) as its own JSDoc step 3. Steps 6–9 in the spec map to JSDoc steps 6–7
> (search/select/takeoff and fill). The listener registration (step 10 here) is
> JSDoc step 8. Steps 11–13 map to JSDoc steps 9–11 (commit, panel close,
> audit trail).

1. Navigate to `/all-estimates` and wait for the seeded Estimate's row.
2. Double-click the estimate (lands on `/estimate-takeoff`).
3. Capture the audit-trail row count baseline (temporary tab switch to the
   Audit Trail tab before opening the Assemblies tab).
4. Click the **Assemblies** tab (`#assembliesTakeoff`).
5. Verify (and if necessary explicitly select) **Trimble Assemblies** in the
   provider dropdown.
6. Type `12 x 3" EB Duct Bank` into the search input (`#contentSearchInput`)
   and click **Search** (`#btnSearch`).
7. Select the result row via `selectResultByDescription('12 x 3" EB Duct Bank')`.
   The **Takeoff** button becomes enabled automatically once a row is selected
   (`clickTakeoff()` asserts `toBeEnabled` internally before clicking).
8. Click **Takeoff**. The assembly takeoff panel opens with the length
   input visible and enabled; the count input is visible but **disabled**
   (this is a length-only assembly).
9. Fill **Length** (`[data-test-input="length"]`) with `10`. The count
   input is not filled — it is disabled for this assembly type.
10. Register a `page.waitForResponse(...)` listener for
    `POST /estimatelineitem/v1/<estimateId>/assemblies/create` — HON-38228
    race-prevention pattern. The listener is registered here, immediately
    before Commit, so that steps 6–9 (search, select, takeoff, fill) do not
    erode the 60 s timeout. The `/assemblies/create` POST is only dispatched
    by the Commit click itself, so this is the earliest safe registration point.
11. Click **Commit** (`#submitButton` scoped to `#assemblyTakeoffPanel`).
    Capture the response: stash the parent id and all child ids via
    `lineItemCleanup.stashIds`.
12. Confirm the panel auto-closes.
13. Switch to the **Audit Trail** tab.

**Expected outcomes**

- A new audit-trail row exists whose `itemDescription` cell exactly matches
  `12 x 3" EB Duct Bank`.

- The audit-trail row count increased by at least 1 compared to the
  pre-commit baseline (delta assertion — robust against stale rows from a
  previous worker run if cleanup failed).

- That parent row's cells reflect the typed Length and the absent Count:

  | Column      | Expected value | Why                                                      |
  |-------------|----------------|----------------------------------------------------------|
  | `length`    | `10`           | Length typed in step 10.                                 |
  | `count`     | `0`            | Empty cell normalised to 0 — no count for length-only.   |
  | `origin`    | `Manual`       | No graphical takeoff. Mirrors HON-38253 / HON-38322.     |
  | `drawingId` | `No drawing`   | No drawing linked.                                       |

  The `catalog` column and derived columns (`netPrice`, `priceTotal`,
  `laborTotal`, `discountMultiplier`) are **not** asserted — same rationale
  as HON-38340.

**Cleanup (happy path)**

`lineItemCleanup.deleteAll(estimatesApi)` is called at the end of the test
body on the happy path. This also proves the delete API is reachable.

**Cleanup (failure path)**

The `lineItemCleanup` fixture's own teardown drains any remaining stashed
ids automatically. Cleanup failures are logged via `console.error` but do
not fail the test result.

**Cleanup (worker teardown)**

The `sharedTakeoffEstimate` fixture deletes the Estimate and its parent
Trimble Connect project when the worker exits.

## Non-goals for this test

- **Count input assertion** — the count input is disabled; the test does
  not assert `panel.isCountEnabled() === false` explicitly, but the helper
  intentionally skips `fillCount` so a future enablement of the input would
  cause the audit-trail `count` cell to carry a non-zero value and fail the
  `count: 0` assertion loudly.
- **Child-row assertions in the Estimate Items grid** — out of scope,
  same rationale as HON-38340.
- **Derived audit-trail columns** — formula varies by region / locale.
- **Graphical (drawing-based) assembly takeoff** — out of scope.
- **Editing an existing assembly takeoff** — out of scope.
- **WBS column verification** — environment-dependent.
