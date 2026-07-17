import { TestBed } from '@angular/core/testing';
import { Item } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ItemRow } from '@hcworkspace/ecui/shared/cost-library/feature';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import {
  CommandState,
  ModalAdapter,
  SnackbarService,
  UserAppSettingManager,
  ViewColumnInfo,
  ViewGroupRow,
  ViewRow,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SpreadsheetClipboard } from '@hcworkspace/ecui/ui-common';
import { of, throwError } from 'rxjs';
import { Estimate } from '../../../data/estimate';
import { EstimateItem } from '../../../data/estimate-item';
import { TotalsPageRowItem } from '../../../data/totals-page-row-item';
import { TotalsPageItemsSpreadsheetRowCellCommandExecuter } from './totalspageitems-spreadsheetrowcell-commandexecuter';

describe('TotalsPageItemsSpreadsheetRowCellCommandExecuter', () => {
  let subject: TotalsPageItemsSpreadsheetRowCellCommandExecuter;
  let translation: TranslocoService;
  let viewState: ViewState;
  let adapter: ModalAdapter[];
  let undoRedoStack: UndoRedoStack;
  let snackbarService: SnackbarService;
  let spreadsheetClipboard: SpreadsheetClipboard;
  let userAppSettingManager: UserAppSettingManager;

  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

  function createUnitDto(code: string, name: string, unitTypeId?: string) {
    const dto = new UnitDto();
    dto.code = code;
    dto.name = name;
    dto.unitTypeId = unitTypeId;
    return dto;
  }

  const userAppSettingManagerStub = <any>{
    getSettingByKeys(key1, key2) {
      return of(false);
    },

    setSettingByKeys(value, key1, key2) {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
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
    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    adapter = [];
    undoRedoStack = new UndoRedoStack();
    snackbarService = TestBed.inject(SnackbarService);
    translation = TestBed.inject(TranslocoService);
    spreadsheetClipboard = new SpreadsheetClipboard();
    userAppSettingManager = TestBed.inject(UserAppSettingManager);
    subject = new TotalsPageItemsSpreadsheetRowCellCommandExecuter(
      viewState,
      spreadsheetClipboard,
      undoRedoStack,
      snackbarService,
      translation,
      adapter,
      userAppSettingManager
    );
  });

  describe('executeFilldown', () => {
    it('should return false and disable state when no valid selection exists', () => {
      expect(subject.executeFilldown()).toBeFalsy();

      const state = new CommandState(true);
      expect(subject.queryFilldown(state, 2)).toBeFalsy();
      expect(state.isDisabled).toBe(true);
    });
  });

  describe('executeExpandAllRows', () => {
    it('should hide state and execute successfully when not in takeoff or group view', () => {
      const state = new CommandState(true);
      expect(subject.queryExpandAllRows(state)).toBeFalsy();
      expect(state.isHidden).toBe(true);
      expect(subject.executeExpandAllRows()).toBeTruthy();
    });
  });

  describe('executeCollapseAllRows', () => {
    it('should hide state and execute successfully when not in takeoff or group view', () => {
      const state = new CommandState(true);
      expect(subject.queryCollapseAllRows(state)).toBeFalsy();
      expect(state.isHidden).toBe(true);
      expect(subject.executeCollapseAllRows()).toBeTruthy();
    });
  });

  describe('executeExpandRow', () => {
    it('should disable and hide state and execute successfully when active row is not a group row', () => {
      const state = new CommandState(true);
      expect(subject.queryExpandRow(state)).toBeFalsy();
      expect(state.isDisabled).toBe(true);
      expect(state.isHidden).toBe(true);
      expect(subject.executeExpandRow()).toBeTruthy();
    });
  });

  describe('executeCollapseRow', () => {
    it('should disable and hide state and execute successfully when active row is not a group row', () => {
      const state = new CommandState(true);
      expect(subject.queryCollapseRow(state)).toBeFalsy();
      expect(state.isDisabled).toBe(true);
      expect(state.isHidden).toBe(true);
      expect(subject.executeCollapseRow()).toBeTruthy();
    });
  });

  describe('general', () => {
    it('should disable and hide state and return false when repricing estimate and cost library items', () => {
      const repriceEstimateState = new CommandState(true);
      expect(subject.queryRepriceEstimateItem(repriceEstimateState, 2)).toBeFalsy();
      expect(repriceEstimateState.isDisabled).toBe(true);
      expect(repriceEstimateState.isHidden).toBe(true);
      expect(subject.executeRepriceEstimateItem(2)).toBeFalsy();

      const repriceCostLibraryState = new CommandState(true);
      expect(subject.queryRepriceCostLibraryItem(repriceCostLibraryState, 2)).toBeFalsy();
      expect(repriceCostLibraryState.isDisabled).toBe(true);
      expect(repriceCostLibraryState.isHidden).toBe(true);
      expect(subject.executeRepriceCostLibraryItem(2)).toBeFalsy();
    });

    it('should enable print and export view in query but return false on execution', () => {
      const printState = new CommandState(true);
      expect(subject.queryPrintView(printState)).toBeTruthy();
      expect(subject.executePrintView()).toBeFalsy();

      const exportState = new CommandState(true);
      expect(subject.queryExportView(exportState)).toBeTruthy();
      expect(subject.executeExportView()).toBeFalsy();
    });
  });

  describe('queryClipboardPaste (raw text, missing column)', () => {
    it('should not throw and should leave paste disabled when the clicked cell has no column', () => {
      // Arrange: raw text on the clipboard, single cell selected on a TotalsPageRowItem row,
      // but the column to the right of the last column resolves to undefined.
      const estimate = new Estimate('eid');
      const row = new ViewRow(new TotalsPageRowItem(estimate, 'id'));

      jest.spyOn(spreadsheetClipboard, 'isEmpty', 'get').mockReturnValue(false);
      jest.spyOn(spreadsheetClipboard, 'containsRowData', 'get').mockReturnValue(false);
      jest.spyOn(spreadsheetClipboard, 'containsCellData', 'get').mockReturnValue(false);
      jest.spyOn(spreadsheetClipboard, 'containsRawText', 'get').mockReturnValue(true);

      jest
        .spyOn(viewState, 'getSelection')
        .mockReturnValue({ isSingleCell: true, ranges: [{ row1: 0, column1: 99 }] } as any);
      jest.spyOn(viewState, 'getColumnAtIndex').mockReturnValue(undefined);
      jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(row);

      const state = new CommandState(true);

      // Act / Assert
      let result: boolean;
      expect(() => {
        result = subject.queryClipboardPaste(state);
      }).not.toThrow();
      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
    });
  });

  describe('executeDelete', () => {
    it('should return true when executed and disable state when no deletable rows are selected', () => {
      const state = new CommandState(true);

      jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: false, isRowSelection: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([]);

      subject.queryDelete(state, 1);
      expect(state.isDisabled).toBe(true);

      expect(subject.executeDelete(2)).toBeTruthy();
    });
  });

  describe('executeClipboardCut', () => {
    it('should return false when clipboard cut rows copy fails or selection is not row-based', () => {
      const row = new ViewRow();
      row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row]);
      const viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: true, isRowSelection: true } as any);

      const state = new CommandState(true);
      subject.queryClipboardCut(state, 2);
      expect(state.isDisabled).toBe(false);

      jest.spyOn(subject, 'doClipboardCopyRows').mockReturnValue(false);
      expect(subject.executeClipboardCut()).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: true, isRowSelection: false } as any);
      expect(subject.executeClipboardCut()).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: false, isRowSelection: false } as any);
      expect(subject.executeClipboardCut()).toBeFalsy();
    });
  });

  describe('executeClipboardCopy', () => {
    it('should return false and disable state when no copyable selection exists', () => {
      const viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleCell: false, isRowSelection: false } as any);
      expect(subject.executeClipboardCopy()).toBeFalsy();

      const state = new CommandState(true);
      viewStateSpy.mockReturnValue({ isSingleCell: false, isRowSelection: true } as any);
      jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([]);
      subject.queryClipboardCopy(state, 2);
      expect(state.isDisabled).toBe(true);

      viewStateSpy.mockReturnValue(throwError('error') as any);
      expect(subject.executeClipboardCopy()).toBeFalsy();
    });
  });

  // xit('Clipboard Copy Rows and Clipboard Copy cells', () => {
  //     let viewState = new ViewState();

  //     expect(subject.doClipboardCopyRows(new SpreadsheetClipboard(), [], true)).toBeFalsy();
  //     expect(subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [])).toBeFalsy();

  //     let row = new ViewRow();
  //     row.dataItem = new EstimateItemParentHeader(new Estimate('1', 'est'), '2');
  //     expect(subject.doClipboardCopyRows(new SpreadsheetClipboard(), [row], true)).toBeTruthy();

  //     let cInfo = new ViewColumnInfo('wbsItemsByCode.UniFormat.code', '', DataType.String);
  //     viewState.columns[1] = cInfo;
  //     row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');

  //     const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
  //     const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
  //     wbsHierarchy.wbsTypes = [wbsType];
  //     wbsType.wbsHierarchy = wbsHierarchy;
  //     row.dataItem.estimate.wbsTypes = [wbsType];
  //     row.dataItem.estimate.wbsHierarchies.add(wbsHierarchy);
  //     row.dataItem.estimate.wbsItemsByCode = { "UniFormat": new WbsItem('1', '1', 'UniFormat', 'UniFormat') };

  //     jest.spyOn(viewState, "getRowAtIndex").mockReturnValue(row);
  //     expect(subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [{ colIndex: 1, rowIndex: 1 }])).toBeTruthy();

  // });

  // xit('should execute Clipboard Paste', () => {
  //     subject.clipboard = new SpreadsheetClipboard();
  //     subject.clipboard.clipboardRawTextEntry = "test";
  //     let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true, ranges: [{ row1: 1, column1: 1 }] } as any);
  //     let viewRow = new ViewRow();
  //     viewRow.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
  //     let spy = jest.spyOn(viewState, "getRowAtIndex").mockReturnValue(viewRow);

  //     expect(subject.queryClipboardPaste(new CommandState)).toBeFalsy();
  //     expect(subject.executeClipboardPaste()).toBeTruthy();

  //     viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
  //     expect(subject.executeClipboardPaste()).toBeFalsy();

  //     subject.clipboard = new SpreadsheetClipboard();
  //     let row = new SpreadsheetClipboardRow();
  //     row.entity = new EstimateItemParentFooter('1', '1');
  //     subject.clipboard.rowEntries = [row];

  //     let estimate = new Estimate("1", "1");
  //     const ei = new EstimateItem('eid', '1');
  //     ei.code = 'code';
  //     ei.takeoffUnit = 'sqft';
  //     estimate.estimateItems.add(ei);

  //     let estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, undefined, new UndoRedoStack());
  //     estimateViewRecManager.viewRecParent = estimate;
  //     estimateViewRecManager.estimate = estimate;
  //     subject.viewState.viewRecManager = estimateViewRecManager;

  //     expect(subject.executeClipboardPaste()).toBeTruthy();
  //     expect(ei.parentItemId).toBeUndefined();
  //     expect(subject.clipboard.rowEntries.length).toBe(1);

  //     row.entity = new EstimateItem('1', '1');
  //     subject.clipboard.rowEntries = [row];
  //     expect(subject.executeClipboardPaste()).toBeTruthy();

  //     row.entity = new ItemRow(new Item(), null, []);
  //     subject.clipboard.rowEntries = [row];
  //     expect(subject.executeClipboardPaste()).toBeFalsy();

  //     subject.clipboard = new SpreadsheetClipboard();
  //     let cell = new SpreadsheetClipboardCell(1, 1);
  //     cell.fieldName = "wbsItemsByCode.UniFormat.code";
  //     subject.clipboard.cellEntries = [cell];
  //     viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
  //     expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();

  //     expect(subject.executeClipboardPaste()).toBeFalsy();

  //     subject.clipboard = new SpreadsheetClipboard();
  //     subject.clipboard.cellEntries = [cell, cell];
  //     viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
  //     expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();

  //     expect(subject.executeClipboardPaste()).toBeFalsy();

  //     viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [] } as any);
  //     subject.clipboard.clipboardRawTextEntry = "test";
  //     expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();

  //     subject.clipboard = new SpreadsheetClipboard();
  //     expect(subject.executeClipboardPaste()).toBeFalsy();

  // });

  // xit('should check And Paste Value To Cell', () => {

  //     let row = new ViewRow();
  //     row.dataItem = new EstimateItemParentHeader(new Estimate('1', 'est'), '2');
  //     let spy = jest.spyOn(viewState, "getRowAtIndex").mockReturnValue(row);
  //     let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ ranges: [{ row1: 1, column1: 1 }] } as any);

  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), "true")).toBeFalsy();

  //     subject.viewState.columns[1].dataType = DataType.Number;
  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), "1")).toBeFalsy();

  //     subject.viewState.columns[1].dataType = DataType.String;
  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), "test")).toBeFalsy();

  //     subject.viewState.columns[1].dataType = DataType.Date;
  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), new Date().toDateString())).toBeFalsy();

  //     let cell = new SpreadsheetClipboardCell(1, 1);
  //     cell.dataType = DataType.Number;

  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();

  //     cell.dataType = DataType.Boolean;
  //     viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
  //     viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);
  //     subject.viewState.columns[1].fieldName = "wbsItemsByCode.UniFormat.code";
  //     row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');

  //     const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
  //     const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
  //     wbsHierarchy.wbsTypes = [wbsType];
  //     wbsType.wbsHierarchy = wbsHierarchy;
  //     row.dataItem.estimate.wbsTypes = [wbsType];
  //     row.dataItem.estimate.wbsHierarchies.add(wbsHierarchy);
  //     row.dataItem.estimate.wbsItemsByCode = { "UniFormat": new WbsItem('1', '1', 'UniFormat', 'UniFormat') };

  //     spy.mockReturnValue(row);
  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();

  //     row.dataItem.columnIndex = 100;
  //     spy.mockReturnValue(row);
  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();

  //     spy.mockReturnValue(new ViewRow());
  //     expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();

  // });

  // xit("should check for Pasting RawText Clipboard Value", () => {
  //     subject.clipboard = new SpreadsheetClipboard();
  //     subject.clipboard.clipboardRawTextEntry = "test";
  //     let cInfo = new ViewColumnInfo('', '', DataType.String);
  //     cInfo.fieldName = 'wbsItemsByCode.UniFormat_3#UniFormat.code';
  //     let row = new ViewRow();
  //     row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
  //     let estimate = new Estimate('1', '1');

  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

  //     cInfo.fieldName = 'costItemsByCode.labor.conversionUnit';
  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

  //     cInfo.fieldName = 'takeoffUnit';
  //     estimate.units = UnitRepository.loadFromUnitsAndTypes(
  //         [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')], [unitTypeDto], 'Number'
  //     );

  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

  //     subject.clipboard.clipboardRawTextEntry = "1";
  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

  //     cInfo.fieldName = 'formulaName';
  //     const formula = new Formula()
  //     formula.id = '1';
  //     formula.name = 'Formula1';

  //     estimate.formulaRepository = new RepositoryById<Formula>();
  //     estimate.formulaRepository.load([formula]);
  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

  //     cInfo.fieldName = 'code';
  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeTruthy();

  //     cInfo.dataType = DataType.Number;
  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeTruthy();

  //     cInfo.dataType = DataType.Boolean;
  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

  //     cInfo.dataType = DataType.Date;
  //     expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
  // });

  // xit('should check and allow paste to cell', () => {

  //     let copied = new SpreadsheetClipboardCell(1, 1);
  //     copied.fieldName = "wbsItemsByCode.UniFormat.code";
  //     copied.dataType = DataType.String;
  //     let entity = new EstimateItem('1', '1');
  //     const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
  //     const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
  //     wbsHierarchy.wbsTypes = [wbsType];
  //     wbsType.wbsHierarchy = wbsHierarchy;
  //     entity.estimate = new Estimate('1', 'est')
  //     entity.estimate.wbsTypes.add(wbsType);
  //     wbsHierarchy.wbsTypes = [wbsType];
  //     entity.estimate.wbsHierarchies.add(wbsHierarchy);
  //     //row.dataItem.estimate.wbsItemsByCode = { "UniFormat": new WbsItem('1', '1', 'UniFormat', 'UniFormat') };

  //     let estimate = new Estimate('1', 'est');
  //     expect(subject.allowPasteToCell('wbs', entity, 'wbsItemsByCode.UniFormat.code', DataType.String, estimate, copied)).toBeFalsy();
  //     expect(subject.allowPasteToCell('wbs', entity, 'wbsItemsByCode.UniFormat1.code', DataType.String, estimate, copied)).toBeFalsy();

  //     estimate.units = UnitRepository.loadFromUnitsAndTypes(
  //         [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')], [unitTypeDto], 'Number'
  //     );
  //     copied.fieldName = "takeoffUnit";
  //     expect(subject.allowPasteToCell('unit', entity, 'takeoffUnit', DataType.String, estimate, copied)).toBeFalsy();
  //     expect(subject.allowPasteToCell('1', entity, 'takeoffUnit', DataType.String, estimate, copied)).toBeFalsy();

  //     const formula = new Formula()
  //     formula.id = '1';
  //     formula.name = 'Formula1';
  //     copied.fieldName = "formulaName";

  //     estimate.formulaRepository = new RepositoryById<Formula>();
  //     estimate.formulaRepository.load([formula]);
  //     expect(subject.allowPasteToCell('formula', entity, 'formulaName', DataType.String, estimate, copied)).toBeFalsy();
  //     expect(subject.allowPasteToCell('1', entity, 'formulaName', DataType.String, estimate, copied)).toBeFalsy();

  //     copied.dataType = DataType.Boolean;
  //     expect(subject.allowPasteToCell('formula', entity, 'name', DataType.String, estimate, copied)).toBeFalsy();

  //     copied.dataType = DataType.String;
  //     copied.fieldName = "code";
  //     expect(subject.allowPasteToCell('code', entity, 'code', DataType.String, estimate, copied)).toBeTruthy();

  //     copied.fieldName = EstimateItem.composeCostItemFieldName({code: "labor", costCategory: CostCategory.Labor}, "conversionUnit");
  //     expect(subject.allowPasteToCell('code', entity, 'code', DataType.String, estimate, copied)).toBeTruthy();

  //     copied.fieldName = "code";
  //     let costItem = new CostItem('1', '1');
  //     costItem.costType = new CostType('1', '1', 'labor', 'labor');
  //     entity.costItemsByCode = { "labor": costItem };
  //     expect(subject.allowPasteToCell('code', entity, 'costItemsByCode.labor.conversionUnit', DataType.String, estimate, copied)).toBeFalsy();

  //     copied.fieldName = "costItemsByCode.labor.conversionUnit";
  //     expect(subject.allowPasteToCell('code', entity, 'costItemsByCode.labor.conversionUnit', DataType.String, estimate, copied)).toBeFalsy();

  //     expect(subject.allowPasteToCell('code', costItem, 'costItemsByCode.labor.conversionUnit', DataType.String, estimate, copied)).toBeTruthy();

  // });

  // xit('should query Clipboard Paste Insert', () => {

  //     expect(subject.queryClipboardPasteInsert(new CommandState())).toBeFalsy();

  //     let viewInfo = new ViewInfo();
  //     viewInfo.key = ViewInfoKeys.Takeoff;
  //     subject.viewState.setViewInfo(viewInfo);

  //     let row = new SpreadsheetClipboardRow();
  //     row.entity = new EstimateItem('1', '1');
  //     subject.clipboard.rowEntries = [row];

  //     let row1 = new ViewRow();
  //     row1.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
  //     const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row1]);

  //     expect(subject.queryClipboardPasteInsert(new CommandState())).toBeTruthy();
  // });

  // xit('should Query Clipboard Paste Insert 2', () => {
  //     let clipRow = new SpreadsheetClipboardRow();
  //     clipRow.entity = new EstimateItem('1', '1');
  //     let clipRows = [];
  //     clipRows.push(clipRow);

  //     clipRow = new SpreadsheetClipboardRow();
  //     clipRow.entity = new EstimateItem('2', '2');
  //     clipRows.push(clipRow);

  //     let rows = [];

  //     let parentEst = new EstimateItemParentHeader('1', '1');
  //     parentEst.childItems.push(new EstimateItem('11', '11'));
  //     parentEst.estimateItemParentFooter = new EstimateItemParentFooter('1', '1');
  //     rows.push(new ViewRow(parentEst));
  //     rows.push(new ViewRow(new EstimateItemParentFooter('1', '1')));
  //     rows.push(new ViewRow(new EstimateItem('1', '1')));
  //     rows.push(new ViewRow(new ItemRow(new Item(), null, null)));

  //     expect(subject.doQueryClipboardPasteInsert(clipRows, rows)).toBeTruthy();

  //     clipRow = new SpreadsheetClipboardRow();
  //     clipRow.entity = new EstimateItemParentFooter('3', '3');
  //     clipRows = [];
  //     clipRows.push(clipRow);

  //     clipRow = new SpreadsheetClipboardRow();
  //     clipRow.entity = new EstimateItem('2', '2');
  //     clipRows.push(clipRow);

  //     expect(subject.doQueryClipboardPasteInsert(clipRows, rows)).toBeTruthy();
  // });

  // xit('should execute Clipboard Paste Insert',()=>{
  //     subject.clipboard = new SpreadsheetClipboard();
  //     let estimate = new Estimate("1", "1");
  //     const ei = new EstimateItem('eid', '1');
  //     ei.code = 'code';
  //     ei.takeoffUnit = 'sqft';
  //     estimate.estimateItems.add(ei);

  //     let estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, undefined, new UndoRedoStack());
  //     estimateViewRecManager.viewRecParent = estimate;
  //     estimateViewRecManager.estimate = estimate;
  //     subject.viewState.viewRecManager = estimateViewRecManager;

  //     subject.clipboard.viewRecParent = estimate;
  //     expect(subject.executeClipboardPasteInsert()).toBeFalsy();

  //     let row = new SpreadsheetClipboardRow();
  //     row.entity = new TotalsPageItem('1', '1');
  //     subject.clipboard.rowEntries = [row];

  //     let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true, ranges: [{ row1: 1, column1: 1 }] } as any);
  //     jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(undefined);
  //     expect(subject.executeClipboardPasteInsert()).toBeTruthy();
  //     expect(subject.clipboard.rowEntries.length).toBe(1);

  // })
});
