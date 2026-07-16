# ECUI - Add Items from Cost Library

## Purpose

Validate the end-to-end flow where test data is seeded by API and the user adds a Cost Library item to an Estimate through the Add items dialog.

## Source of Truth

- Test file: apps/ecui-e2e/src/tests/estimates/add-items-from-cost-library.spec.ts
- Page object: apps/ecui-e2e/src/pages/estimate-spreadsheet.page.ts
- APIs: apps/ecui-e2e/src/apis/cost-libraries/cost-libraries.ts, apps/ecui-e2e/src/apis/estimates/estimates.ts

## Flow

1. Create Cost Library via API.
2. Activate the created Cost Library via API (isOnline = true).
3. Create Cost Library Item via API only (no UI item editing).
4. Item payload used by this test:
	- Code: 1111
	- Description: Fencing demolition, remove barbed wire, 5 strands
	- Takeoff Unit: EA
5. Resolve Labor Cost Type from API and set labor values via API item patch:
	- Resolve Labor from `/costlibraries/costtypes`
	- Use the resolved Labor cost-type code as the dynamic costs key (fallback: `Labor`)
	- Set Cost Type on the item
	- Labor Hours: 100
	- Labor Rate: 20
6. Create Estimate via API.
7. Navigate to /estimates and retry (with page reload between attempts) until the new estimate appears in the grid.
8. Open the estimate from the grid.
9. Wait for estimate page readiness and open Add items.
10. In Add items dialog:
	- Select the created Cost Library
	- Search by the item description
	- Double-click the result to add it to the takeoff list
	- Click Add (confirm)
11. Verify inserted row in estimate spreadsheet by Code and Description, and validate Labor transfer values:
	- Labor Hours/Conversion: 100
	- Labor Rate: 20
12. Manual cleanup in UI:
	- Select the inserted row
	- Click Delete and verify the row is removed
13. Cleanup via API:
	- Delete the created estimate in-test
	- Clear local estimate id to avoid duplicate deletion in afterEach

## Cleanup

- In-test cleanup deletes the created estimate via API and clears its local id.
- afterEach still performs best-effort estimate deletion only if an estimate id remains set (fallback safety net).
- afterEach deletes Cost Library by id (item is cascaded by library delete).
- Estimate IDs are registered/cleared in runtime-ids helpers to preserve global-teardown safety net.
