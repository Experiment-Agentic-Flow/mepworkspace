import { TestBed } from "@angular/core/testing";
import { CommandState, ModalAdapter, SnackbarService, UndoRedoStack, ViewColumnInfo, ViewGroupRow, ViewInfo, ViewInfoKeys, ViewRec, ViewRow, ViewState } from "@hcworkspace/ecui/ui-common";
import { DataType } from "@hcworkspace/ecui/utils-common";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { SpreadsheetClipboard, SpreadsheetClipboardCell, SpreadsheetClipboardRow } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";
import { throwError } from "rxjs";
import { LabEqRateTableMemberSpreadsheetRowCellCommandExecuter } from "./labeqratetable-member-spreadsheetrowcell-commandexecuter";
import { LabEqRateTable, LabEqRateTableMemberRow } from "./labeqratetable-viewrec-manager";
import { LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

// TODO: this needs much more work

describe(LabEqRateTableMemberSpreadsheetRowCellCommandExecuter.name, () => {

    let subject: LabEqRateTableMemberSpreadsheetRowCellCommandExecuter;
    let translation: TranslocoService;
    let viewState: ViewState;
    let adapter: ModalAdapter[];
    let undoRedoStack: UndoRedoStack;
    let snackbarService: SnackbarService;
    let spreadsheetClipboard: SpreadsheetClipboard;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        }).compileComponents();
    });

    beforeEach(() => {
        viewState = new ViewState();
        viewState.columns[0] = new ViewColumnInfo("", "", DataType.Boolean);
        viewState.columns[0].hidden = true;
        viewState.columns[1] = new ViewColumnInfo("", "", DataType.Boolean);

        adapter = [];
        undoRedoStack = new UndoRedoStack();
        snackbarService = TestBed.inject(SnackbarService);
        translation = TestBed.inject(TranslocoService);
        spreadsheetClipboard = new SpreadsheetClipboard();
        subject = new LabEqRateTableMemberSpreadsheetRowCellCommandExecuter(viewState, spreadsheetClipboard, undoRedoStack, snackbarService, translation, adapter);
    });

    it("should query and execute Filldown", () => {
        expect(subject.executeFilldown()).toBeFalsy();

        let state = new CommandState(true);
        expect(subject.queryFilldown(state, 2)).toBeFalsy();
    });

    it("should query and execute executeExpandAllRows", () => {
      let state = new CommandState(true);
      expect(subject.queryExpandAllRows(state)).toBeFalsy();
      expect(subject.executeExpandAllRows()).toBeTruthy();
    });

    it("should query and execute executeCollapseAllRows", () => {
      let state = new CommandState(true);
      expect(subject.queryCollapseAllRows(state)).toBeFalsy();
      expect(subject.executeCollapseAllRows()).toBeTruthy();
    });

    it("should query and execute executeExpandRow", () => {
      let state = new CommandState(true);
      expect(subject.queryExpandRow(state)).toBeFalsy();
      expect(subject.executeExpandRow()).toBeTruthy();
    });

    it("should query and execute executeCollapseRow", () => {
      let state = new CommandState(true);
      expect(subject.queryCollapseRow(state)).toBeFalsy();
      expect(subject.executeCollapseRow()).toBeTruthy();
    });

    it("should query and execute queryPrintView and executeExportView", () => {
      let state = new CommandState(true);
      expect(subject.queryPrintView(state)).toBeTruthy();
      expect(subject.executePrintView()).toBeFalsy();
      expect(subject.queryExportView(state)).toBeTruthy();
      expect(subject.executeExportView()).toBeFalsy();
    });

    // it("should delete Rows", () => {
    //     let rows = [];

    //     rows.push(new ViewRow(new LabEqRateTableMemberRow (new LabEqRateTableMemberDto(), new LabEqTradeDto()));
    //     rows.push(new ViewRow(new LabEqRateTableMemberRow (new LabEqRateTableMemberDto(), new LabEqTradeDto())));

    // });

    it("should query and execute Delete", () => {
        let state = new CommandState(true);

        spyOn(subject.viewState, "getSelection").and.returnValue({ isSingleRowSelection: false, isRowSelection: true } as any);
        subject.queryDelete(state, 1);

        spyOn(subject, "queryDelete").and.returnValue(false);
        expect(subject.executeDelete(2)).toBeTruthy();
    });

    it("should query and execute ClipboardCut", () => {
        let row = new ViewRow();
        row.dataItem = new LabEqRateTableMemberRow (new LabEqRateTableMemberDto(), new LabEqTradeDto());
        //const selectedRowsSpy = spyOn(subject.viewState, "getSelectedRows").and.returnValue([row]);
        let viewStateSpy = spyOn(subject.viewState, "getSelection").and.returnValue({ isSingleRowSelection: true, isRowSelection: true } as any);

        let state = new CommandState(true);
        subject.queryClipboardCut(state, 2);

        //spyOn(subject, "doClipboardCopyRows").and.returnValue(false);
        expect(subject.executeClipboardCut()).toBeFalsy();

        viewStateSpy.and.returnValue({ isSingleCell: true, isRowSelection: false } as any);
        expect(subject.executeClipboardCut()).toBeFalsy();

        viewStateSpy.and.returnValue({ isSingleCell: false, isRowSelection: false } as any);
        expect(subject.executeClipboardCut()).toBeFalsy();

    });

    it("should query and execute ClipboardCopy", () => {
        let viewStateSpy = spyOn(subject.viewState, "getSelection").and.returnValue({ isSingleCell: false, isRowSelection: false } as any);
        expect(subject.executeClipboardCopy()).toBeFalsy();

        let state = new CommandState(true);
        viewStateSpy.and.returnValue({ isSingleCell: false, isRowSelection: true } as any);
        subject.queryClipboardCopy(state, 2);

        viewStateSpy.and.returnValue(throwError("error") as any);
        expect(subject.executeClipboardCopy()).toBeFalsy();

    });

    it("Clipboard Copy Rows and Clipboard Copy cells", () => {
        let viewState = new ViewState();

        expect(subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [{ colIndex: 1, rowIndex: 1 }])).toBeFalsy();

    });

    it("should execute Clipboard Paste", () => {
        subject.clipboard = new SpreadsheetClipboard();
        subject.clipboard.clipboardRawTextEntry = "test";
        let viewStateSpy = spyOn(subject.viewState, "getSelection").and.returnValue({ isSingleCell: true, ranges: [{ row1: 1, column1: 1 }] } as any);
        let viewRow = new ViewRow();

        expect(subject.queryClipboardPaste(new CommandState)).toBeFalsy();
        expect(subject.executeClipboardPaste()).toBeFalsy();

        viewStateSpy.and.returnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
        expect(subject.executeClipboardPaste()).toBeFalsy();


    });

    it("should check And Paste Value To Cell", () => {

        let row = new ViewRow();
        row.dataItem = new LabEqRateTableMemberRow (new LabEqRateTableMemberDto(), new LabEqTradeDto());
        let spy = spyOn(viewState, "getRowAtIndex").and.returnValue(row);
        let viewStateSpy = spyOn(subject.viewState, "getSelection").and.returnValue({ ranges: [{ row1: 1, column1: 1 }] } as any);

        let rateTable = new LabEqRateTable (new LabEqRateTableDto());
        expect(subject.checkAndPasteValueToCell(rateTable, "true")).toBeFalsy();

        subject.viewState.columns[1].dataType = DataType.Number;
        expect(subject.checkAndPasteValueToCell(rateTable, "1")).toBeFalsy();

        subject.viewState.columns[1].dataType = DataType.String;
        expect(subject.checkAndPasteValueToCell(rateTable, "test")).toBeFalsy();

        subject.viewState.columns[1].dataType = DataType.Date;
        expect(subject.checkAndPasteValueToCell(rateTable, new Date().toDateString())).toBeFalsy();

        let cell = new SpreadsheetClipboardCell(1, 1);
        cell.dataType = DataType.Number;

        expect(subject.checkAndPasteValueToCell(rateTable, cell)).toBeFalsy();


    });

    it("should check for Pasting RawText Clipboard Value", () => {
        subject.clipboard = new SpreadsheetClipboard();
        subject.clipboard.clipboardRawTextEntry = "test";
        let cInfo = new ViewColumnInfo("", "", DataType.String);
        cInfo.fieldName = "code";
        let row = new ViewRow();

        // let rateTable = new LabEqRateTable (new LabEqRateTableDto());        
        // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();

        // cInfo.fieldName = "costItemsByCode.labor.conversionUnit";
        // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();

        // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();

        // subject.clipboard.clipboardRawTextEntry = "1";
        // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();
    });

    it("should check and allow paste to cell", () => {

        // let copied = new SpreadsheetClipboardCell(1, 1);
        // copied.fieldName = "wbsItemsByCode.UniFormat.code";
        // copied.dataType = DataType.String;
        // let entity = new EstimateItem("1", "1");
        // const wbsType = new WbsType("1", "id", "UniFormat", "UniFormat");
        // const wbsHierarchy = new WbsHierarchy("1", wbsType.id, wbsType.name, wbsType.code);
        // wbsHierarchy.wbsTypes = [wbsType];
        // wbsType.wbsHierarchy = wbsHierarchy;
        // entity.estimate = new Estimate("1", "est")
        // entity.estimate.wbsTypes.add(wbsType);
        // wbsHierarchy.wbsTypes = [wbsType];
        // entity.estimate.wbsHierarchies.add(wbsHierarchy);
        // //row.dataItem.estimate.wbsItemsByCode = { "UniFormat": new WbsItem("1", "1", "UniFormat", "UniFormat") };

        // let estimate = new Estimate("1", "est");
        // expect(subject.allowPasteToCell("wbs", entity, "wbsItemsByCode.UniFormat.code", DataType.String, estimate, copied)).toBeFalsy();
        // expect(subject.allowPasteToCell("wbs", entity, "wbsItemsByCode.UniFormat1.code", DataType.String, estimate, copied)).toBeFalsy();

        // estimate.units = UnitRepository.loadFromUnitsAndTypes(
        //     [createUnitDto("unitCode", "unitName", unitTypeDto.id), createUnitDto("m", "Meter"), createUnitDto("ft", "Feet")], [unitTypeDto], "Number"
        // );
        // copied.fieldName = "takeoffUnit";
        // expect(subject.allowPasteToCell("unit", entity, "takeoffUnit", DataType.String, estimate, copied)).toBeFalsy();
        // expect(subject.allowPasteToCell("1", entity, "takeoffUnit", DataType.String, estimate, copied)).toBeFalsy();

        // const formula = new Formula()
        // formula.id = "1";
        // formula.name = "Formula1";
        // copied.fieldName = "formulaName";

        // estimate.formulaRepository = new RepositoryById<Formula>();
        // estimate.formulaRepository.load([formula]);
        // expect(subject.allowPasteToCell("formula", entity, "formulaName", DataType.String, estimate, copied)).toBeFalsy();
        // expect(subject.allowPasteToCell("1", entity, "formulaName", DataType.String, estimate, copied)).toBeFalsy();

        // copied.dataType = DataType.Boolean;
        // expect(subject.allowPasteToCell("formula", entity, "name", DataType.String, estimate, copied)).toBeFalsy();

        // copied.dataType = DataType.String;
        // copied.fieldName = "code";
        // expect(subject.allowPasteToCell("code", entity, "code", DataType.String, estimate, copied)).toBeTruthy();

        // copied.fieldName = "costItemsByCode.labor.conversionUnit";
        // expect(subject.allowPasteToCell("code", entity, "code", DataType.String, estimate, copied)).toBeFalsy();

        // copied.fieldName = "code";
        // let costItem = new CostItem("1", "1");
        // costItem.costType = new CostType("1", "1", "labor", "labor");
        // entity.costItemsByCode = { "labor": costItem };
        // expect(subject.allowPasteToCell("code", entity, "costItemsByCode.labor.conversionUnit", DataType.String, estimate, copied)).toBeFalsy();

        // copied.fieldName = "costItemsByCode.labor.conversionUnit";
        // expect(subject.allowPasteToCell("code", entity, "costItemsByCode.labor.conversionUnit", DataType.String, estimate, copied)).toBeFalsy();

        // expect(subject.allowPasteToCell("code", costItem, "costItemsByCode.labor.conversionUnit", DataType.String, estimate, copied)).toBeTruthy();

    });


});