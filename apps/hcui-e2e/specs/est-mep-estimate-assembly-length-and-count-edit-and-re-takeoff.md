# EstMep - Estimate Assembly Length + Count Edit + Re-Takeoff (UI) Test Plan

Jira: HON-38423

## Application overview

This test plan extends the **Estimate Assembly Edit + Re-Takeoff** scenario
documented in
[`est-mep-estimate-assembly-edit-and-re-takeoff.md`](./est-mep-estimate-assembly-edit-and-re-takeoff.md)
(HON-38421) and
[`est-mep-estimate-assembly-length-edit-and-re-takeoff.md`](./est-mep-estimate-assembly-length-edit-and-re-takeoff.md)
(HON-38422) to cover the **length+count composite** variant of the same flow.

Where HON-38421 seeds a **count-only** assembly and HON-38422 seeds a
**length-only** assembly, HON-38423 seeds a **length+count composite** assembly
(`1 1/2" PVC in Slab - 3 #1 THHN Copper`) — one where **both** the length and
count inputs are enabled simultaneously. The test fills both fields at seed
time and both at re-takeoff time, then asserts the audit trail carries the
correct length AND count values across both rows.

UI surfaces used by this test are identical to HON-38421 and HON-38422;
no new POMs or fixtures are required.

---

## Test steps

| #   | Action                                                                                                                                                                                                                                                                                                                                             | Verification                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `sharedTakeoffEstimate` fixture creates an Estimate via API                                                                                                                                                                                                                                                                                        | Estimate id available                                                                                                            |
| 2   | Navigate to the Estimate detail page                                                                                                                                                                                                                                                                                                               | `/estimate-takeoff` loads; `EstimatePage.waitForReady()` resolves                                                                |
| 3   | Open Assemblies tab → ensure Trimble Assemblies provider → search for `assemblyDescription` → `selectResultByDescription` → click Takeoff                                                                                                                                                                                                          | Panel opens                                                                                                                      |
| 4   | Guard: assert `isLengthEnabled() === true` AND `isCountEnabled() === true`                                                                                                                                                                                                                                                                         | Both guards pass — fails fast if catalog reclassifies this entry                                                                 |
| 5   | Fill **length = 10** AND **count = 5**, click Commit                                                                                                                                                                                                                                                                                               | `POST /estimatelineitem/v1/{estimateId}/assemblies/create` returns `{ header: { id, itemDescription, ... }, components: [...] }` |
| 6   | Open Audit Trail tab → assert seeded row has `length=10`, `count=5`, `origin=Manual`, `drawingId=No drawing`                                                                                                                                                                                                                                       | Polling assertion passes                                                                                                         |
| 7   | Select seeded row → click Edit Assembly → fill new description → click Commit                                                                                                                                                                                                                                                                      | `POST /estimatelineitem/v2/assemblylineitem/update` returns `{ id }` echo; id === seed id                                        |
| 8   | Open Audit Trail tab → assert edited row has `length=10`, `count=5`, `origin=Manual`, `drawingId=No drawing`                                                                                                                                                                                                                                       | Same stable-subset check; description cell now shows `editedDescription`                                                         |
| 9   | Open Estimate Assemblies tab → select edited row → click Takeoff → fill **length = 20** AND **count = 10** → click Commit                                                                                                                                                                                                                          | `POST /estimatelineitem/v1/{estimateId}/assemblies/create` returns new parent id ≠ seed id                                       |
| 10  | Open Audit Trail tab → assert row count for `editedDescription` = 2; lengths across both rows = `[10, 20]` (order-independent); counts across both rows = `[5, 10]` (order-independent); `origin` across both rows = `["Manual", "Manual"]` (order-independent); `drawingId` across both rows = `["No drawing", "No drawing"]` (order-independent) | `assertRowFieldValuesForDescription` and `assertRowTextValuesForDescription` calls pass                                          |
| 11  | Explicit in-test delete of all created line item ids via `estimatesApi.deleteLineItems` (happy path); `lineItemCleanup` fixture teardown repeats this if the test fails before Step 11                                                                                                                                                             | Estimate left in its original state                                                                                              |

