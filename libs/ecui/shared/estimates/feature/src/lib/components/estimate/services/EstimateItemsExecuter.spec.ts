// import { EstimateItemsExecuter } from  './EstimateItemsExecuter';
// import { DataType } from "@twineworkspace/utils-common";
// import { CommandState, ViewColumnInfo, ViewGroupEndRow, ViewGroupRow, ViewRow, ViewState } from '@twineworkspace/ui-common';
// import { RepositoryByKey } from "@twineworkspace/utils-common";
// import { UnitWithCode } from "libs/shared/units/data-access/src/lib/models/unitwithcode";
// import { EstimateItemParentHeader, EstimateItem, EstimateItemParentFooter, EstimatingEntity, CostItem, AdjustmentMethod } from '@twineworkspace/ecui/shared/estimates/feature';
// import { SpreadsheetClipboard, SpreadsheetClipboardCell, SpreadsheetClipboardRow } from 'libs/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard';
// import { TotalsPageRowItem, TotalsPageRowItemType } from '../../../data/totalspagerowitem';
// import { WbsItem } from '../../../data/WbsItem';
// import { Estimate } from '../../../data/Estimate';
// import { SelectionCellRange } from 'libs/ui-common/src/lib/components/spreadsheet/view/view-selection';

// describe('EstimateItemsExecuter', () => {
//     let subject: EstimateItemsExecuter;
//     let viewState: ViewState;
//     const clipboard = new SpreadsheetClipboard();

//     beforeEach(() => {
//         viewState = new ViewState();
//         viewState.columns[0] = new ViewColumnInfo('','', DataType.Boolean);
//         viewState.columns[0].hidden = true;
//         viewState.columns[1] = new ViewColumnInfo('','', DataType.Boolean);
//         subject = new EstimateItemsExecuter(viewState, clipboard, undefined, undefined);
//     });

//     it('should create', () => {
//         expect(subject).toBeDefined();
//     });

//     it('EditColumnLabel', () => {
//         expect(subject.queryEditColumnLabel(undefined)).toBeTruthy();
//         expect(subject.executeEditColumnLabel()).toBeTruthy();
//     })

//     it('EditColumnFormat', () => {
//         expect(subject.queryEditColumnFormat(undefined)).toBeTruthy();
//         expect(subject.executeEditColumnFormat()).toBeTruthy();
//     })

//     it('InsertColumnLeft', () => {
//         expect(subject.queryInsertColumnLeft(undefined)).toBeTruthy();
//         expect(subject.executeInsertColumnLeft()).toBeTruthy();
//     })
//     it('InsertColumnRight', () => {
//         expect(subject.queryInsertColumnRight(undefined)).toBeTruthy();
//         expect(subject.executeInsertColumnRight()).toBeTruthy();
//     })

//     it('HideColumn', () => {
//         expect(subject.queryHideColumn(undefined)).toBeFalsy();
//         expect(subject.executeHideColumn()).toBeTruthy();
//         expect(subject.queryHideColumn(new CommandState(false,true,false))).toBeFalsy();
//     })

//     it('RemoveColumn', () => {
//         expect(subject.queryRemoveColumn(undefined)).toBeFalsy();
//         expect(subject.executeRemoveColumn()).toBeTruthy();
//         expect(subject.queryRemoveColumn(new CommandState(false,true,false))).toBeFalsy();
//     })

//     it('UnhideColumnRight', () => {
//         expect(subject.queryUnhideColumnRight(undefined)).toBeFalsy();
//         expect(subject.executeUnhideColumnRight()).toBeTruthy();
//         expect(subject.queryUnhideColumnRight(undefined, -2)).toBeFalsy();
//         expect(subject.queryUnhideColumnRight(undefined, -1)).toBeTruthy();
//     })

//     it('UnhideColumnLeft', () => {
//         expect(subject.queryUnhideColumnLeft(undefined)).toBeFalsy();
//         expect(subject.executeUnhideColumnLeft()).toBeTruthy();
//         expect(subject.queryUnhideColumnLeft(undefined, 0)).toBeFalsy();
//         expect(subject.queryUnhideColumnLeft(undefined, 1)).toBeTruthy();

//     })

