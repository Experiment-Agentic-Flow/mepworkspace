import { TestBed } from '@angular/core/testing';
import {
  CommandState,
  SnackbarService,
  UserAppSettingManager,
  ViewColumnInfo,
  ViewRow,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SpreadsheetClipboard, SpreadsheetClipboardCell } from '@hcworkspace/ecui/ui-common';
import { throwError, of } from 'rxjs';
import { LabEqRateTableMemberSpreadsheetRowCellCommandExecuter } from './labeqratetable-member-spreadsheetrowcell-commandexecuter';
import { LabEqRateTable, LabEqRateTableMemberRow } from './lab-eq-rate-table';
import {
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  LabEqType,
  LabEqUserRateColumnType,
  UserRateColumn,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

// TODO: this needs much more work

describe(LabEqRateTableMemberSpreadsheetRowCellCommandExecuter.name, () => {
  let subject: LabEqRateTableMemberSpreadsheetRowCellCommandExecuter;
  let translation: TranslocoService;
  let viewState: ViewState;
  let undoRedoStack: UndoRedoStack;
  let snackbarService: SnackbarService;
  let spreadsheetClipboard: SpreadsheetClipboard;
  let userAppSettingManager: UserAppSettingManager;

  const userAppSettingManagerStub = <any>{
    getSettingByKeys(key1, key2) {
      return of(false);
    },

    setSettingByKeys(value, key1, key2) {},
  };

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
      providers: [{ provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub }],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    undoRedoStack = new UndoRedoStack();
    snackbarService = TestBed.inject(SnackbarService);
    translation = TestBed.inject(TranslocoService);
    userAppSettingManager = TestBed.inject(UserAppSettingManager);
    spreadsheetClipboard = new SpreadsheetClipboard();
    subject = new LabEqRateTableMemberSpreadsheetRowCellCommandExecuter(
      viewState,
      spreadsheetClipboard,
      undoRedoStack,
      snackbarService,
      translation,
      userAppSettingManager
    );
  });

  describe('executeFilldown', () => {
    it('should return false and not call filldown when filldown is not allowed', () => {
      const filldownSpy = jest.spyOn(subject.viewState, 'filldown');

      const result = subject.executeFilldown();

      expect(result).toBeFalsy();
      expect(filldownSpy).not.toHaveBeenCalled();
    });

    it('should set state as disabled and return false when querying filldown when not allowed', () => {
      const state = new CommandState(true);

      const result = subject.queryFilldown(state, 2);

      expect(result).toBeFalsy();
      expect(state.isDisabled).toBe(true);
    });

    it('should call filldown and return true when filldown is allowed', () => {
      jest.spyOn(subject.viewState, 'queryFilldown').mockReturnValue(true);
      const filldownSpy = jest.spyOn(subject.viewState, 'filldown').mockImplementation(() => {});

      const result = subject.executeFilldown();

      expect(result).toBeTruthy();
      expect(filldownSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('executeRefresh', () => {
    it('should query and execute refresh', () => {
      // COVERAGE_ONLY
      expect(subject.executeRefresh()).toBeTruthy();

      const state = new CommandState(true);
      expect(subject.queryRefresh(state, 2)).toBeTruthy();
    });
  });

  describe('canPasteEntity', () => {
    it('should return true when entity is LabEqRateTableMemberRow and typeId matches, and false otherwise', () => {
      const row = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      expect(subject.canPasteEntity(row, row.typeId)).toBeTruthy();
      expect(subject.canPasteEntity(row, '')).toBeFalsy();
      expect(subject.canPasteEntity(null as any, row.typeId)).toBeFalsy();
    });
  });

  describe('canPasteRawTextClipboardValue', () => {
    it('should return true for string type and valid number/boolean text, false for invalid values', () => {
      const row = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      const viewRow = new ViewRow();
      const columnInfo = new ViewColumnInfo('dummy', 'dummy', DataType.String);
      viewRow.dataItem = row;
      const rateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);

      let result = subject.canPasteRawTextClipboardValue('hello', columnInfo, viewRow, rateTable);
      expect(result).toBe(true);

      columnInfo.dataType = DataType.Number;
      result = subject.canPasteRawTextClipboardValue('hello', columnInfo, viewRow, rateTable);
      expect(result).toBe(false);
      result = subject.canPasteRawTextClipboardValue('1', columnInfo, viewRow, rateTable);
      expect(result).toBe(true);

      columnInfo.dataType = DataType.Boolean;
      result = subject.canPasteRawTextClipboardValue('hello', columnInfo, viewRow, rateTable);
      expect(result).toBe(false);
      result = subject.canPasteRawTextClipboardValue('true', columnInfo, viewRow, rateTable);
      expect(result).toBe(true);
      result = subject.canPasteRawTextClipboardValue('false', columnInfo, viewRow, rateTable);
      expect(result).toBe(true);
    });

    it('should check for Pasting RawText Clipboard Value', () => {
      // COVERAGE_ONLY
      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.clipboardRawTextEntry = 'test';
      const cInfo = new ViewColumnInfo('', '', DataType.String);
      cInfo.fieldName = 'code';
      const row = new ViewRow();

      // let rateTable = new LabEqRateTable (new LabEqRateTableDto());
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();

      // cInfo.fieldName = "costItemsByCode.labor.conversionUnit";
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();

      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();

      // subject.clipboard.clipboardRawTextEntry = "1";
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, rateTable)).toBeFalsy();
    });
  });

  describe('executeClipboardPasteInsert', () => {
    it('should return false and disable state when paste insert is not supported', () => {
      expect(subject.executeClipboardPasteInsert()).toBeFalsy();

      const state = new CommandState(true);
      const result = subject.queryClipboardPasteInsert(state, 2);

      expect(result).toBeFalsy();
      expect(state.isDisabled).toBe(true);
    });
  });

  describe('general', () => {
    it('should query and execute executeExpandAllRows', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);
      expect(subject.queryExpandAllRows(state)).toBeFalsy();
      expect(subject.executeExpandAllRows()).toBeTruthy();
    });

    it('should query and execute executeCollapseAllRows', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);
      expect(subject.queryCollapseAllRows(state)).toBeFalsy();
      expect(subject.executeCollapseAllRows()).toBeTruthy();
    });

    it('should query and execute executeExpandRow', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);
      expect(subject.queryExpandRow(state)).toBeFalsy();
      expect(subject.executeExpandRow()).toBeTruthy();
    });

    it('should query and execute executeCollapseRow', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);
      expect(subject.queryCollapseRow(state)).toBeFalsy();
      expect(subject.executeCollapseRow()).toBeTruthy();
    });

    it('should query and execute queryPrintView and executeExportView', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);
      expect(subject.queryPrintView(state)).toBeTruthy();
      expect(subject.executePrintView()).toBeFalsy();
      expect(subject.queryExportView(state)).toBeTruthy();
      expect(subject.executeExportView()).toBeFalsy();
    });
  });

  describe('executeDelete', () => {
    it('should query and execute Delete Row', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);
      const selection = { isSingleRowSelection: false, isRowSelection: true, isSingleCell: false } as any;
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);

      subject.queryDelete(state, 1);

      jest.spyOn(subject, 'queryDelete').mockReturnValue(false);
      expect(subject.executeDelete(2)).toBeTruthy();
    });

    it('should query and execute Delete Cell', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);
      const selection = { isSingleRowSelection: false, isRowSelection: false, isSingleCell: true } as any;
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      subject.queryDelete(state, 1);

      jest.spyOn(subject, 'queryDelete').mockReturnValue(false);
      expect(subject.executeDelete(2)).toBeTruthy();
    });
  });

  describe('queryDelete', () => {
    it('should return false and disable state when selection is not a single cell', () => {
      // Arrange
      const state = new CommandState(true);
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: false } as any);

      // Act
      const result = subject.queryDelete(state);

      // Assert
      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
    });

    it('should return false early when getSelectedCellIndexes returns null', () => {
      // Arrange
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue(null as any);

      // Act
      const result = subject.queryDelete(undefined);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false early when getSelectedCellIndexes returns empty array', () => {
      // Arrange
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([]);

      // Act
      const result = subject.queryDelete(undefined);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false early when first cell index is falsy', () => {
      // Arrange
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([null as any]);

      // Act
      const result = subject.queryDelete(undefined);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false and disable state when row data item is not a LabEqRateTableMemberRow', () => {
      // Arrange
      const state = new CommandState(true);
      const viewRow = new ViewRow();
      viewRow.dataItem = {};
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(viewRow as any);
      jest
        .spyOn(subject.viewState, 'getColumnAtIndex')
        .mockReturnValue(new ViewColumnInfo('name', 'name', DataType.String));

      // Act
      const result = subject.queryDelete(state);

      // Assert
      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
    });

    it('should return false and disable state when fieldChangeAllowed returns false for non-rate field', () => {
      // Arrange
      const state = new CommandState(true);
      const viewRow = new ViewRow();
      viewRow.dataItem = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(viewRow as any);
      // 'name' is not a base/user rate column field → fieldChangeAllowed returns false
      jest
        .spyOn(subject.viewState, 'getColumnAtIndex')
        .mockReturnValue(new ViewColumnInfo('name', 'name', DataType.String));

      // Act
      const result = subject.queryDelete(state);

      // Assert
      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
    });

    it('should return true and enable state when field is a base rate column', () => {
      // Arrange
      const state = new CommandState(true);
      const viewRow = new ViewRow();
      viewRow.dataItem = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(viewRow as any);
      // 'memberBaseRates[0].baseRate' → fieldChangeAllowed = true, isUserRateColumnFieldName = false → canDelete = true
      jest
        .spyOn(subject.viewState, 'getColumnAtIndex')
        .mockReturnValue(new ViewColumnInfo('memberBaseRates[0].baseRate', 'Base Rate', DataType.Number));

      // Act
      const result = subject.queryDelete(state);

      // Assert
      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
    });

    it('should return false and disable state when user rate column field name has NaN colIndex', () => {
      const state = new CommandState(true);
      const rateTableDto = new LabEqRateTableDto();
      rateTableDto.userRateColumns = [];
      const rateTable = new LabEqRateTable(rateTableDto, '', LabEqType.Labor);
      const viewRow = new ViewRow();
      viewRow.dataItem = new LabEqRateTableMemberRow(
        new LabEqRateTableMemberDto(),
        new LabEqTradeDto(),
        false,
        rateTable
      );
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(viewRow as any);
      jest
        .spyOn(subject.viewState, 'getColumnAtIndex')
        .mockReturnValue(new ViewColumnInfo('memberUserRates[', 'User Rate', DataType.Number));

      const result = subject.queryDelete(state);

      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
    });

    it('should return true and enable state when user rate column valueType is Amount', () => {
      const state = new CommandState(true);
      const rateTableDto = new LabEqRateTableDto();
      const userRateColumn = new UserRateColumn();
      userRateColumn.valueType = LabEqUserRateColumnType.Amount;
      rateTableDto.userRateColumns = [userRateColumn];
      const rateTable = new LabEqRateTable(rateTableDto, '', LabEqType.Labor);
      const viewRow = new ViewRow();
      viewRow.dataItem = new LabEqRateTableMemberRow(
        new LabEqRateTableMemberDto(),
        new LabEqTradeDto(),
        false,
        rateTable
      );
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(viewRow as any);
      jest
        .spyOn(subject.viewState, 'getColumnAtIndex')
        .mockReturnValue(new ViewColumnInfo('memberUserRates[0].amount', 'User Rate', DataType.Number));

      const result = subject.queryDelete(state);

      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
    });

    it('should return false and disable state when user rate column valueType is Percent', () => {
      const state = new CommandState(true);
      const rateTableDto = new LabEqRateTableDto();
      const userRateColumn = new UserRateColumn();
      userRateColumn.valueType = LabEqUserRateColumnType.Percent;
      rateTableDto.userRateColumns = [userRateColumn];
      const rateTable = new LabEqRateTable(rateTableDto, '', LabEqType.Labor);
      const viewRow = new ViewRow();
      viewRow.dataItem = new LabEqRateTableMemberRow(
        new LabEqRateTableMemberDto(),
        new LabEqTradeDto(),
        false,
        rateTable
      );
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(viewRow as any);
      jest
        .spyOn(subject.viewState, 'getColumnAtIndex')
        .mockReturnValue(new ViewColumnInfo('memberUserRates[0].amount', 'User Rate', DataType.Number));

      const result = subject.queryDelete(state);

      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
    });
  });

  describe('executeClipboardCut', () => {
    it('should return false and set state disabled when no single cell is selected', () => {
      const row = new ViewRow();
      const selection = { isSingleRowSelection: true, isRowSelection: true, isSingleCell: false } as any;
      row.dataItem = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      const viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      const state = new CommandState(true);
      const canCut = subject.queryClipboardCut(state, 2);

      expect(canCut).toBeFalsy();
      expect(state.isDisabled).toBe(true);
      expect(subject.executeClipboardCut()).toBeFalsy();

      selection.isSingleCell = true;
      selection.isRowSelection = false;
      subject.queryClipboardCut(state, 2);
      expect(subject.executeClipboardCut()).toBeFalsy();

      selection.isSingleCell = false;
      selection.isRowSelection = false;
      subject.queryClipboardCut(state, 2);
      expect(subject.executeClipboardCut()).toBeFalsy();

      viewStateSpy.mockRestore();
    });
  });

  describe('executeClipboardCopy', () => {
    it('should return false and disable copy when no cell or row is selected', () => {
      const selection = { isSingleCell: false, isRowSelection: false, isCellOrCellsSelection: false } as any;
      const viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCopy()).toBeFalsy();

      const state = new CommandState(true);
      selection.isSingleCell = false;
      selection.isRowSelection = true;
      subject.queryClipboardCopy(state, 2);
      expect(state.isDisabled).toBe(true);

      viewStateSpy.mockRestore();
    });

    it('should return false and handle exception gracefully when getSelection throws', () => {
      const viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(throwError('error') as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      expect(subject.executeClipboardCopy()).toBeFalsy();

      viewStateSpy.mockRestore();
    });
  });

  describe('doClipboardCopyCells', () => {
    it('should copy cells when rows exist', () => {
      const viewState = new ViewState();

      expect(
        subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [{ colIndex: 1, rowIndex: 1 }])
      ).toBeFalsy();
    });
  });

  describe('executeClipboardPaste', () => {
    it('should execute Clipboard Paste', () => {
      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.clipboardRawTextEntry = 'test';
      const selection = { isSingleCell: true, ranges: [{ row1: 1, column1: 1 }] } as any;
      const viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      const viewRow = new ViewRow();
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);

      const state = new CommandState();
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
      expect(subject.executeClipboardPaste()).toBeFalsy();

      selection.isSingleCell = false;
      selection.ranges = [{ row1: 1, column1: 1 }];
      expect(subject.queryClipboardPaste(state)).toBeFalsy();
      expect(subject.executeClipboardPaste()).toBeFalsy();

      const cell = new SpreadsheetClipboardCell(0, 0);
      const col = new ViewColumnInfo('', '', DataType.Number);
      const row = new ViewRow();

      expect(subject.canPasteCells(undefined, undefined, undefined, undefined, undefined)).toBeFalsy();
      expect(subject.canPasteCells(state, undefined, undefined, undefined, undefined)).toBeFalsy();
      expect(subject.canPasteCells(state, [cell], undefined, undefined, undefined)).toBeFalsy();
      expect(subject.canPasteCells(state, [cell], row, undefined, undefined)).toBeFalsy();
      expect(subject.canPasteCells(state, [cell], row, col, undefined)).toBeFalsy();
      expect(subject.canPasteCells(state, [cell], row, col, selection)).toBeFalsy();

      viewStateSpy.mockRestore();
    });
  });

  describe('checkAndPasteValueToCell', () => {
    it('should return false and not call applyUserChange when paste conditions are not met', () => {
      const row = new ViewRow();
      row.dataItem = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      const spy = jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(row);
      const viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ ranges: [{ row1: 1, column1: 1 }] } as any);
      jest.spyOn(subject.viewState, 'getSelectedCellIndexes').mockReturnValue([{ rowIndex: 0, colIndex: 0 }]);
      const applyUserChangeSpy = jest.spyOn(subject.viewState, 'applyUserChange');

      const rateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
      expect(subject.checkAndPasteValueToCell(rateTable, 'true')).toBeFalsy();

      subject.viewState.columns[1].dataType = DataType.Number;
      expect(subject.checkAndPasteValueToCell(rateTable, '1')).toBeFalsy();

      subject.viewState.columns[1].dataType = DataType.String;
      expect(subject.checkAndPasteValueToCell(rateTable, 'test')).toBeFalsy();

      subject.viewState.columns[1].dataType = DataType.Date;
      expect(subject.checkAndPasteValueToCell(rateTable, new Date().toDateString())).toBeFalsy();

      const cell = new SpreadsheetClipboardCell(1, 1);
      cell.dataType = DataType.Number;
      expect(subject.checkAndPasteValueToCell(rateTable, cell)).toBeFalsy();

      expect(applyUserChangeSpy).not.toHaveBeenCalled();

      spy.mockRestore();
      viewStateSpy.mockRestore();
    });
  });

  describe('allowPasteToCell', () => {
    it('should check and allow paste to cell', () => {
      // COVERAGE_ONLY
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
});
