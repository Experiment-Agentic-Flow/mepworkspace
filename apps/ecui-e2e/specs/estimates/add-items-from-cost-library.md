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
  - Set Cost Type on the item in `costs`
  - Set Labor Hours/Conversion: 100
  - Set Labor Rate: 20
4. Create Estimate via API and assert returned estimate id is a valid UUID.
5. Navigate to /estimates and retry (with page reload between attempts) until the new estimate appears in the grid, then open it.
6. Wait for estimate page readiness and open Add items.
7. In Add items dialog:
  - Select the created Cost Library
  - Search by the item description
  - Double-click the result to add it to the takeoff list
  - Click Add (confirm)
8. Verify inserted row in estimate spreadsheet by Code and Description, and validate Labor transfer values:
  - Labor Hours/Conversion: 100
  - Labor Rate: 20
9. Manual cleanup and in-test API cleanup:
  - Select the inserted row
  - Click Delete and verify the row is removed
  - Delete the created estimate via API
  - Clear local estimate id to avoid duplicate deletion in `afterEach`

## Cleanup

- In-test cleanup deletes the created estimate via API and clears its local id.
- `afterEach` performs best-effort estimate deletion only if estimate id passes the shared UUID helper check (`isUuid`) and remains set (fallback safety net).
- `afterEach` deletes Cost Library by id only if cost library id passes the shared UUID helper check (`isUuid`) (item is cascaded by library delete).
- Estimate IDs are registered/cleared in runtime-ids helpers to preserve global-teardown safety net.