//     it('should cover else part', () => {
//         expect(subject.executeEditColumnLabel(1)).toBeTruthy();
//         expect(subject.executeEditColumnFormat(1)).toBeTruthy();
//         expect(subject.executeInsertColumnLeft(1)).toBeTruthy();
//         expect(subject.executeInsertColumnRight(1)).toBeTruthy();
//         expect(subject.executeRemoveColumn(1)).toBeTruthy();
//         expect(subject.executeUnhideColumnLeft(1)).toBeTruthy();
//         expect(subject.executeUnhideColumnRight(1)).toBeTruthy();

//         // TODO Fix
//         // expect(subject.executeClipboardCopy(undefined)).toBeFalsy();
//         // expect(subject.executeClipboardDelete(1)).toBeTruthy();
//     })

//     it('should delete rows', () => {
//         const eid = 'estimate';
//         // Assembly rows
//         const hdr = new EstimateItemParentHeader(eid, '1');
//         const hdrRow = new ViewGroupRow(hdr);

//         const ci = new EstimateItem(eid, '1.1');
//         ci.parentItemId = hdr.id;
//         hdr.childItems = [ci];

//         const ftr = new EstimateItemParentFooter(eid, '2');
//         const ftrRow = new ViewGroupEndRow(ftr);
//         hdrRow.groupFooterRow = ftrRow;

//         // Normal EI row
//         const ei = new EstimateItem(eid, '3');
//         ei.parentItemId = hdr.id;
//         const eiRow = new ViewRow(ei);

//         // Total row
//         const total = new TotalsPageRowItem(eid, '4');
//         total.type = TotalsPageRowItemType.Markup
//         hdr.childItems[0].id = '4'

//         const rows: ViewRow[] = [hdrRow, ftrRow, eiRow, new ViewRow(total), new ViewRow()];
//         rows[0].dataItem.estimate = new Estimate(eid);
//         rows[0].dataItem.estimate.estimateItems = [ci];
//         const repo = subject.deleteRows(rows);
//         //else for childitems
//         hdr.childItems[0].id = '3'
//         subject.deleteRows(rows);
        
//         expect(repo).toBeDefined();
//         expect(repo.length).toBeTruthy();

//         //else part
//         const total1 = new TotalsPageRowItem(eid, '4');
//         const rows1: ViewRow[] = [hdrRow, ftrRow, eiRow, new ViewRow(total1), new ViewRow()];
//         const deleteRow = subject.deleteRows(rows1);
//         expect(deleteRow).toBeDefined();
//         expect(deleteRow.length).toBeTruthy();
//     })

//     it('canPasteEntity', () => {
//         expect(EstimateItemsExecuter.canPasteEntity({estimateId: 'est', id: 'id'} as EstimatingEntity, EstimateItem.typeId)).toBeFalsy();
//         expect(EstimateItemsExecuter.canPasteEntity({typeId: '1'} as EstimatingEntity, EstimateItem.typeId)).toBeFalsy();
//         expect(EstimateItemsExecuter.canPasteEntity({typeId: TotalsPageRowItem.typeId} as EstimatingEntity, EstimateItem.typeId)).toBeFalsy();
//     })

//     it('allowPasteToCell', () => {
//         // Columns: code, description, takeoffQuantity, takeoffUnit, totalUnitCost, total
//         let ei = new EstimateItem('est', 'id');
//         ei.wbsItemsByCode = {};
//         ei.wbsItemsByCode['code'] = { code: 'code', name: 'name'} as WbsItem;
//         ei.costItemsByCode = {};
//         ei.costItemsByCode['code'] = new CostItem('est', 'id');
//         ei.costItemsByCode['code'].code = 'code';
//         const units = new RepositoryByKey<UnitWithCode>('code');

//         expect(EstimateItemsExecuter.allowPasteToCell('description', ei, 'code', undefined)).toBeTruthy();
//         expect(EstimateItemsExecuter.allowPasteToCell('description', ei, 'wbsItemsByCode.code.name', undefined)).toBeTruthy();

//         // False due to empty units
//         expect(EstimateItemsExecuter.allowPasteToCell('description', ei, 'costItemsByCode.code.unit', units)).toBeFalsy();

//         const total = new TotalsPageRowItem('est', 'id');
//         total.type = 0;
//         expect(EstimateItemsExecuter.allowPasteToCell('description', total, 'name', units)).toBeTruthy();

//         // else path
//         expect(EstimateItemsExecuter.allowPasteToCell(1, ei, 'takeoffUnit', units)).toBeFalsy();
        
//         const ci = ei.costItemsByCode['code'];
//         ci.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
//         ci.costAdjustment = 100;
//         expect(EstimateItemsExecuter.allowPasteToCell('id', ei, 'costItemsByCode.code.costAdjustment', units)).toBeFalsy();

