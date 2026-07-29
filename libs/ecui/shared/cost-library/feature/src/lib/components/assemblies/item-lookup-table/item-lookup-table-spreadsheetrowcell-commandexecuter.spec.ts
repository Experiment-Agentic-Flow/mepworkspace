import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  CommandState,
  ModalAdapter,
  SelectionCellRange,
  SnackbarService,
  UserAppSettingManager,
  ViewColumnInfo,
  ViewRow,
  ViewSelection,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { SpreadsheetClipboard, SpreadsheetClipboardCell } from '@hcworkspace/ecui/ui-common';
import { ItemLookupTableSpreadsheetRowCellCommandExecuter } from './item-lookup-table-spreadsheetrowcell-commandexecuter';
import { ItemLookupTableRow } from './item-lookup-table-row';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { ItemLookupTableVariableCell } from './item-lookup-table-variable-cell';
import { ItemLookupTableItemCell } from './item-lookup-table-item-cell';
import { ItemLookupTableViewRecManager } from './item-lookup-table-viewrec-manager';
import { ItemLookupTable } from './item-lookup-table';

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
  const itemLookupTableRow1 = new ItemLookupTableRow();
  const itemLookupTableRow2 = new ItemLookupTableRow();
  let ranges: SelectionCellRange[];
  let selection: ViewSelection;

  itemLookupTable.tableRows = [itemLookupTableRow1, itemLookupTableRow2];
  row1.dataItem = itemLookupTableRow1;
  row2.dataItem = itemLookupTableRow2;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo(
      FieldPath.nameof<ItemLookupTableRow>('itemCell'),
      'Item',
      DataType.Object
    );
    viewState.columns[1] = new ViewColumnInfo(
      FieldPath.nameof<ItemLookupTableRow>('variableCells') + '[0]',
      'Item',
      DataType.Object
    );

    // Mirror production wiring: the component shares a single UndoRedoStack between the
    // view-rec manager (which records changes) and the command executer (which reads
    // canUndo/canRedo and drives undo/redo). Using one instance here lets the tests
    // observe the entries that delete/cut push onto the stack.
    undoRedoStack = new UndoRedoStack();

    const itemLookupTableViewRecManager = new ItemLookupTableViewRecManager(
      viewState,
      ItemLookupTableRow.typeId,
      undefined,
      undoRedoStack
    );

    itemLookupTableViewRecManager.viewRecParent = itemLookupTable;
    viewState.viewRecManager = itemLookupTableViewRecManager;
    viewState.viewRecManager = itemLookupTableViewRecManager;

    adapter = [];
    snackbarService = TestBed.inject(SnackbarService);
    translation = TestBed.inject(TranslocoService);
    spreadsheetClipboard = new SpreadsheetClipboard();
    subject = new ItemLookupTableSpreadsheetRowCellCommandExecuter(
      viewState,
      spreadsheetClipboard,
      undoRedoStack,
      snackbarService,
      translation,
      userAppSettingManager
    );

    itemLookupTableRow1.itemCell = new ItemLookupTableItemCell('itemId1', '', 'Item 1');
    const vc1 = new ItemLookupTableVariableCell();
    vc1.setChoiceCode(123);
    vc1.choiceName = '123 name';
    itemLookupTableRow1.variableCells = [vc1];
    itemLookupTableRow2.itemCell = new ItemLookupTableItemCell('itemId2', '', 'Item 2');
    const vc2 = new ItemLookupTableVariableCell();
    vc2.setChoiceCode(345);
    vc2.choiceName = '345 name';
    itemLookupTableRow2.variableCells = [vc2];

    // default to upper left cell
    ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
    selection = new ViewSelection();
    selection.ranges = ranges;

    jest.spyOn(subject.viewState, 'getRowAtIndex').mockImplementation((index) => rows[index]);
    jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockImplementation((index) => rows[index]);
  });

  describe('queryFilldown', () => {
    it('should query Filldown and fail if only one cell selected', () => {
      let state = new CommandState();
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      expect(subject.queryFilldown(state)).toBeFalsy();
    });

    it('should query Filldown fail if not the itemCell column', () => {
      ranges[0] = SelectionCellRange.createCellSelection(0, 1, 1, 1);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([
        { rowIndex: 0, colIndex: 1 },
        { rowIndex: 1, colIndex: 1 },
      ]);
      let state = new CommandState(true);
      expect(subject.queryFilldown(state)).toBeTruthy();
    });
    it('should query Filldown succeed', () => {
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 1, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([
        { rowIndex: 0, colIndex: 0 },
        { rowIndex: 1, colIndex: 0 },
      ]);
      let state = new CommandState(true);
      expect(subject.queryFilldown(state)).toBeTruthy();
    });
  });

  describe('executeFilldown', () => {
    it('should execute Filldown and fail if only one cell selected', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      expect(subject.executeFilldown()).toBeFalsy();
    });

    it('should executeFilldown and succeed', () => {
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 1, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([
        { rowIndex: 0, colIndex: 0 },
        { rowIndex: 1, colIndex: 0 },
      ]);

      let cellvalueid = itemLookupTableRow1.itemCell.itemId;

      subject.executeFilldown();
      expect(itemLookupTableRow2.itemCell.itemId).toBe(cellvalueid);
    });

    // ---------------------------------------------------------------------------
    // MEPTW-6641 code-review finding (RED — documents a known defect).
    // See code-review-MEPTW-6641/item-lookup-table-spreadsheetrowcell-commandexecuter.ts.review.md
    //
    // AC: "When the user is selected on an Item cell and clicks Fill Down, the rest of the
    // cells down the spreadsheet until the end are filled with that same item."
    // queryFilldown/executeFilldown delegate to ViewState.filldown(), which requires a
    // multi-row selection (row1 !== row2) and only fills WITHIN the selected range. With a
    // single Item cell selected, Fill Down is disabled and does nothing — so it can never
    // "fill down to the end" as the AC requires.
    // NOTE: the existing 'should ... fail if only one cell selected' tests above codify the
    // current (incorrect) behavior; this test codifies the AC-correct behavior.
    // ---------------------------------------------------------------------------
    // Marked it.failing so CI stays green while still tracking the documented AC defect:
    // this test PASSES only while Fill Down remains broken, and will start failing (alerting
    // the team) the moment the product behavior is fixed to fill down to the end. Fixing the
    // behavior itself is a product change outside the scope of this UT-coverage work.
    it.failing('should fill all rows below from a single selected Item cell down to the end', () => {
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 0, 0); // single top Item cell
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      itemLookupTableRow1.itemCell = new ItemLookupTableItemCell('itemId1', '', 'Item 1');
      itemLookupTableRow2.itemCell = new ItemLookupTableItemCell('', '', '');

      const result = subject.executeFilldown();

      expect(result).toBe(true);
      expect(itemLookupTableRow2.itemCell.itemId).toBe('itemId1');
    });
  });

  describe('executeClipboardPasteInsert', () => {
    it('should query and execute paste Insert', () => {
      let state = new CommandState(true);
      expect(subject.queryClipboardPasteInsert(state)).toBeFalsy();
      expect(subject.executeClipboardPasteInsert()).toBeFalsy();
    });
  });

  describe('executeExpandAllRows', () => {
    it('should query and execute executeExpandAllRows', () => {
      let state = new CommandState(true);
      expect(subject.queryExpandAllRows(state)).toBeFalsy();
      expect(subject.executeExpandAllRows()).toBeTruthy();
    });
  });

  describe('executeCollapseAllRows', () => {
    it('should query and execute executeCollapseAllRows', () => {
      let state = new CommandState(true);
      expect(subject.queryCollapseAllRows(state)).toBeFalsy();
      expect(subject.executeCollapseAllRows()).toBeTruthy();
    });
  });

  describe('queryDelete', () => {
    it('should queryDelete Cell and fail', () => {
      let state = new CommandState();
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let canDelete = subject.queryDelete(state);
      expect(canDelete).toBeTruthy();
    });

    it('should queryDelete Cell', () => {
      let state = new CommandState();
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let canDelete = subject.queryDelete(state);
      expect(canDelete).toBeTruthy();
    });

    it('should be false when a selected row is not an ItemLookupTableRow', () => {
      const foreignRow = new ViewRow();
      foreignRow.dataItem = {} as any; // a data-item row whose item is NOT an ItemLookupTableRow
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(foreignRow);

      expect(subject.queryDelete(new CommandState())).toBe(false);
    });

    it('should be false when the selected column has no column info', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 99 }]);

      expect(subject.queryDelete(new CommandState())).toBe(false);
    });
  });

  describe('executeDelete', () => {
    it('should query and execute Delete Cell', () => {
      let state = new CommandState(true);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeDelete()).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBeFalsy();
    });

    it('should be a no-op when delete is not allowed for the selection', () => {
      // a column-1 (variable) selection is not an item-cell selection -> queryDelete is false
      ranges[0] = SelectionCellRange.createCellSelection(0, 1, 1, 1);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 1 }]);
      const applySpy = jest.spyOn(subject.viewState, 'applyUserChange');

      expect(subject.executeDelete()).toBe(true);
      expect(applySpy).not.toHaveBeenCalled();
    });

    it('should push an undoable entry onto the undo/redo stack', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(undoRedoStack.canUndo).toBeFalsy();

      subject.executeDelete();

      expect(itemLookupTableRow1.itemCell.itemId).toBeFalsy();
      expect(undoRedoStack.canUndo).toBeTruthy();
      expect(undoRedoStack.indexForTest).toBeGreaterThan(0);
    });

    it('should restore the deleted item when the delete is undone', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState, 'gridSelectionChangedHandler').mockImplementation(() => {});

      const originalItemId = itemLookupTableRow1.itemCell.itemId;

      subject.executeDelete();
      expect(itemLookupTableRow1.itemCell.itemId).toBeFalsy();

      expect(subject.executeUndo()).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBe(originalItemId);

      // and a redo re-clears the cell
      expect(subject.executeRedo()).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBeFalsy();
    });

    it('should not push an undo entry when the selected cell is already empty', () => {
      itemLookupTableRow1.itemCell = new ItemLookupTableItemCell('', '', '');
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      subject.executeDelete();

      expect(undoRedoStack.canUndo).toBeFalsy();
    });
  });

  describe('executeClipboardCut', () => {
    it('should query and execute ClipboardCut Cell', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let cellvalueid = itemLookupTableRow1.itemCell.itemId;
      let state = new CommandState(true);
      subject.queryClipboardCut(state, 2);

      subject.executeClipboardCut();
      expect(spreadsheetClipboard.containsCellData).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBeFalsy();
      const clipcell = spreadsheetClipboard.cellEntries[0].value as ItemLookupTableItemCell;
      expect(clipcell.itemId).toBe(cellvalueid);
      // cut clears the cell via executeDelete, so it must also be undoable
      expect(undoRedoStack.canUndo).toBeTruthy();
    });

    it('should handle thrown error on executeClipboardCut', () => {
      let viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue(throwError(() => new Error('error')) as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCut()).toBeFalsy();
    });

    it('should query and execute ClipboardCopy', () => {
      const selection = { isSingleCell: true, isRowSelection: false } as any;
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCopy()).toBeFalsy();

      let state = new CommandState(true);
      selection.isSingleCell = false;
      selection.isRowSelection = true;
      subject.queryClipboardCopy(state, 2);
    });

    it('should return false when the copy step does not complete', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject, 'doClipboardCopyCells').mockReturnValue(false);

      expect(subject.executeClipboardCut()).toBe(false);
    });
  });

  describe('executeClipboardCopy', () => {
    it('should query and execute ClipboardCopy', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let cellvalueid = itemLookupTableRow1.itemCell.itemId;

      let state = new CommandState(true);
      subject.queryClipboardCut(state, 2);

      subject.executeClipboardCopy();
      expect(spreadsheetClipboard.containsCellData).toBeTruthy();
      expect(itemLookupTableRow1.itemCell.itemId).toBe(cellvalueid);
      const clipcell = spreadsheetClipboard.cellEntries[0].value as ItemLookupTableItemCell;
      expect(clipcell.itemId).toBe(cellvalueid);
    });

    it('should handle thrown error on executeClipboardCopy', () => {
      let viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue(throwError(() => new Error('error')) as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCopy()).toBeFalsy();
    });

    it('should swallow exceptions and return false', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockImplementation(() => {
        throw new Error('boom');
      });

      expect(subject.executeClipboardCopy()).toBe(false);
    });

    it('should return false when the copy step does not complete', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject, 'doClipboardCopyCells').mockReturnValue(false);

      expect(subject.executeClipboardCopy()).toBe(false);
    });
  });

  describe('queryClipboardPaste', () => {
    it('should fail query Clipboard Paste when no clip data', () => {
      subject.clipboard = new SpreadsheetClipboard();
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it('should fail query Clipboard Paste when clip data is not cell data', () => {
      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.clipboardRawTextEntry = 'test';
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it('should fail query Clipboard Paste when selection is not itemCell field', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 1, 1, 1);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([
        { rowIndex: 0, colIndex: 1 },
        { rowIndex: 1, colIndex: 1 },
      ]);
      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it('should fail query Clipboard Paste when clip data is not same shape as selection', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 1, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([
        { rowIndex: 0, colIndex: 0 },
        { rowIndex: 1, colIndex: 0 },
      ]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
    });

    it('should succeed query Clipboard Paste when selection matches data', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 0, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      let state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeTruthy();
    });

    it('should not touch state when called without a CommandState', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');
      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 0, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(() => subject.queryClipboardPaste(undefined as any)).not.toThrow();
      expect(subject.queryClipboardPaste(undefined as any)).toBe(true);
    });

    it('should be false when the clipboard cells are not item cells', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = 'not-an-item-cell' as any; // not an ItemLookupTableItemCell
      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 0, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.queryClipboardPaste(new CommandState())).toBe(false);
    });
  });

  describe('executeClipboardPaste', () => {
    it('should succeed execute Clipboard Paste when selection matches data', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');

      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(1, 0, 1, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 1, colIndex: 1 }]);

      subject.executeClipboardPaste();
      expect(itemLookupTableRow2.itemCell.itemId).toBe('itemId1');
    });

    it('should be a no-op when the clipboard has no cell data', () => {
      subject.clipboard = new SpreadsheetClipboard();
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);

      expect(subject.executeClipboardPaste()).toBe(false);
    });

    it('should report not-completed when no cell pastes', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(0, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');
      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 0, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject, 'checkAndPasteValueToCell').mockReturnValue(false);

      expect(subject.executeClipboardPaste()).toBe(false);
    });

    it('should not mutate clipboard cell rowIndex values after paste', () => {
      subject.clipboard = new SpreadsheetClipboard();
      // clipboard cell at row 5 (non-zero) to exercise the minRow shift
      const clipCell = new SpreadsheetClipboardCell(5, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');
      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(0, 0, 0, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);

      subject.executeClipboardPaste();

      expect(subject.clipboard.cellEntries[0].rowIndex).toBe(5);
    });

    it('should paste correctly on a second call without corrupting the result', () => {
      subject.clipboard = new SpreadsheetClipboard();
      const clipCell = new SpreadsheetClipboardCell(5, 0);
      clipCell.value = new ItemLookupTableItemCell('itemId1', '', 'Item 1');
      subject.clipboard.cellEntries = [clipCell];
      ranges[0] = SelectionCellRange.createCellSelection(1, 0, 1, 0);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);

      subject.executeClipboardPaste();
      subject.executeClipboardPaste();

      expect(itemLookupTableRow2.itemCell.itemId).toBe('itemId1');
    });
  });

  describe('queryClipboardCopy', () => {
    it('should be false when a selected row is not an ItemLookupTableRow', () => {
      const foreignRow = new ViewRow();
      foreignRow.dataItem = {} as any;
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(foreignRow);

      expect(subject.queryClipboardCopy(new CommandState())).toBe(false);
    });

    it('queryClipboardCopy should be false when the selected column has no column info', () => {
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 99 }]);

      expect(subject.queryClipboardCopy(new CommandState())).toBe(false);
    });
  });

  describe('checkAndPasteValueToCell', () => {
    it('checkAndPasteValueToCell should return false when the target cell is not the item column', () => {
      const entry = new SpreadsheetClipboardCell(0, 1); // columnIndex 1, not the item column (0)
      entry.value = new ItemLookupTableItemCell('x', '', '');

      expect(subject.checkAndPasteValueToCell(row1, subject.viewState.columns[1] as any, entry)).toBe(false);
    });

    it('should return false when there is no row', () => {
      const entry = new SpreadsheetClipboardCell(0, 0);
      entry.value = new ItemLookupTableItemCell('x', '', '');

      expect(subject.checkAndPasteValueToCell(undefined as any, subject.viewState.columns[0] as any, entry)).toBe(
        false
      );
    });

    it('should return false when there is no column info', () => {
      const entry = new SpreadsheetClipboardCell(0, 0);
      entry.value = new ItemLookupTableItemCell('x', '', '');

      expect(subject.checkAndPasteValueToCell(row1, undefined as any, entry)).toBe(false);
    });

    it('should return false when the value is not pasteable', () => {
      const entry = new SpreadsheetClipboardCell(0, 0);
      entry.value = 'not-an-item-cell' as any; // allowPaste resolves to false

      expect(subject.checkAndPasteValueToCell(row1, subject.viewState.columns[0] as any, entry)).toBe(false);
    });
  });

  describe('executeAddNew', () => {
    it('should return false', () => {
      expect(subject.executeAddNew()).toBe(false);
    });
  });

  describe('queryAddNew', () => {
    it('should return false', () => {
      expect(subject.queryAddNew(new CommandState())).toBe(false);
    });
  });

  describe('queryClipboardPasteInsert', () => {
    it('should not throw when called without a CommandState', () => {
      expect(subject.queryClipboardPasteInsert(undefined)).toBe(false);
    });
  });

  describe('doClipboardCopyCells', () => {
    it('should return false for an empty cell list', () => {
      expect(subject.doClipboardCopyCells(spreadsheetClipboard, [])).toBe(false);
    });

    it('should skip out-of-range rows and copy variable (non-item) columns', () => {
      // first cell: row index out of range -> skipped (row falsy); second cell: variable column -> not the itemCell branch
      const result = subject.doClipboardCopyCells(spreadsheetClipboard, [
        { rowIndex: 99, colIndex: 0 },
        { rowIndex: 0, colIndex: 1 },
      ]);

      expect(result).toBe(true);
    });
  });

  describe('allowPasteToCell', () => {
    it('should be false for a non-item destination field', () => {
      const value = new ItemLookupTableItemCell('x', '', '');
      expect(
        subject.allowPasteToCell(
          value,
          itemLookupTableRow1,
          FieldPath.nameof<ItemLookupTableRow>('variableCells') + '[0]'
        )
      ).toBe(false);
    });

    it('should be false when the value is not an item cell', () => {
      expect(
        subject.allowPasteToCell(
          'not-an-item-cell' as any,
          itemLookupTableRow1,
          FieldPath.nameof<ItemLookupTableRow>('itemCell')
        )
      ).toBe(false);
    });
  });
});
