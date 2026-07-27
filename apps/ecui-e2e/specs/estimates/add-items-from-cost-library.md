# ECUI - Add Items from Cost Library

## Purpose

Validate the end-to-end flow where test data is seeded by API and the user adds a Cost Library item to an Estimate through the Add items dialog.

## Source of Truth

- Test file: apps/ecui-e2e/src/tests/estimates/add-items-from-cost-library.spec.ts
- Page object: apps/ecui-e2e/src/pages/estimate-spreadsheet.page.ts
- APIs: apps/ecui-e2e/src/apis/cost-libraries/cost-libraries.ts, apps/ecui-e2e/src/apis/estimates/estimates.ts

## Flow

1. Resolve Labor Cost Type from API before creating test data:
  - Resolve Labor from `/costlibraries/costtypes`
  - Use the resolved Labor cost-type code as the dynamic costs key (fallback: `Labor`)
2. Create active Cost Library via API (`isOnline = true` in create payload).
3. Create Cost Library Item via one API call (no follow-up patch):
  - Code: 1111
  - Description: Fencing demolition, remove barbed wire, 5 strands
  - Takeoff Unit: EA
  - Part Number: 02
  - Set Cost Type on the item in `costs`
  - Set Labor Hours/Conversion: 100
  - Set Labor Rate: 20
4. Create Estimate via API and assert returned estimate id is a valid UUID.
5. Open the API-created estimate from the grid:
  - Navigate to /estimates and retry (re-navigating each attempt) until the new estimate appears, then open it
  - Wait for estimate page readiness
  - Open Add items
6. In Add items dialog:
  - Select the created Cost Library
  - Search by the item description
  - Double-click the result to add it to the takeoff list
  - Click Add (confirm)
7. Verify inserted row in estimate spreadsheet by Code and Description, and validate Labor transfer values:
  - Labor Hours/Conversion: 100
  - Labor Rate: 20
8. Manual cleanup in UI:
  - Select the inserted row
  - Click Delete and verify the row is removed

## Cleanup

- All estimate cleanup is consolidated in `afterEach`: the estimate id is registered via `registerPendingEstimateCleanup` and deleted only if it passes the shared UUID helper check (`isUuid`); on success the id is cleared via `clearPendingEstimateCleanup`.
- All cost library cleanup is likewise consolidated in `afterEach`: the cost library id is registered via `registerPendingCostLibraryCleanup` and deleted only if it passes the shared UUID helper check (`isUuid`) (item is cascaded by library delete); on success the id is cleared via `clearPendingCostLibraryCleanup`.
- Estimate and Cost Library IDs are registered/cleared in runtime-ids helpers to preserve global-teardown safety net.
