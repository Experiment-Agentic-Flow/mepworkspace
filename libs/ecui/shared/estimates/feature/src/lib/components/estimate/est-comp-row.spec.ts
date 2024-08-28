// EstimateComponent row tests
// import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
// import { EstimateComponent } from './estimate.component';
// import { estCompBeforeEachAsync, setupGrid, setupRows } from './estimate.component.spec';

// import { CellRange } from '@grapecity/wijmo.grid';
// import { EstimateItem, EstimateItemParentHeader, EstimateItemParentFooter } from '../../..';
// import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
// import { ViewRow, KeyboardEventKey, ViewInfoKeys } from '@hcworkspace/ecui/ui-common';

// // Test coverage for now; testing row CRUD is more like integration test, w/ various underlying parts, all leading to the GRID!
// describe('Row management', () => {
//     let component: EstimateComponent;
//     let fixture: ComponentFixture<EstimateComponent>;

//     beforeEach(async() => {
//         await estCompBeforeEachAsync();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(EstimateComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     // TODO: Move to SP when row setup is ready
//     it('Delete, copy and paste w/ real rows', () => {
//       component.viewState.doSyncViewChange = true;
//       setupGrid(component);
//       // Can't paste yet
//       expect(component.queryClipboardPaste()).toBeFalsy();

//       const numRows = 3;
//       setupRows(numRows, component);

//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows);
//       expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
//       expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows])).toBeTruthy();

//       // Select 1st row
//       component.viewState.setSelectionToRow(0);
//       expect(component.viewState.grid.getSelectedRows().length).toBe(1);
//       expect(component.spreadsheet.rowHeaderBackgroundColor(0)).toBe('#DDDDDD');
//       expect(component.spreadsheet.rowHeaderBackgroundColor(1)).toBe('#EEEEEE');

//       // Delete 1st row
//       expect(component.queryDelete()).toBeTruthy();
//       expect(component.executeDelete()).toBeTruthy();
//       expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
//       expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows - 1])).toBeTruthy();
//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows - 1);

//       // Select 2 rows
//       component.viewState.setSelectionToRows(0, 1);
//       expect(component.queryClipboardCopy()).toBeTruthy();
//       expect(component.executeClipboardCopy()).toBeTruthy();

//       // Then paste them
//       expect(component.queryClipboardPaste()).toBeTruthy();
//       expect(component.executeClipboardPaste()).toBeTruthy();
//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);

//       // Select 2 rows
//       component.viewState.setSelectionToRows(0, 1);
      
//       //expect(component.queryClipboardCut()).toBeTruthy();
//       expect(component.executeClipboardCut()).toBeTruthy();
//       expect(component.clipboard.containsRowData).toBeTruthy();
//       expect(component.clipboard.rowEntries.length).toBe(2);
//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows - 1);

//       // Then paste them
//       expect(component.queryClipboardPaste()).toBeTruthy();
//       expect(component.executeClipboardPaste()).toBeTruthy();

//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);

//       // Cover for else path of queryXXX w/ selected column
//       component.viewState.grid.setSelectionToColumn(0);
//       component.queryClipboardCut();
//       const kbo = {key: 'X', preventDefault: () => {}};
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);

//       component.queryClipboardCopy();
//       kbo.key = 'C';
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);

//       kbo.key = 'V';
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);

//       component.queryDelete();
//       kbo.key = KeyboardEventKey.Delete;
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);

//       kbo.key = 'D';
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);
//       kbo.key = 'Z';
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);
//       kbo.key = 'Y';
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);
//       kbo.key = KeyboardEventKey.F2;
//       component.gridCommandKeyPressed(kbo as KeyboardEvent);

//       component.gridClipboardChanged();
//     });

//     // TODO: Move to SP?
//     it('Delete cells', () => {
//       setupGrid(component);

//       const ei = new EstimateItem(component.estimate, 'ei1');
//       ei.code = '10';
//       ei.description = 'U210';
//       component.transition.addEstimateItems(component.estimate, [ei]);
//       component.transition.refreshGridAfterAddingItems(ei.id);

