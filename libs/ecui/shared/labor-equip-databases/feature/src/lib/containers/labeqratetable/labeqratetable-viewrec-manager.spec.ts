import { ChangeMethod, ChangeType, FieldPath, TrackableChangeUpdate, UndoableChangeAddRecord, UndoableChangeDeleteRecord, UndoableChangeField, UndoRedoStack } from "@hcworkspace/ecui/utils-common";

import { DataType } from "@hcworkspace/ecui/utils-common";
import { LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType, MemberBaseRate, MockLabEqDbDto, MockLabEqRateTableDto, MockLabEqRateTableMemberDto, MockLabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { LabEqRateTable, LabEqRateTableMemberRow, LabEqRateTableViewRecManager, LabEqTypeId } from "./labeqratetable-viewrec-manager";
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
    record1.memberBaseRates.push(br1);
    labEqRateTable.memberRows.push(record1);

    trade = trades.firstOrDefault(t => t.id === dto2.tradeId);
    const record2 = new LabEqRateTableMemberRow(dto2, trade);
    record2.memberBaseRates.push(br2);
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

  it("should recalcOnFieldChange for a member row", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    const item = recs[0];
    item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
    const dbs = MockLabEqDbDto.getMockDbs();
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    item.labEqRateTable.labEqRateTableDto = tbls[0]
    item.memberDto= mem[0];
    let members: LabEqRateTableMemberRow[]= [];
    for(let i=0; i< mem.length; i++) {
      members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
    }
    item.labEqRateTable.memberRows = members;
    let resolved = item.recalcOnFieldChange( "memberUserRates[0].amount", 10, 20);
    expect(resolved).toBeTruthy();
    expect(item.memberBaseRates[0].totalRate).toEqual(0);
    expect(item.memberBaseRates[1].totalRate).toEqual(44);
    expect(item.memberUserRates[0].amount).toEqual(3);
  });

  it("should recalcOnFieldChange for a member row by applying baserate value", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    const item = recs[0];
    item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
    const dbs = MockLabEqDbDto.getMockDbs();
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    item.labEqRateTable.labEqRateTableDto = tbls[0]
    item.memberDto= mem[0];
    let members: LabEqRateTableMemberRow[]= [];
    for(let i=0; i< mem.length; i++) {
      members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
    }
    item.labEqRateTable.memberRows = members;

    let resolved1 = item.recalcOnFieldChange( "memberBaseRates[0].baseRate", item.memberBaseRates[0].baseRate, 100);
    expect(resolved1).toBeTruthy();
    expect(item.memberBaseRates[0].totalRate).toEqual(20);
    expect(item.memberBaseRates[1].totalRate).toEqual(44);
    expect(item.memberUserRates[0].amount).toEqual(3);
  });

  // it("should recalcOnFieldChange for a member row", () => {
  //   const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
  //   const item = recs[0];
  //   item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
  //   const dbs = MockLabEqDbDto.getMockDbs();
  //   const trades = MockLabEqTradeDto.getMockTrades();
  //   const tbls = MockLabEqRateTableDto.getMockRateTables();
  //   const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
  //   item.labEqRateTable.labEqRateTableDto = tbls[0]
  //   item.memberDto= mem[0];
  //   let members: LabEqRateTableMemberRow[]= [];
  //   for(let i=0; i< mem.length; i++) {
  //     members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
  //   }
  //   item.labEqRateTable.memberRows = members;
  //   const memberRow = members[2];
  //   memberRow.labEqRateTable = item.labEqRateTable;
  //   memberRow.labEqRateTable.baseRateColumns = tbls[0].baseRateColumns;
  //   memberRow.labEqRateTable.userRateColumns = tbls[0].userRateColumns;
  //   memberRow.memberDto = mem[2];
  //   memberRow.memberDto.memberBaseRates = mem[0].memberBaseRates;
  //   memberRow.memberDto.memberUserRates = mem[0].memberUserRates;
  //   let resolved2 = memberRow.recalcOnFieldChange( "memberBaseRates[1].baseRate", memberRow.memberBaseRates[1].baseRate, 100);
  //   expect(resolved2).toBeTruthy();
  //   expect(memberRow.memberBaseRates[0].totalRate).toEqual(23);
  //   expect(memberRow.memberBaseRates[1].totalRate).toEqual(20);
  //   expect(memberRow.memberUserRates[0].amount).toEqual(3);
  // });

  it("should recalcOnFieldChange for all member rows based on amount", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    let item = recs[0];
    item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
    const dbs = MockLabEqDbDto.getMockDbs();
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    item.labEqRateTable.labEqRateTableDto = tbls[0]
    item.labEqRateTable.baseRateColumns = tbls[0].baseRateColumns;
    item.labEqRateTable.userRateColumns = tbls[0].userRateColumns;
    item.memberDto= mem[0];
    item.memberDto.memberBaseRates = mem[0].memberBaseRates;
    item.memberDto.memberUserRates = mem[0].memberUserRates;
    let members: LabEqRateTableMemberRow[] = [];
    for(let i=0; i< mem.length; i++) {
      members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
    }
    item= members[0];
    let resolved = item.recalcOnFieldChange( "memberUserRates[0].amount", item.memberUserRates[0].amount, 20, true);
    expect(resolved).toBeTruthy();
    expect(item.memberBaseRates[0].totalRate).toEqual(0);
    expect(item.memberBaseRates[1].totalRate).toEqual(44);
    expect(item.memberUserRates[0].amount).toEqual(3);
    expect(item.memberUserRates[1].amount).toEqual(undefined);
  });

  it("should recalcOnFieldChange for all member rows based on %rate", () => {
    const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
    let item = recs[0];
    item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    item.labEqRateTable.labEqRateTableDto = tbls[0]
    item.labEqRateTable.baseRateColumns = tbls[0].baseRateColumns;
    item.labEqRateTable.userRateColumns = tbls[0].userRateColumns;
    item.memberDto= mem[0];
    item.memberDto.memberBaseRates = mem[0].memberBaseRates;
    item.memberDto.memberUserRates = mem[0].memberUserRates;
    let members: LabEqRateTableMemberRow[] = [];
    for(let i=0; i< mem.length; i++) {
      members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
    }
    item= members[0];
    let resolved1 = item.recalcOnFieldChange( "memberUserRates[1].value", item.memberUserRates[1].value, 20, true);
    expect(resolved1).toBeTruthy();
    expect(item.memberUserRates[0].value).toEqual(10);
    expect(item.memberUserRates[1].value).toEqual(undefined);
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