//         // Ditto
//         ei = new EstimateItem('est', 'id');
//         expect(EstimateItemsExecuter.allowPasteToCell('sqft', ei, 'takeoffUnit', units)).toBeFalsy();

//         const copiedCell = new SpreadsheetClipboardCell(0, 0);
//         copiedCell.fieldName = 'isTaxable';
//         expect(EstimateItemsExecuter.allowPasteToCell('true', ei, 'isTaxable', units, copiedCell)).toBeTruthy();

//         copiedCell.fieldName = 'description';
//         expect(EstimateItemsExecuter.allowPasteToCell('true', ei, 'isTaxable', units, copiedCell)).toBeFalsy();
//     })

//     // Don't combine this case w/ others
//     it('queryClipboardPasteInsert - wrong view', () => {
//         spyOn(viewState, 'getViewInfo').and.returnValue(<any>{key: 'Labor'});
//         expect(subject.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();
//     })

//     it('coverages', () => {
//         const eid = 'eid';
//         const estimateItems: EstimateItem[] = [];

//         // Add 1 assembly w/ 2 members
//         const header = new EstimateItemParentHeader(eid, '1');
//         header.assemblyHeaderId = header.id;
//         header.description = 'Assembly';
//         estimateItems.push(header);

//         let member = new EstimateItem(eid, '2');
//         member.assemblyMemberId = member.id;
//         member.assemblyHeaderId = header.assemblyHeaderId;
//         member.parentItemId = header.id;
//         member.description = 'Member 1';
//         estimateItems.push(member);

//         member = new EstimateItem(eid, '3');
//         member.assemblyMemberId = member.id;
//         // Commented out for invalidClipboardItems
//         //member.assemblyHeaderId = header.assemblyHeaderId;
//         member.parentItemId = header.id;
//         member.description = 'Member 2';
//         member.order = 1;
//         estimateItems.push(member);

//         const footer = new EstimateItemParentFooter(eid, '4');
//         //footer.assemblyHeaderId = header.assemblyHeaderId;
//         estimateItems.push(footer);

//         let clipRows: SpreadsheetClipboardRow[] = [];
//         for (let i = 0; i < estimateItems.length; i++) {
//             const cr = new SpreadsheetClipboardRow();
//             cr.entity = estimateItems[i];
//             cr.rowIndex = i;
//             clipRows.push(cr);
//         }
//         // invalidClipboardItems
//         expect(EstimateItemsExecuter.doQueryClipboardPasteInsert(clipRows, undefined)).toBeFalsy();

//         member.assemblyHeaderId = header.assemblyHeaderId;
//         footer.assemblyHeaderId = header.assemblyHeaderId;
//         // Valid items w/ header/footer
//         expect(EstimateItemsExecuter.doQueryClipboardPasteInsert(clipRows, [new ViewRow(footer)])).toBeTruthy();
//         expect(EstimateItemsExecuter.doQueryClipboardPasteInsert(clipRows, [new ViewRow(header)])).toBeFalsy();

//         // Wrong ID
//         const newItem = new EstimateItem(eid, '5');
//         expect(EstimateItemsExecuter.doQueryClipboardPasteInsert(clipRows, [new ViewRow(newItem)])).toBeFalsy();

//         clipRows = [new SpreadsheetClipboardRow()];
//         clipRows[0].entity = newItem;
//         // No assm items
//         expect(EstimateItemsExecuter.doQueryClipboardPasteInsert(clipRows, [new ViewRow(footer)])).toBeFalsy();
//         expect(EstimateItemsExecuter.doQueryClipboardPasteInsert(clipRows, [new ViewRow(header)])).toBeTruthy();

//         // queryFilldown w/ whole row
//         const rng = new SelectionCellRange();
//         rng.setCellSelection(0, 0, 1, 1);
//         const rows = [new ViewRow(), new ViewRow()];
//         expect(rows.length).toBeGreaterThan(0);
//         expect(EstimateItemsExecuter.doQueryFilldown([rng], [new ViewColumnInfo('', '', DataType.String), new ViewColumnInfo('', '', DataType.String)], rows)).toBeFalsy();
//         expect(EstimateItemsExecuter.doQueryFilldown([], [], [])).toBeFalsy();

//         // else path
//         subject.batchDeleteCompleted(1, false);
//         subject.batchAddCompleted(1);
//     })
//     // TODO: More; may use EC spec to test those requiring columns
// });
