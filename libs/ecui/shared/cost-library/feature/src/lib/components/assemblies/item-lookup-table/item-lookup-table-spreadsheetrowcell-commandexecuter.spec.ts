import { TestBed } from "@angular/core/testing";
import { throwError } from "rxjs";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { CommandState, ModalAdapter, SelectionCellRange, SnackbarService, UserAppSettingManager, ViewColumnInfo, ViewRow, ViewSelection, ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldPath, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { SpreadsheetClipboard, SpreadsheetClipboardCell } from "@hcworkspace/ecui/ui-common";
import { ItemLookupTableSpreadsheetRowCellCommandExecuter } from "./item-lookup-table-spreadsheetrowcell-commandexecuter";
import { ItemLookupTableRow } from "./item-lookup-table-row";
import { Variable } from "@hcworkspace/ecui/shared/formulas/model";
import { ItemLookupTableVariableCell } from "./item-lookup-table-variable-cell";
import { ItemLookupTableItemCell } from "./item-lookup-table-item-cell";
import { ItemLookupTableViewRecManager } from "./item-lookup-table-viewrec-manager";
import { ItemLookupTable } from "./item-lookup-table";

describe(ItemLookupTableSpreadsheetRowCellCommandExecuter.name, () => {
  let subject: ItemLookupTableSpreadsheetRowCellCommandExecuter;
  let translation: TranslocoService;
  let viewState: ViewState;
  let adapter: ModalAdapter[];
  let undoRedoStack: UndoRedoStack;
  let snackbarService: SnackbarService;
  let spreadsheetClipboard: SpreadsheetClipboard;
  let userAppSettingManager: UserAppSettingManager;
  let variables: Variable[] = [];
  let itemLookupTable = new ItemLookupTable();
  const row1 = new ViewRow();
  const row2 = new ViewRow();
  const rows = [row1, row2];
  const itemLookupTableRow1 = new ItemLookupTableRow ();
  const itemLookupTableRow2 = new ItemLookupTableRow ();
  let ranges: SelectionCellRange[];
  let selection: ViewSelection;

  itemLookupTable.tableRows = [itemLookupTableRow1, itemLookupTableRow2];
  row1.dataItem = itemLookupTableRow1;
  row2.dataItem = itemLookupTableRow2;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
          imports: [
            TranslocoTestingModule.forRoot({
              langs: { en: {} },
              translocoConfig: {
                availableLangs: ['en'],
                  defaultLang: 'en',
              }
            }),
            TranslocoLocaleModule
          ],
      }).compileComponents();
  });

  beforeEach(() => {
    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo(FieldPath.nameof<ItemLookupTableRow>("itemCell"), "Item", DataType.Object);
    viewState.columns[1] = new ViewColumnInfo(FieldPath.nameof<ItemLookupTableRow>("variableCells") + "[0]", "Item", DataType.Object);

    const itemLookupTableViewRecManager = new ItemLookupTableViewRecManager(
      viewState,
      ItemLookupTableRow.typeId,
      undefined,
      new UndoRedoStack()
    );

    itemLookupTableViewRecManager.viewRecParent = itemLookupTable;
    viewState.viewRecManager = itemLookupTableViewRecManager;
    viewState.viewRecManager = itemLookupTableViewRecManager;

    adapter = [];
    undoRedoStack = new UndoRedoStack();
    snackbarService = TestBed.inject(SnackbarService);
    translation = TestBed.inject(TranslocoService);
    spreadsheetClipboard = new SpreadsheetClipboard();
    subject = new ItemLookupTableSpreadsheetRowCellCommandExecuter(viewState, spreadsheetClipboard, undoRedoStack, snackbarService, translation, userAppSettingManager);

    itemLookupTableRow1.itemCell = new ItemLookupTableItemCell("itemId1", "", "Item 1");
    itemLookupTableRow1.variableCells = [new ItemLookupTableVariableCell(123, "123 name")];
    itemLookupTableRow2.itemCell = new ItemLookupTableItemCell("itemId2", "", "Item 2");
    itemLookupTableRow2.variableCells = [new ItemLookupTableVariableCell(345, "345 name")];

    // default to upper left cell
    ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
    selection = new ViewSelection();
    selection.ranges = ranges;

    jest.spyOn(subject.viewState, "getRowAtIndex").mockImplementation((index) => rows[index]);
    jest.spyOn(subject.viewState.viewTable, "getRowByIndex").mockImplementation((index) => rows[index]);
  });

  describe('queryFilldown', () => {
    it("should query Filldown and fail if only one cell selected", () => {
      let state = new CommandState();
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      expect(subject.queryFilldown(state)).toBeFalsy();
    });

    it("should query Filldown fail if not the itemCell column", () => {
      ranges[0] = SelectionCellRange.createCellSelection(0, 1, 1, 1);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 1 }, { rowIndex: 1, colIndex: 1 }]);
      let state = new CommandState(true);
      expect(subject.queryFilldown(state)).toBeTruthy();
    });  
    it("should query Filldown succeed", () => {
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 1, 0);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }, { rowIndex: 1, colIndex: 0 }]);
      let state = new CommandState(true);
      expect(subject.queryFilldown(state)).toBeTruthy();
    });      
  });

  describe('executeFilldown', () => {
    it("should execute Filldown and fail if only one cell selected", () => {
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      expect(subject.executeFilldown()).toBeFalsy();
    });

    it("should executeFilldown and succeed", () => {
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 1, 0);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }, { rowIndex: 1, colIndex: 0 }]);
      
      let cellvalueid = itemLookupTableRow1.itemCell.itemId;

      subject.executeFilldown();
      expect(itemLookupTableRow2.itemCell.itemId).toBe(cellvalueid);
    });      
  });

  describe('executeClipboardPasteInsert', () => {
    it("should query and execute paste Insert", () => {
      let state = new CommandState(true);
      expect(subject.queryClipboardPasteInsert(state)).toBeFalsy();
      expect(subject.executeClipboardPasteInsert()).toBeFalsy();
    });
  });

  describe('executeExpandAllRows', () => {
    it("should query and execute executeExpandAllRows", () => {
      let state = new CommandState(true);
      expect(subject.queryExpandAllRows(state)).toBeFalsy();
      expect(subject.executeExpandAllRows()).toBeTruthy();
    });
  });

  describe('executeCollapseAllRows', () => {
    it("should query and execute executeCollapseAllRows", () => {
      let state = new CommandState(true);
      expect(subject.queryCollapseAllRows(state)).toBeFalsy();
      expect(subject.executeCollapseAllRows()).toBeTruthy();
    });
  });

  describe('queryDelete', () => {
    it("should queryDelete Cell and fail", () => {
      let state = new CommandState();
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      
      let canDelete = subject.queryDelete(state);
      expect(canDelete).toBeTruthy();
    });

    it("should queryDelete Cell", () => {
      let state = new CommandState();
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      
      let canDelete = subject.queryDelete(state);
      expect(canDelete).toBeTruthy();
    });
  });

  describe('executeDelete', () => {
    it("should query and execute Delete Cell", () => {
      let state = new CommandState(true);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeDelete()).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBeFalsy();
    });
  });

  describe('executeClipboardCut', () => {
    it("should query and execute ClipboardCut Cell", () => {

      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let cellvalueid = itemLookupTableRow1.itemCell.itemId;
      let state = new CommandState(true);
      subject.queryClipboardCut(state, 2);

      subject.executeClipboardCut();
      expect(spreadsheetClipboard.containsCellData).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBeFalsy();
      const clipcell = spreadsheetClipboard.cellEntries[0].value as ItemLookupTableItemCell;
      expect(clipcell.itemId).toBe(cellvalueid);
    });

    it("should handle thrown error on executeClipboardCut", () => {
      let viewStateSpy = jest.spyOn(subject.viewState, "getSelection").mockReturnValue(throwError(() => new Error("error")) as any);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCut()).toBeFalsy();
    });      
  });

  describe('executeClipboardCut', () => {
    it("should query and execute ClipboardCopy", () => {
      const selection = { isSingleCell: true, isRowSelection: false } as any;
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCopy()).toBeFalsy();

      let state = new CommandState(true);
      selection.isSingleCell = false;
      selection.isRowSelection = true;
      subject.queryClipboardCopy(state, 2);
    });
  });

  describe('executeClipboardCopy', () => {
    it("should query and execute ClipboardCopy", () => {

      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let cellvalueid = itemLookupTableRow1.itemCell.itemId;

      let state = new CommandState(true);
      subject.queryClipboardCut(state, 2);

      subject.executeClipboardCopy();
      expect(spreadsheetClipboard.containsCellData).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBe(cellvalueid);
      const clipcell = spreadsheetClipboard.cellEntries[0].value as ItemLookupTableItemCell;
      expect(clipcell.itemId).toBe(cellvalueid);
    });

    it("should handle thrown error on executeClipboardCopy", () => {
      let viewStateSpy = jest.spyOn(subject.viewState, "getSelection").mockReturnValue(throwError(() => new Error("error")) as any);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCopy()).toBeFalsy();
    });
  });

  describe('queryClipboardPaste', () => {
    it("should fail query Clipboard Paste when no clip data", () => {
      subject.clipboard = new SpreadsheetClipboard();
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it("should fail query Clipboard Paste when clip data is not cell data", () => {
      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.clipboardRawTextEntry = "test";
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it("should fail query Clipboard Paste when selection is not itemCell field", () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell("itemId1", "", "Item 1");

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 1, 1, 1);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 1 }, { rowIndex: 1, colIndex: 1 }]);
      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it("should fail query Clipboard Paste when clip data is not same shape as selection", () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell("itemId1", "", "Item 1");

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 1, 0);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }, { rowIndex: 1, colIndex: 0 }]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it("should succeed query Clipboard Paste when selection matches data", () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell("itemId1", "", "Item 1");

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 0, 0);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeTruthy();
    });      
  });

  describe('executeClipboardPaste', () => {
    it("should succeed execute Clipboard Paste when selection matches data", () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell("itemId1", "", "Item 1");

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(1, 0, 1, 0);
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(subject.viewState, "getSelectedCellIndexes").mockReturnValue([{ rowIndex: 1, colIndex: 1 }]);

      subject.executeClipboardPaste();
      expect(itemLookupTableRow2.itemCell.itemId).toBe("itemId1");
    });   
  });
});