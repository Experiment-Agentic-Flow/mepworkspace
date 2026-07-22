# ECUI - Add New Item in Estimate

## Purpose

Validate end-to-end behavior for creating an estimate item directly in the estimate spreadsheet, verifying entered values, deleting the row, and ensuring API cleanup always runs.

## Source of Truth

- Test file: apps/ecui-e2e/src/tests/estimates/add-new-item-in-estimate.spec.ts
- Spec file: apps/ecui-e2e/specs/estimates/add-new-item-in-estimate.md

## Test Data

| Field                      | Value                                                               |
| -------------------------- | ------------------------------------------------------------------- |
| Code                       | 0012                                                                |
| Item Description           | Color renderings, matted, eye level, 1 building, 20" x 30", minimum |
| Takeoff Quantity           | 10                                                                  |
| Unit                       | SF                                                                  |
| Labor Hours                | 100                                                                 |
| Labor Rate                 | 20                                                                  |
| Subcontractor Productivity | 10                                                                  |
| Subcontractor Unit Cost    | 60                                                                  |
| Material Price             | 200                                                                 |
| Equipment Hours            | 60                                                                  |
| Equipment Rate             | 12                                                                  |

## Execution Flow

1. Create estimate via API and capture estimateId.
2. Navigate to /estimates/{estimateId}.
3. Wait for spreadsheet load.
4. Click Add New (id: addNewButton) and confirm (New Item) placeholder appears.
5. Use header-based coordinates + inline editor to fill cells in this order:
   - code
   - description
   - takeoffQuantity
   - takeoffUnit
   - costItemsByCode.Labor.quantity
   - costItemsByCode.Labor.rate
   - costItemsByCode.Subcontractor.conversionByUnit
   - costItemsByCode.Subcontractor.unitCost
   - costItemsByCode.Material.rate
   - costItemsByCode.Equipment.quantity
   - costItemsByCode.Equipment.rate
6. Scroll back to the code column.
7. Assert row content:
   - Code grid cell is visible.
   - Row contains description snippet.
   - Row contains takeoff quantity and unit.
8. Assert ECUI-calculated values in dependent cells:
   - Labor Unit Cost = 200
   - Labor Total = 2000
   - Subcontractor Hours = 100
   - Subcontractor Total = 600
   - Material Quantity with Waste = 10
   - Material Unit Cost = 200
   - Material Total = 2000
   - Equipment Unit Cost = 72
   - Equipment Total = 720
   - Grand Unit Cost = 532
   - Grand Total = 5320
9. Delete flow:
   - Click code cell to select the row.
   - Click delete toolbar button (id: deleteButton).
   - If confirmation modal appears, click ok-bs-confirm.
   - Assert code grid cell count is 0.

## Grid Interaction Contract

- Spreadsheet columns are addressed by field name through header id pattern: header{fieldName}.
- Because the grid virtualizes horizontally, the test scrolls the grid root until the target header is visible.
- Cell editing opens a shared inline editor:
  - theGridTextInput for text/number fields
  - unit-comboInput for unit/autocomplete fields
- Commit action:
  - Tab for text input
  - Enter for unit editor

## Assertions

- Positive assertions after edit:
  - Code cell exists and is visible.
  - Row text includes description, takeoff quantity, and unit.
  - Calculated numeric cells match expected derived values listed above.
- Negative assertion after delete:
  - No grid cell remains with the unique code value.

## Cleanup

- afterEach deletes the estimate through Estimates API when estimateId is a valid UUID.
- estimateId is registered for pending cleanup before delete and cleared on success.
- Cleanup failures are captured with soft assertion to avoid orphaned resources.

## Notes

- This scenario is serial by design.
- Seed specs remain excluded from normal runs.
- Delete may be immediate or modal-confirmed; both paths are supported.