//       const table = component.viewState.getViewTable();
//       const row = table.getRowByIndex(0);
//       expect(row.dataItem.description).toBe('U210');
//       //select second column (description)
//       component.viewState.setSelectionToCell(0, 1); //.flexGrid.select(new CellRange(0, 1, 0, 1));
//       const selection = component.viewState.getSelection();
//       expect(selection.isSingleCell && selection.ranges[0].row1 === 0).toBeTruthy();
//       expect(selection.isSingleCell && selection.ranges[0].column1 === 1).toBeTruthy();

//       // Delete description
//       expect(component.executeDelete()).toBeTruthy();

//       // TODO Fix
//       //expect(ei.description).toBe('');
//     });

//     it('Copy and paste cell', () => {
//       setupGrid(component);

//       const ei = new EstimateItem(component.estimate, 'ei1');
//       ei.code = '10';
//       ei.description = 'U210';
//       component.transition.addEstimateItems(component.estimate, [ei]);
//       component.transition.refreshGridAfterAddingItems(ei.id);

//       // Select and copy 1 cell (description)
//       component.viewState.setSelectionToCell(0, 1);
//       expect(component.queryClipboardCopy()).toBeTruthy();
//       expect(component.executeClipboardCopy()).toBeTruthy();

//       // And paste itself
//       expect(component.queryClipboardPaste()).toBeTruthy();
//       expect(component.executeClipboardPaste()).toBeTruthy();

//       // Select and cut 1 cell (description)
//       component.viewState.setSelectionToCell(0, 1);
//       expect(component.queryClipboardCut()).toBeTruthy();
//       expect(component.executeClipboardCut()).toBeTruthy();

//       // And paste itself
//       expect(component.queryClipboardPaste()).toBeTruthy();
//       expect(component.executeClipboardPaste()).toBeTruthy();
//     });

//     function addAssembly(): number {
//       const estimateItems: EstimateItem[] = [];

//       // Add 1 assembly w/ 2 members
//       const header = new EstimateItemParentHeader(component.estimate, '1');
//       header.assemblyHeaderId = header.id;
//       header.description = 'Assembly';
//       estimateItems.push(header);

//       let member = new EstimateItem(component.estimate, '2');
//       member.assemblyMemberId = member.id;
//       member.assemblyHeaderId = header.assemblyHeaderId;
//       member.parentItemId = header.id;
//       member.description = 'Member 1';
//       estimateItems.push(member);

//       member = new EstimateItem(component.estimate, '3');
//       member.assemblyMemberId = member.id;
//       member.assemblyHeaderId = header.assemblyHeaderId;
//       member.parentItemId = header.id;
//       member.description = 'Member 2';
//       estimateItems.push(member);

//       member = new EstimateItem(component.estimate, '4');
//       member.assemblyMemberId = member.id;
//       member.assemblyHeaderId = header.assemblyHeaderId;
//       member.parentItemId = header.id;
//       member.description = 'Member 3';
//       estimateItems.push(member);

//       const footer = new EstimateItemParentFooter(component.estimate, '5');
//       header.estimateItemParentFooter = footer;
//       footer.assemblyHeaderId = header.assemblyHeaderId;
//       estimateItems.push(footer);

//       component.transition.addEstimateItems(component.estimate, estimateItems);
//       component.transition.refreshGridAfterAddingItems(estimateItems[0].id);
//       expect(component.viewState.viewStateRows.rowCount).toBe(5);

//       return estimateItems.length;
//     }

//     it('Copy and paste 1 assembly member row', () => {
//       setupGrid(component);
//       const numRows = addAssembly();
//       //console.log("conditions:" + JSON.stringify(component.viewState.conditions));
//       // Select and copy 1st member row
//       component.viewState.setSelectionToRow(1);
//       expect(component.queryClipboardCopy()).toBeTruthy();
//       expect(component.executeClipboardCopy()).toBeTruthy();