---

## Assembly under test

```
assemblyDescription = '1 1/2" PVC in Slab - 3 #1 THHN Copper'
editedDescription   = '1 1/2" PVC in Slab - 3 #1 THHN Copper - Estimate Assembly'
seedLength          = "10"
seedCount           = 5
reTakeoffLength     = "20"
reTakeoffCount      = 10
```

This is a **length+count composite** Trimble Assembly where both the length and
count inputs are enabled. Two guard assertions fire at seed time:

- `isLengthEnabled() → true` — fails fast if the catalog removes the length dimension.
- `isCountEnabled() → true` — fails fast if the catalog reclassifies this entry as length-only.

This is the inverse guard pattern from HON-38422 (where `isCountEnabled() → false`
was asserted) and distinct from HON-38421 (where `isLengthEnabled() → false` was
implied by the count-only assembly type).

---

## Endpoints exercised

| Step           | Action                                | Endpoint                                                                    |
| -------------- | ------------------------------------- | --------------------------------------------------------------------------- |
| 5 — Seed       | Initial length+count assembly takeoff | `POST /estimatelineitem/v1/{estimateId}/assemblies/create`                  |
| 7 — Edit       | Update existing assembly description  | `POST /estimatelineitem/v2/assemblylineitem/update`                         |
| 9 — Re-takeoff | Create new assembly line item         | `POST /estimatelineitem/v1/{estimateId}/assemblies/create` (same as Step 5) |

The v1 create path was confirmed via browser Network-tab inspection.

`waitForResponse` predicates use the end-of-path anchor `(?:\?|$)` to
exclude the sibling POSTs that fire from the same panel
(`/calculate-pricelabor`, `/replace`, `/replaceAssembly`).

---

## Why we MUST mutate the description in the Edit step

See HON-38421 spec for the full rationale. In brief: the Estimate
Assemblies tab filters on `catalog === EstimateAssembly`. The
`updateAssemblyTakeoff` orchestrator only flips the assembly's `catalog`
from its library value (`TrimbleAssemblies`) to `EstimateAssembly` when
the user makes a "material" edit such as the description. Editing only
the count (or only the length) keeps the assembly on its original library
catalog, so the row never appears in Step 9's Estimate Assemblies tab and
the re-takeoff path cannot be exercised.

---

## Uniqueness / collision note

The `editedDescription` (`'1 1/2" PVC in Slab - 3 #1 THHN Copper - Estimate Assembly'`)
is distinct from HON-38421's (`'1 x 15A S/P Switch (1/2" EMT) - Estimate Assembly'`)
and HON-38422's (`'12 x 3" EB Duct Bank - Estimate Assembly'`), so concurrent
runs of all three specs against the same shared estimate cannot collide on
audit-trail row counts.

---

## Final assertion strategy

After the re-takeoff, the audit-trail grid lists both rows with the same
`editedDescription`. The spec asserts all dimensions independently and
order-independently:

```
await assertRowFieldValuesForDescription(auditTrail, editedDescription, "length", [
  Number(seedLength),        // 10
  Number(reTakeoffLength),   // 20
]);
await assertRowFieldValuesForDescription(auditTrail, editedDescription, "count", [
  seedCount,                 // 5
  reTakeoffCount,            // 10
]);
await assertRowTextValuesForDescription(auditTrail, editedDescription, "origin", [
  "Manual",
  "Manual",
]);
await assertRowTextValuesForDescription(auditTrail, editedDescription, "drawingId", [
  "No drawing",
  "No drawing",
]);
```

The `assertRowFieldValuesForDescription` utility sorts both sides ascending
before comparison (numeric). `assertRowTextValuesForDescription` sorts both
sides lexicographically. Both are order-independent with respect to the
audit trail's row ordering.
