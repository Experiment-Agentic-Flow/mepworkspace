import { ChangeMethod, ChangeType, FieldPath, TrackableChangeUpdate, UndoableChangeAddRecord, UndoableChangeDeleteRecord, UndoableChangeField, UndoRedoStack } from "@hcworkspace/ecui/utils-common";

import { DataType } from "@hcworkspace/ecui/utils-common";
import { LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType, MemberBaseRate } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { LabEqRateTable, LabEqRateTableMemberRow, LabEqRateTableViewRecManager, LabEqTypeId } from "./labeqratetable-viewrec-manager";
import { View } from "@hcworkspace/shared/estimating/drawing-views/model";
import { ViewState } from "@hcworkspace/ecui/ui-common";

describe(LabEqRateTableViewRecManager.name, () => {
  let labEqRateTableViewRecManager: LabEqRateTableViewRecManager;
  let labEqRateTable: LabEqRateTable;
  let viewState = new ViewState();
  let undoRedoStack = new UndoRedoStack()
  let translation;

  beforeEach(() => {
    const trade1: LabEqTradeDto  = { id: "t123", code: "CARP", name: "Carpenter"} as LabEqTradeDto;
    const trade2: LabEqTradeDto  = { id: "t456", code: "ELEC", name: "Electrician"} as LabEqTradeDto;
    const trades = [trade1, trade2];
    const dto1: LabEqRateTableMemberDto  = { id: "m123", rateTableId: "rt123", tradeId: "t123", databaseId: "db123", } as LabEqRateTableMemberDto;
    const dto2: LabEqRateTableMemberDto  = { id: "m456", rateTableId: "rt123", tradeId: "t456", databaseId: "db123"} as LabEqRateTableMemberDto;
    const br1: MemberBaseRate = { totalRate: 10 } as MemberBaseRate; 
    const br2: MemberBaseRate = { totalRate: 20 } as MemberBaseRate; 

    labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
    labEqRateTable.name = "Test Rate Table"
    let trade = trades.firstOrDefault(t => t.id === dto1.tradeId);
    const record1 = new LabEqRateTableMemberRow(dto1, trade);
    record1.baseRates.push(br1);
    labEqRateTable.memberRows.push(record1);

    trade = trades.firstOrDefault(t => t.id === dto2.tradeId);
    const record2 = new LabEqRateTableMemberRow(dto2, trade);
    record2.baseRates.push(br2);
    labEqRateTable.memberRows.push(record2);

    labEqRateTableViewRecManager = new LabEqRateTableViewRecManager(viewState, LabEqTypeId.RateTableMemberRowTypeId, translation, undoRedoStack);
    labEqRateTableViewRecManager.viewRecParent = labEqRateTable;
  });

  it("should be created", () => {
    expect(labEqRateTableViewRecManager).toBeTruthy();
  });

  it("should createBlankItem", () => {
    let blank = labEqRateTableViewRecManager.createBlankItem(LabEqTypeId.RateTableMemberRowTypeId);
    expect(blank).toBeTruthy();

    blank = labEqRateTableViewRecManager.createBlankItem("junk");
    expect(blank).toBeFalsy();
  });

  it("should resolveToRecsAndField", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    const item = recs[0];

    let resolved = labEqRateTableViewRecManager.resolveToRecsAndField(item, "anything", LabEqTypeId.RateTableMemberRowTypeId);
    expect(resolved.viewRecs.length).toBeGreaterThan(0);

    resolved = labEqRateTableViewRecManager.resolveToRecsAndField(item, "anything", "some-other-typeId");
    expect(resolved.viewRecs.length).toBe(0);
  });

  it("should recalcOnFieldChange", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    const item = recs[0];

    let resolved = item.recalcOnFieldChange( "name", "hello", "goodbye");
    expect(resolved).toBeTruthy();
  });

  it("should setFieldvalue", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    const item = recs[0];

    let resolved = labEqRateTableViewRecManager.fieldValueSetter(item, "name", "hello");
    expect(resolved).toBeTruthy();
  });

  it("should copyFieldValue", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    const itemFrom = recs[0];
    const itemTo = recs[1];

    let something = labEqRateTableViewRecManager.fieldValueCopier(itemFrom, itemTo, "name");
    expect(something).toBeTruthy();
  });

  it("should fieldWasChanged", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    let item = recs[0];
    let resolved = labEqRateTableViewRecManager.fieldWasChanged(
      item,
      FieldPath.nameof<LabEqRateTableMemberRow>("name"),
      "hello",
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();
  });

  it("should fieldWasChangedTrackableChange", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    let item = recs[0];
    const trackableChangeUpdate = new TrackableChangeUpdate(item.id, item.id, LabEqTypeId.RateTableMemberRowTypeId, "code", "CARP", "CARP2");
    trackableChangeUpdate.changeMethod = ChangeMethod.CellEdit;

    let change = labEqRateTableViewRecManager.fieldWasChangedTrackableChange(item, trackableChangeUpdate, undefined);
    expect(change).toBeTruthy();
  });

  it("should resolveToRecsAndField", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    const item = recs[0];

    let resolved = labEqRateTableViewRecManager.resolveToRecsAndField(item, "anything", LabEqTypeId.RateTableMemberRowTypeId);
    expect(resolved.viewRecs.length).toBeGreaterThan(0);

    resolved = labEqRateTableViewRecManager.resolveToRecsAndField(item, "anything", "some-other-typeId");
    expect(resolved.viewRecs.length).toBe(0);
  });

  it("Coverage", () => {
    const recs = labEqRateTable.memberRows;
    const rec = recs.firstOrDefault(i => i.code == "CARP");
    expect(
      labEqRateTableViewRecManager.fieldValueFormatter(
        rec,
        "Name",
        "name",
        DataType.String,
        undefined
      )
    ).toBeDefined();

    labEqRateTableViewRecManager.rowWasDeleted(rec, ChangeMethod.RowDelete)
    labEqRateTableViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.Edit)    
    labEqRateTableViewRecManager.batchChangeEnd(ChangeType.Update);
    
    labEqRateTableViewRecManager.fieldValueStyler(undefined, "", "", DataType.String);
    labEqRateTableViewRecManager.doUndoRedoFieldChange({} as UndoableChangeField, false, undefined);
    labEqRateTableViewRecManager.doUndoRedoAddChange({} as UndoableChangeAddRecord, false, undefined);
    labEqRateTableViewRecManager.doUndoRedoDeleteChange({} as UndoableChangeDeleteRecord, false, undefined);
  });

  it("should LabEqRateTableMemberRow ", () => {
    const rec = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
    rec.hidden = ! rec.hidden;
    rec.isDeleted = ! rec.isDeleted;
    rec.tradeId = rec.tradeId + " ";
    rec.rateTableId = rec.rateTableId + " ";
    
    const trackableChangeUpdate = new TrackableChangeUpdate(rec.id, rec.id, LabEqTypeId.RateTableMemberRowTypeId, "code", "CARP", "CARP2");
    trackableChangeUpdate.changeMethod = ChangeMethod.CellEdit;

    let change = labEqRateTableViewRecManager.fieldWasChangedTrackableChange(rec, trackableChangeUpdate, undefined);
    expect(change).toBeTruthy();
  });  
});