//       // And paste it
//       expect(component.executeClipboardPaste()).toBeTruthy();
//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);
//     });

//     it('Copy and paste assembly header row', () => {
//       setupGrid(component);
//       const numRows = addAssembly();

//       // Select and copy 1 member row
//       component.viewState.setSelectionToRow(0);
//       expect(component.queryClipboardCopy()).toBeTruthy();
//       expect(component.executeClipboardCopy()).toBeFalsy();

//       // And paste it
//       expect(component.executeClipboardPaste()).toBeFalsy();
//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows);
//     });

//     it('Copy and paste assembly header and 1st member rows', () => {
//       setupGrid(component);
//       const numRows = addAssembly();

//       // Select rows
//       component.viewState.setSelectionToRows(0, 1);
//       expect(component.queryClipboardCopy()).toBeTruthy();
//       expect(component.executeClipboardCopy()).toBeTruthy();

//       // And paste them
//       expect(component.executeClipboardPaste()).toBeTruthy();
//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);
//     });

//     it('Can refresh page', () => {
//       setupGrid(component);
//       const eiExe = component.eiSpreadCmdExecuter;
//       expect(eiExe.queryRefresh(undefined)).toBeTruthy();
//       expect(eiExe.executeRefresh()).toBeTruthy();
//     });

//     it('Can filldown', () => {
//       setupGrid(component);
//       const eice = component.eiSpreadCmdExecuter;
//       expect(eice.executeFilldown(undefined)).toBeFalsy();

//       const ei1 = new EstimateItem(component.estimate, 'ei1');
//       ei1.code = '10';
//       ei1.description = 'U210';

//       const ei2 = new EstimateItem(component.estimate, 'ei2');
//       ei1.code = '20';
//       ei1.description = 'U235';

//       component.transition.addEstimateItems(component.estimate, [ei1, ei2]);
//       component.transition.refreshGridAfterAddingItems(ei1.id);

//       // Select and copy 1 cell
//       const flexGrid = component.spreadsheet.flexGrid;
//       flexGrid.select(new CellRange(0, 1, 1, 1));
//       expect(eice.executeFilldown(undefined)).toBeTruthy();

//       // Wrong selection
//       flexGrid.select(0, 0);
//       expect(eice.executeFilldown(undefined)).toBeFalsy();

//       // Hm, this has row2/col2 = -1
//       //flexGrid.select(new CellRange(0, 0, 1, component.viewState.columns.length - 1));
//       //expect(eice.executeFilldown(undefined)).toBeFalsy();
//     });

//     it('Copy and paste as insert', () => {
//       setupGrid(component);
//       const numRows = addAssembly();
//       const eice = component.eiSpreadCmdExecuter;

//       // Wrong view
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

//       spyOn(component.viewState, 'getViewInfo').and.returnValue(<any>{key: 'Takeoff'} as any);
//       // No selection
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

//       // Select and copy 1st/2nd member row
//       component.viewState.setSelectionToRows(1, 2);
//       expect(eice.queryClipboardCopy(undefined)).toBeTruthy();
//       expect(eice.executeClipboardCopy()).toBeTruthy();

//       // And paste it to 2nd
//       component.viewState.setSelectionToRow(3);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();
      
//       expect(eice.executeClipboardPasteInsert(undefined)).toBeTruthy();
//       expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 2);

//       // Corner cases
//       // 1. Assembly header
//       component.viewState.setSelectionToRow(0);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();

//       // 2. Multiple rows
//       component.viewState.setSelectionToRows(1, 2);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

//       // 3. Header and 1st member
//       component.viewState.setSelectionToRows(0, 7);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

//       const estimateItems: EstimateItem[] = [];
//       const header = new EstimateItemParentHeader(component.estimate, '2');
//       header.assemblyHeaderId = header.id;
//       header.description = 'Assembly';
//       estimateItems.push(header);

