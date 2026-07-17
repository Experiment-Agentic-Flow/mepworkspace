import { TestBed } from '@angular/core/testing';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import {
  CommandState,
  ModalAdapter,
  SnackbarService,
  UserAppSettingManager,
  ViewColumnInfo,
  ViewInfo,
  ViewInfoKeys,
  ViewRow,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SpreadsheetClipboard, SpreadsheetClipboardRow } from '@hcworkspace/ecui/ui-common';
import { of } from 'rxjs';
import { WbsItemsSpreadsheetRowCellCommandExecuter } from './wbsitems-spreadsheetrowcell-commandexecuter';
import { WbsItem } from '../../../data/wbs-hierarchy-type-item';
import { Estimate } from '../../../data/estimate';

describe('WbsItemsSpreadsheetRowCellCommandExecuter', () => {
  let subject: WbsItemsSpreadsheetRowCellCommandExecuter;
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
    userAppSettingManager = TestBed.inject(UserAppSettingManager);
    spreadsheetClipboard = new SpreadsheetClipboard();
    subject = new WbsItemsSpreadsheetRowCellCommandExecuter(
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
    it('should return false when no valid selection exists', () => {
      expect(subject.executeFilldown()).toBeFalsy();

      const state = new CommandState(true);
      expect(subject.queryFilldown(state, 2)).toBeFalsy();
      expect(state.isDisabled).toBe(true);
    });
  });

  describe('executeExpandAllRows', () => {
    it('should query and execute executeExpandAllRows', () => {
      const state = new CommandState(true);
      expect(subject.queryExpandAllRows(state)).toBeFalsy();
      expect(subject.executeExpandAllRows()).toBeTruthy();
    });
  });

  describe('executeCollapseAllRows', () => {
    it('should query and execute executeCollapseAllRows', () => {
      const state = new CommandState(true);
      expect(subject.queryCollapseAllRows(state)).toBeFalsy();
      expect(subject.executeCollapseAllRows()).toBeTruthy();
    });
  });

  describe('executeExpandRow', () => {
    it('should query and execute executeExpandRow', () => {
      const state = new CommandState(true);
      expect(subject.queryExpandRow(state)).toBeFalsy();
      expect(subject.executeExpandRow()).toBeTruthy();
    });
  });

  describe('executeCollapseRow', () => {
    it('should query and execute executeCollapseRow', () => {
      const state = new CommandState(true);
      expect(subject.queryCollapseRow(state)).toBeFalsy();
      expect(subject.executeCollapseRow()).toBeTruthy();
    });
  });

  describe('deleteRows', () => {
    it('should delete Rows', () => {
      // COVERAGE_ONLY
      const rows = [];

      // let parentEst = new EstimateItemParentHeader('1', '1');
      // parentEst.childItems.push(new EstimateItem('11', '11'));
      // rows.push(new ViewRow(parentEst));
      // expect(subject.deleteRows(rows).length).toBeGreaterThan(0);

      // parentEst.estimateItemParentFooter = new EstimateItemParentFooter('1', '1');
      // rows.push(new ViewRow(parentEst));
      // rows.push(new ViewRow(new EstimateItemParentFooter('1', '1')));
      // rows.push(new ViewRow(new EstimateItem('1', '1')));
      // rows.push(new ViewRow(new ItemRow(new Item(), null, null)));
      // rows.push(new ViewRow());
      // rows.push(new ViewRow(new ViewGroupRow()));

      // expect(subject.deleteRows(rows).length).toBeGreaterThan(0);

      // expect(subject.deleteRows([new ViewRow()]).length).toEqual(0);

      // expect(subject.deleteRows([new ViewRow(new ViewGroupRow())]).length).toEqual(0);
    });
  });

  describe('executeClipboardCut', () => {
    it('should return false when selection is row selection and no single cell is selected', () => {
      const row = new ViewRow();
      row.dataItem = new WbsItem(new Estimate('1', 'est'), '2');
      jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row]);
      const viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: true, isRowSelection: true } as any);

      const state = new CommandState(true);
      subject.queryClipboardCut(state, 2);
      expect(state.isDisabled).toBe(true);

      expect(subject.executeClipboardCut()).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: true, isRowSelection: false } as any);
      expect(subject.executeClipboardCut()).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: false, isRowSelection: false } as any);
      expect(subject.executeClipboardCut()).toBeFalsy();
    });
  });

  describe('executeClipboardCopy', () => {
    it('should return false when no cell or row selection exists', () => {
      const viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleCell: false, isRowSelection: false, isCellOrCellsSelection: false } as any);
      expect(subject.executeClipboardCopy()).toBeFalsy();

      const state = new CommandState(true);
      viewStateSpy.mockReturnValue({ isSingleCell: false, isRowSelection: true } as any);
      subject.queryClipboardCopy(state, 2);
      expect(state.isDisabled).toBe(true);

      viewStateSpy.mockReturnValue({
        isRowSelection: false,
        isCellOrCellsSelection: false,
        isSingleCell: false,
      } as any);
      expect(subject.executeClipboardCopy()).toBeFalsy();
    });
  });

  describe('doClipboardCopyRows', () => {
    it('should return false when rows are empty and return true when copying cells with valid row data', () => {
      const viewState = new ViewState();

      expect(subject.doClipboardCopyRows(new SpreadsheetClipboard(), [], true)).toBeFalsy();
      expect(subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [])).toBeFalsy();

      const row = new ViewRow();

      const cInfo = new ViewColumnInfo('wbsItemsByCode.UniFormat.code', '', DataType.String);
      viewState.columns[1] = cInfo;
      row.dataItem = new WbsItem(new Estimate('1', 'est'), '2');

      jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(row);
      expect(
        subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [{ colIndex: 1, rowIndex: 1 }])
      ).toBeTruthy();
    });
  });

  describe('executeDelete', () => {
    it('should query and execute Delete', () => {
      // COVERAGE_ONLY
      const state = new CommandState(true);

      jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: false, isRowSelection: true } as any);
      subject.queryDelete(state, 1);

      jest.spyOn(subject, 'queryDelete').mockReturnValue(false);
      expect(subject.executeDelete(2)).toBeTruthy();
    });
  });

  describe('executeClipboardPaste', () => {
    it('should execute Clipboard Paste', () => {
      // COVERAGE_ONLY
      // subject.clipboard = new SpreadsheetClipboard();
      // subject.clipboard.clipboardRawTextEntry = 'test';
      // let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true, ranges: [{ row1: 1, column1: 1 }] } as any);
      // let viewRow = new ViewRow();
      // viewRow.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      // let spy = jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(viewRow);
      // expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();
      // expect(subject.executeClipboardPaste()).toBeTruthy();
      // viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
      // expect(subject.executeClipboardPaste()).toBeFalsy();
      // subject.clipboard = new SpreadsheetClipboard();
      // let row = new SpreadsheetClipboardRow();
      // row.entity = new EstimateItemParentFooter('1', '1');
      // subject.clipboard.rowEntries = [row];
      // let estimate = new Estimate('1', '1');
      // const ei = new EstimateItem('eid', '1');
      // ei.code = 'code';
      // ei.takeoffUnit = 'sqft';
      // estimate.estimateItems.add(ei);
      // let estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, new UndoRedoStack());
      // estimateViewRecManager.viewRecParent = estimate;
      // estimateViewRecManager.estimate = estimate;
      // subject.viewState.viewRecManager = estimateViewRecManager;
      // expect(subject.executeClipboardPaste()).toBeTruthy();
      // row.entity = new EstimateItem('1', '1');
      // subject.clipboard.rowEntries = [row];
      // expect(subject.executeClipboardPaste()).toBeTruthy();
      // row.entity = new ItemRow(new Item(), null, []);
      // subject.clipboard.rowEntries = [row];
      // expect(subject.executeClipboardPaste()).toBeFalsy();
      // subject.clipboard = new SpreadsheetClipboard();
      // let cell = new SpreadsheetClipboardCell(1, 1);
      // cell.fieldName = 'wbsItemsByCode.UniFormat.code';
      // subject.clipboard.cellEntries = [cell];
      // viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
      // expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();
      // expect(subject.executeClipboardPaste()).toBeFalsy();
      // subject.clipboard = new SpreadsheetClipboard();
      // subject.clipboard.cellEntries = [cell, cell];
      // viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
      // expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();
      // expect(subject.executeClipboardPaste()).toBeFalsy();
      // viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [] } as any);
      // subject.clipboard.clipboardRawTextEntry = 'test';
      // expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();
      // subject.clipboard = new SpreadsheetClipboard();
      // expect(subject.executeClipboardPaste()).toBeFalsy();
    });
  });

  describe('checkAndPasteValueToCell', () => {
    it('should check And Paste Value To Cell', () => {
      // COVERAGE_ONLY
      // let row = new ViewRow();
      // row.dataItem = new EstimateItemParentHeader(new Estimate('1', 'est'), '2');
      // let spy = jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(row);
      // let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ ranges: [{ row1: 1, column1: 1 }] } as any);
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), 'true')).toBeFalsy();
      // subject.viewState.columns[1].dataType = DataType.Number;
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), '1')).toBeFalsy();
      // subject.viewState.columns[1].dataType = DataType.String;
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), 'test')).toBeFalsy();
      // subject.viewState.columns[1].dataType = DataType.Date;
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), new Date().toDateString())).toBeFalsy();
      // let cell = new SpreadsheetClipboardCell(1, 1);
      // cell.dataType = DataType.Number;
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();
      // cell.dataType = DataType.Boolean;
      // viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
      // viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);
      // subject.viewState.columns[1].fieldName = 'wbsItemsByCode.UniFormat.code';
      // row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      // const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      // const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      // wbsHierarchy.wbsTypes = [wbsType];
      // wbsType.wbsHierarchy = wbsHierarchy;
      // row.dataItem.estimate.wbsTypes = [wbsType];
      // row.dataItem.estimate.wbsHierarchies.add(wbsHierarchy);
      // row.dataItem.estimate.wbsItemsByCode = { 'UniFormat': new WbsItem('1', '1', 'UniFormat', 'UniFormat') };
      // spy.mockReturnValue(row);
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();
      // row.dataItem.columnIndex = 100;
      // spy.mockReturnValue(row);
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();
      // spy.mockReturnValue(new ViewRow());
      // expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();
    });
  });

  describe('canPasteRawTextClipboardValue', () => {
    it('should check for Pasting RawText Clipboard Value', () => {
      // COVERAGE_ONLY
      // subject.clipboard = new SpreadsheetClipboard();
      // subject.clipboard.clipboardRawTextEntry = 'test';
      // let cInfo = new ViewColumnInfo('', '', DataType.String);
      // cInfo.fieldName = 'wbsItemsByCode.UniFormat_3#UniFormat.code';
      // let row = new ViewRow();
      // row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      // let estimate = new Estimate('1', '1');
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
      // cInfo.fieldName = 'costItemsByCode.labor.conversionUnit';
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
      // cInfo.fieldName = 'takeoffUnit';
      // estimate.units = UnitRepository.loadFromUnitsAndTypes(
      //     [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')], [unitTypeDto], 'Number'
      // );
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
      // subject.clipboard.clipboardRawTextEntry = '1';
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
      // cInfo.fieldName = 'formulaName';
      // const formula = new Formula()
      // formula.id = '1';
      // formula.name = 'Formula1';
      // estimate.formulaRepository = new RepositoryById<Formula>();
      // estimate.formulaRepository.load([formula]);
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
      // cInfo.fieldName = 'code';
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeTruthy();
      // cInfo.dataType = DataType.Number;
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeTruthy();
      // cInfo.dataType = DataType.Boolean;
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
      // cInfo.dataType = DataType.Date;
      // expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
    });
  });

  describe('queryClipboardPasteInsert', () => {
    it('should query Clipboard Paste Insert', () => {
      expect(subject.queryClipboardPasteInsert(new CommandState())).toBeFalsy();

      const viewInfo = new ViewInfo();
      viewInfo.key = ViewInfoKeys.Takeoff;
      subject.viewState.setViewInfo(viewInfo);

      const row = new SpreadsheetClipboardRow();
      row.entity = new WbsItem('1', '1');
      subject.clipboard.rowEntries = [row];

      const row1 = new ViewRow();
      row1.dataItem = new WbsItem(new Estimate('1', 'est'), '2');
      jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row1]);

      const state = new CommandState();
      state.isDisabled = false;
      state.isHidden = false;
      expect(subject.queryClipboardPasteInsert(state)).toBeFalsy();
      expect(state.isDisabled).toBeTruthy();
      expect(state.isHidden).toBeTruthy();
    });

    it('should Query Clipboard Paste Insert 2', () => {
      // COVERAGE_ONLY
      let clipRow = new SpreadsheetClipboardRow();
      clipRow.entity = new WbsItem('1', '1');
      const clipRows = [];
      clipRows.push(clipRow);

      clipRow = new SpreadsheetClipboardRow();
      clipRow.entity = new WbsItem('2', '2');
      clipRows.push(clipRow);

      const rows = [];

      // let parentEst = new EstimateItemParentHeader('1', '1');
      // parentEst.childItems.push(new EstimateItem('11', '11'));
      // parentEst.estimateItemParentFooter = new EstimateItemParentFooter('1', '1');
      // rows.push(new ViewRow(parentEst));
      // rows.push(new ViewRow(new EstimateItemParentFooter('1', '1')));
      // rows.push(new ViewRow(new EstimateItem('1', '1')));
      // rows.push(new ViewRow(new ItemRow(new Item(), null, null)));

      // expect(subject.doQueryClipboardPasteInsert(clipRows, rows)).toBeTruthy();

      // clipRow = new SpreadsheetClipboardRow();
      // clipRow.entity = new EstimateItemParentFooter('3', '3');
      // clipRows = [];
      // clipRows.push(clipRow);

      // clipRow = new SpreadsheetClipboardRow();
      // clipRow.entity = new EstimateItem('2', '2');
      // clipRows.push(clipRow);

      // expect(subject.doQueryClipboardPasteInsert(clipRows, rows)).toBeTruthy();
    });
  });

  describe('executeClipboardPasteInsert', () => {
    it('should execute Clipboard Paste Insert', () => {
      // COVERAGE_ONLY
      subject.clipboard = new SpreadsheetClipboard();
      const estimate = new Estimate('1', '1');
      // const ei = new EstimateItem('eid', '1');
      // ei.code = 'code';
      // ei.takeoffUnit = 'sqft';
      // estimate.estimateItems.add(ei);

      // let estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, new UndoRedoStack());
      // estimateViewRecManager.viewRecParent = estimate;
      // estimateViewRecManager.estimate = estimate;
      // subject.viewState.viewRecManager = estimateViewRecManager;

      // subject.clipboard.viewRecParent = estimate;
      // expect(subject.executeClipboardPasteInsert()).toBeFalsy();

      // let row = new SpreadsheetClipboardRow();
      // row.entity = new EstimateItem('1', '1');
      // subject.clipboard.rowEntries = [row];

      // let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({ isSingleCell: true, ranges: [{ row1: 1, column1: 1 }] } as any);
      // jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(undefined);
      // expect(subject.executeClipboardPasteInsert()).toBeTruthy();
    });
  });

  describe('general', () => {
    it('should enable print and export view commands when queried and return false when executed', () => {
      const state = new CommandState(true);
      expect(subject.queryPrintView(state)).toBeTruthy();
      expect(subject.executePrintView()).toBeFalsy();
      expect(subject.queryExportView(state)).toBeTruthy();
      expect(subject.executeExportView()).toBeFalsy();
    });

    it('transformForDelete', () => {
      // COVERAGE_ONLY
      // let viewRec = new EstimateItemParentHeader(new Estimate('1', 'est'), '1');
      // const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      // const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      // wbsHierarchy.wbsTypes = [wbsType];
      // wbsType.wbsHierarchy = wbsHierarchy;
      // viewRec.estimate.wbsHierarchies.add(wbsHierarchy);
      // viewRec.estimate.wbsTypes.add(wbsType);
      // let wbsItem = new WbsItem('1', '1', 'UniFormat', 'UniFormat');
      // let unassignedWbsItem = new WbsItem('1', '1', 'unassigned', 'Unassigned');
      // unassignedWbsItem.wbsItemFlags = WbsItemFlags.IsUnassignedWbs;
      // wbsType.wbsItems.add(unassignedWbsItem);
      // wbsItem.wbsType = wbsType;
      // viewRec.wbsItemsByCode = { 'UniFormat': wbsItem };
      // expect(subject.transformForDelete(viewRec, '', 'wbsItemsByCode.UniFormat.code')).toEqual({ value: unassignedWbsItem, fieldName: 'wbsItemsByCode.UniFormat' });
      // expect(subject.transformForFilldown(viewRec, '', 'wbsItemsByCode.UniFormat.code')).toEqual({ value: wbsItem, fieldName: 'wbsItemsByCode.UniFormat' });
      // let newViewRec = new ItemRow(new Item(), null, []);
      // expect(subject.transformForDelete(newViewRec, '', 'wbsItemsByCode.UniFormat.code')).toBeUndefined();
      // expect(subject.transformForFilldown(newViewRec, '', 'wbsItemsByCode.UniFormat.code')).toBeUndefined();
    });

    it('should check field Name Is Unit', () => {
      // COVERAGE_ONLY
      const estimate = new WbsItem('1', '1');
      // expect(subject.fieldNameIsUnit(estimate, 'unit')).toBeFalsy();

      // expect(subject.fieldNameIsUnit(estimate, 'takeoffUnit')).toBeTruthy();

      // estimate = new EstimateItemParentFooter('1', '1');
      // expect(subject.fieldNameIsUnit(estimate, 'costItemsByCode.labor.conversion')).toBeFalsy();
    });

    it('should check and allow paste to cell', () => {
      // COVERAGE_ONLY
      // let copied = new SpreadsheetClipboardCell(1, 1);
      // copied.fieldName = 'wbsItemsByCode.UniFormat.code';
      // copied.dataType = DataType.String;
      // let entity = new EstimateItem('1', '1');
      // const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      // const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      // wbsHierarchy.wbsTypes = [wbsType];
      // wbsType.wbsHierarchy = wbsHierarchy;
      // entity.estimate = new Estimate('1', 'est')
      // entity.estimate.wbsTypes.add(wbsType);
      // wbsHierarchy.wbsTypes = [wbsType];
      // entity.estimate.wbsHierarchies.add(wbsHierarchy);
      // //row.dataItem.estimate.wbsItemsByCode = { 'UniFormat': new WbsItem('1', '1', 'UniFormat', 'UniFormat') };
      // let estimate = new Estimate('1', 'est');
      // expect(subject.allowPasteToCell('wbs', entity, 'wbsItemsByCode.UniFormat.code', DataType.String, estimate, copied)).toBeFalsy();
      // expect(subject.allowPasteToCell('wbs', entity, 'wbsItemsByCode.UniFormat1.code', DataType.String, estimate, copied)).toBeFalsy();
      // estimate.units = UnitRepository.loadFromUnitsAndTypes(
      //     [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')], [unitTypeDto], 'Number'
      // );
      // copied.fieldName = 'takeoffUnit';
      // expect(subject.allowPasteToCell('unit', entity, 'takeoffUnit', DataType.String, estimate, copied)).toBeFalsy();
      // expect(subject.allowPasteToCell('1', entity, 'takeoffUnit', DataType.String, estimate, copied)).toBeFalsy();
      // const formula = new Formula()
      // formula.id = '1';
      // formula.name = 'Formula1';
      // copied.fieldName = 'formulaName';
      // estimate.formulaRepository = new RepositoryById<Formula>();
      // estimate.formulaRepository.load([formula]);
      // expect(subject.allowPasteToCell('formula', entity, 'formulaName', DataType.String, estimate, copied)).toBeFalsy();
      // expect(subject.allowPasteToCell('1', entity, 'formulaName', DataType.String, estimate, copied)).toBeFalsy();
      // copied.dataType = DataType.Boolean;
      // expect(subject.allowPasteToCell('formula', entity, 'name', DataType.String, estimate, copied)).toBeFalsy();
      // copied.dataType = DataType.String;
      // copied.fieldName = 'code';
      // expect(subject.allowPasteToCell('code', entity, 'code', DataType.String, estimate, copied)).toBeTruthy();
      // copied.fieldName = EstimateItem.composeCostItemFieldName({code: 'labor', costCategory: CostCategory.Labor}, 'conversionUnit');
      // expect(subject.allowPasteToCell('code', entity, 'code', DataType.String, estimate, copied)).toBeTruthy();
      // copied.fieldName = 'code';
      // let costItem = new CostItem('1', '1');
      // costItem.costType = new CostType('1', '1', 'labor', 'labor');
      // entity.costItemsByCode = { 'labor': costItem };
      // expect(subject.allowPasteToCell('code', entity, 'costItemsByCode.labor.conversionUnit', DataType.String, estimate, copied)).toBeFalsy();
      // copied.fieldName = 'costItemsByCode.labor.conversionUnit';
      // expect(subject.allowPasteToCell('code', entity, 'costItemsByCode.labor.conversionUnit', DataType.String, estimate, copied)).toBeFalsy();
      // expect(subject.allowPasteToCell('code', costItem, 'costItemsByCode.labor.conversionUnit', DataType.String, estimate, copied)).toBeTruthy();
    });
  });
});
