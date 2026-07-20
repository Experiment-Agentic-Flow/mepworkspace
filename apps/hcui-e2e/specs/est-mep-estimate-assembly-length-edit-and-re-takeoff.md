# EstMep - Estimate Assembly Length Edit + Re-Takeoff (UI) Test Plan

Jira: HON-38422

## Application overview

This test plan extends the **Estimate Assembly Edit + Re-Takeoff** scenario
documented in
[`est-mep-estimate-assembly-edit-and-re-takeoff.md`](./est-mep-estimate-assembly-edit-and-re-takeoff.md)
(HON-38421) to cover the **length-based** variant of the same flow.

Where HON-38421 seeds a **count-only** assembly (`1 x 15A S/P Switch`),
edits its description, and re-takes it off with a different count,
HON-38422 seeds a **length-only** assembly (`12 x 3" EB Duct Bank`),
edits its description, and re-takes it off with a different length.
The count input is fully disabled for this assembly type — filling
length alone is sufficient to enable the Commit button.

UI surfaces used by this test are identical to HON-38421; no new POMs or
fixtures are required.

---

## Test steps

| #   | Action                                                                                                                                                                                                                                                                                    | Verification                                                                                                                     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `sharedTakeoffEstimate` fixture creates an Estimate via API                                                                                                                                                                                                                               | Estimate id available                                                                                                            |
| 2   | Navigate to the Estimate detail page                                                                                                                                                                                                                                                      | `/estimate-takeoff` loads; `EstimatePage.waitForReady()` resolves                                                                |
| 3   | Open Assemblies tab → ensure Trimble Assemblies provider → search for `assemblyDescription` → `selectResultByDescription` → click Takeoff                                                                                                                                                 | Panel opens                                                                                                                      |
| 4   | Fill **length = 10**, leave count = 0, click Commit                                                                                                                                                                                                                                       | `POST /estimatelineitem/v1/{estimateId}/assemblies/create` returns `{ header: { id, itemDescription, ... }, components: [...] }` |
| 5   | Open Audit Trail tab → assert seeded row has `length=10`, `count=0`, `origin=Manual`, `drawingId=No drawing`                                                                                                                                                                              | Polling assertion passes                                                                                                         |
| 6   | Select seeded row → click Edit Assembly → fill new description → click Commit                                                                                                                                                                                                             | `POST /estimatelineitem/v2/assemblylineitem/update` returns `{ id }` echo; id === seed id                                        |
| 7   | Open Audit Trail tab → assert edited row has `length=10`, `count=0`, `origin=Manual`, `drawingId=No drawing`                                                                                                                                                                              | Same stable-subset check; description cell now shows `editedDescription`                                                         |
| 8   | Open Estimate Assemblies tab → select edited row → click Takeoff → fill **length = 20** → click Commit                                                                                                                                                                                    | `POST /estimatelineitem/v1/{estimateId}/assemblies/create` returns new parent id ≠ seed id                                       |
| 9   | Open Audit Trail tab → assert row count for `editedDescription` = 2; lengths across both rows = `[10, 20]` (order-independent); `origin` across both rows = `["Manual", "Manual"]` (order-independent); `drawingId` across both rows = `["No drawing", "No drawing"]` (order-independent) | `assertRowFieldValuesForDescription` and `assertRowTextValuesForDescription` calls pass                                          |
| 10  | Explicit in-test delete of all created line item ids via `estimatesApi.deleteLineItems` (happy path); `lineItemCleanup` fixture teardown repeats this if the test fails before Step 10                                                                                                    | Estimate left in its original state                                                                                              |

---

## Assembly under test

```
assemblyDescription = '12 x 3" EB Duct Bank'
editedDescription   = '12 x 3" EB Duct Bank - Estimate Assembly'
seedLength          = "10"
reTakeoffLength     = "20"
```

This is a **length-only** Trimble Assembly whose count input is fully
disabled. Filling the length field alone is sufficient to enable Commit.
Two guard assertions fire at seed time:

- `isLengthEnabled() → true` — fails fast if the catalog removes the length dimension.
- `isCountEnabled() → false` — fails fast if the catalog reclassifies this entry as a length+count composite.

---

## Endpoints exercised

| Step           | Action                          | Endpoint                                                                      |
| -------------- | ------------------------------- | ----------------------------------------------------------------------------- |
| 3–4 — Seed     | Initial length assembly takeoff | `POST /estimatelineitem/v1/{estimateId}/assemblies/create`                    |
| 6 — Edit       | Update existing assembly        | `POST /estimatelineitem/v2/assemblylineitem/update`                           |
| 8 — Re-takeoff | Create new assembly line item   | `POST /estimatelineitem/v1/{estimateId}/assemblies/create` (same as Step 3–4) |

> **Note:** This assembly type uses the v1 `/assemblies/create` path for
> both the seed and re-takeoff commits, but the v2 `/assemblylineitem/update`
> path for the edit. This split is not documented in the application source;
> it was discovered via browser Network tab inspection during test authoring.

`waitForResponse` predicates use the end-of-path anchor `(?:\?|$)` to
exclude the sibling POSTs that fire from the same panel
(`/calculate-pricelabor`, `/replace`, `/replaceAssembly`).

---

## Why we MUST mutate the description in the Edit step

See HON-38421 spec for the full rationale. In brief: the Estimate
Assemblies tab filters on `catalog === EstimateAssembly`. The
`updateAssemblyTakeoff` orchestrator only flips `catalog` when the user
makes a "material" edit such as the description. Editing JUST the length
keeps the assembly on `TrimbleAssemblies` catalog; the row would never
appear in Step 8's Estimate Assemblies tab.

---

## Audit-trail expected values

| Field             | After seed (Step 4)   | After edit (Step 6) | Re-takeoff (Step 8) |
| ----------------- | --------------------- | ------------------- | ------------------- |
| `itemDescription` | `assemblyDescription` | `editedDescription` | `editedDescription` |
| `length`          | `10`                  | `10`                | `20`                |
| `count`           | `0`                   | `0`                 | `0`                 |
| `origin`          | `Manual`              | `Manual`            | `Manual`            |
| `drawingId`       | `No drawing`          | `No drawing`        | `No drawing`        |

---

## Timeout budget

`test.setTimeout(300_000)` — same as HON-38421. The three POSTs
(seed create, update, re-takeoff create) are individually fast; the
budget is dominated by the initial `goToEstimate` dblclick retry window
and the audit-trail polling gates.

---

## Cleanup

Step 10 of the test body explicitly calls `estimatesApi.deleteLineItems` with
all created ids (seed parent + children, re-takeoff parent + children) on the
happy path. The `lineItemCleanup` Playwright fixture repeats this automatically
in teardown if the test fails before reaching Step 10, ensuring no stale
line items are left in the shared estimate. The edit POST is an in-place
mutation so it adds no new ids to the set.