//       let member = new EstimateItem(component.estimate, '22');
//       member.assemblyMemberId = member.id;
//       member.assemblyHeaderId = header.assemblyHeaderId;
//       member.parentItemId = header.id;
//       member.description = 'Member 1';
//       estimateItems.push(member);

//       member = new EstimateItem(component.estimate, '23');
//       member.assemblyMemberId = member.id;
//       member.assemblyHeaderId = header.assemblyHeaderId;
//       member.parentItemId = header.id;
//       member.description = 'Member 2';
//       estimateItems.push(member);

//       member = new EstimateItem(component.estimate, '24');
//       member.assemblyMemberId = member.id;
//       member.assemblyHeaderId = header.assemblyHeaderId;
//       member.parentItemId = header.id;
//       member.description = 'Member 3';
//       estimateItems.push(member);

//       const footer = new EstimateItemParentFooter(component.estimate, '25');
//       header.estimateItemParentFooter = footer;
//       footer.assemblyHeaderId = header.assemblyHeaderId;
//       estimateItems.push(footer);

//       component.transition.addEstimateItems(component.estimate, estimateItems);
//       component.transition.refreshGridAfterAddingItems(estimateItems[0].id);

//       expect(eice.executeClipboardCopy()).toBeTruthy();
//       component.viewState.setSelectionToRow(5);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

//       component.viewState.setSelectionToRows(2, 7);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

//       expect(eice.executeClipboardCopy()).toBeTruthy();
//       component.viewState.setSelectionToRow(5);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

//       component.viewState.setSelectionToRow(7);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();

//       // Select and copy 1st member row
//       component.viewState.setSelectionToRow(1);
//       expect(eice.queryClipboardCopy(undefined)).toBeTruthy();
//       expect(eice.executeClipboardCopy()).toBeTruthy();

//       // And paste it to 0th
//       component.viewState.setSelectionToRow(1);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();
//       expect(eice.executeClipboardPasteInsert(undefined)).toBeTruthy();

//       const estimateItem = new EstimateItem(component.estimate,'03');
//       estimateItem.description = "item";

//       component.transition.addEstimateItems(component.estimate, [estimateItem]);
//       component.transition.refreshGridAfterAddingItems(estimateItem.id);

//       component.viewState.setSelectionToRow(10);
//       expect(eice.queryClipboardCopy(undefined)).toBeTruthy();
//       expect(eice.executeClipboardCopy()).toBeTruthy();

//       // And paste it to 0th
//       component.viewState.setSelectionToRow(5);
//       expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();
//     });

//     it('Copy rows from one estimate and paste it in another', () => {
//       let estimate = new MEPEstimateDto();
//       estimate.id = '1';
//       estimate.name = 'test';

//       component.spreadsheet.initializeGrid();
//       component.gotEstimate('1');
//       expect(component.queryClipboardPaste()).toBeFalsy();

//       const estimateItems: EstimateItem[] = [];

//       const numRows = 3;
//       for (let i = 1; i <= numRows; i++) {
//         const ei = new EstimateItem(component.estimate, 'ei' + i);
//         estimateItems.push(ei);
//       }

//       // Add 3 rows
//       component.transition.addEstimateItems(component.estimate, estimateItems);
//       component.transition.refreshGridAfterAddingItems(estimateItems[0].id);
//       expect(component.viewState.viewStateRows.rowCount).toBe(3);
//       expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
//       expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows])).toBeTruthy();

//       //copy 2 rows
//       component.viewState.setSelectionToRows(0, 1);
//       expect(component.queryClipboardCopy()).toBeTruthy();
//       expect(component.executeClipboardCopy()).toBeTruthy();

//       //chnage the estimate
//       estimate = new MEPEstimateDto();
//       estimate.id = '2';
//       estimate.name = 'new test';

//       component.spreadsheet.initializeGrid();
//       component.gotEstimate('2');

//       // Then paste them
//       expect(component.queryClipboardPaste()).toBeTruthy();
//       expect(component.executeClipboardPaste()).toBeTruthy();
//       expect(component.viewState.viewStateRows.rowCount).toBe(2);
//     });
//   });