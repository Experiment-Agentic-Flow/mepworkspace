import { TestBed } from '@angular/core/testing';
import { Item } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ItemRow } from '@hcworkspace/ecui/shared/cost-library/feature';
import { UnitDto, UnitTypeDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import {
  BsComponentModalComponent,
  CommandState,
  ModalAdapter,
  SnackbarService,
  UserAppSettingManager,
  ViewColumnInfo,
  ViewGroupRow,
  ViewInfo,
  ViewInfoKeys,
  ViewRec,
  ViewRow,
  ViewSelection,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import {
  RepositoryById,
  RepositoryByKey,
  TrackableChangeAddRecord,
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import { ColumnInfo, DataType } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SpreadsheetClipboard, SpreadsheetClipboardCell, SpreadsheetClipboardRow } from '@hcworkspace/ecui/ui-common';
import { of, throwError } from 'rxjs';
import { CostItem } from '../../../data/cost-item';
import { CostType } from '../../../data/cost-type';
import { Estimate } from '../../../data/estimate';
import { EstimateItem, EstimateItemParentFooter, EstimateItemParentHeader } from '../../../data/estimate-item';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { WbsHierarchy, WbsItem, WbsType } from '../../../data/wbs-hierarchy-type-item';
import { WbsItemFlags } from '../../../data/WbsItemFlags';
import { TypeId } from '../../../data/TypeId';
import { EstimateDataSource } from '../../../data/estimate-data-source';
import { EstimateDataSourceParts } from '../../../data/estimate-data-source-parts';
import { EstimateItemsSpreadsheetRowCellCommandExecuter } from './estimateitems-spreadsheetrowcell-commandexecuter';
import { EstimateDataAccess } from '../../../services/estimate-data-access';
import { EstimateChangeNotifier } from '../../../services/estimate-change-notifier.service';
import { ModalAdapterIds } from '../modal-adapter-ids';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { UnitServiceStub } from '@hcworkspace/ecui/shared/units/data-access-testing';
import {
  WbsTypeClients,
  WbsHierarchy as WbsHierarchyForService,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('EstimateItemsSpreadsheetRowCellCommandExecuter', () => {
  let subject: EstimateItemsSpreadsheetRowCellCommandExecuter;
  let translation: TranslocoService;
  let viewState: ViewState;
  let estimateViewRecManager: EstimateViewRecManager;
  let modalAdapters: ModalAdapter[];
  let undoRedoStack: UndoRedoStack;
  let snackbarService: SnackbarService;
  let spreadsheetClipboard: SpreadsheetClipboard;
  let userAppSettingManager: UserAppSettingManager;
  let unitRepository: UnitRepository;
  let unitRepositoryByKey = new RepositoryByKey<UnitWithCode>('code');
  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

  const esSvc = <any>{
    update: (value) => of(value),
  };
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
    delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
    add: (dto: any) => of(dto),
    addEstimateItems: (value: string[]) => of([]),
  };
  const totalSvc = <any>{
    updateEstimateTotalsById(item: any) {
      return of(true);
    },
    createEstimateTotals(item: any) {
      return of(item);
    },
    deleteEstimateTotalsById(id: string) {
      return of(true);
    },
    batchUpdateTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchAddTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchDeleteTotalsPageItemsByIds(ids: string[]) {
      return of(ids?.length ?? 0);
    },
  };
  const wbsLoadSave = <any>{
    updateWbsEstimateIntersects(item: any) {
      return of(true);
    },
    addOrUpdateWbsEstimateIntersects(item: any) {
      return of(item);
    },
    deleteWbsEstimateIntersects(id: string) {
      return of(true);
    },
    batchAddWbsHierarchies(hiers: any[]) {
      return of(hiers);
    },
    batchAddWbsItems(dtos: any[]) {
      return of(dtos);
    },
    get wbsHierarchiesCreate$() {
      return of(undefined);
    },
    get wbsItemsCreated$() {
      return of(undefined);
    },
    get wbsHierarchiesCreateFailed$() {
      return of(undefined);
    },
    get wbsItemsCreateFailed$() {
      return of(undefined);
    },
    get wbsItemIntersectsUpdated$() {
      return of(undefined);
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleted$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleteFailed$() {
      return of(undefined);
    },
    clearCreatedWbsHierarchies() {},
    clearCreateWbsHierarchiesFailed() {},
    clearCreatedWbsItems() {},
    clearCreateWbsItemsFailed() {},
  };
  const transition = <any>{
    loadNewWbsHierarchies(estimate: Estimate, wbsHierarchies: WbsHierarchyForService[], typeId: TypeId) {
      // do the basics so our test expectations can be checked
      const estimateDataSourceParts = new EstimateDataSourceParts();
      estimateDataSourceParts.wbsHierarchies = wbsHierarchies;
      EstimateDataSource.connectEstimatePartsMongo(estimate, estimateDataSourceParts);
      for (const wbsHierachy of wbsHierarchies) {
        let wbsTypeBottom = estimate.wbsTypes.getById(wbsHierachy.wbsTypes.last().id);
        let wbsTypeCodeBottom = wbsTypeBottom.code;

        estimate.estimateItems.forEach((ei) => {
          let wbsItem = ei.wbsItemsByCode[wbsTypeCodeBottom];
          if (!wbsItem) {
            ei.assignWbsItemByWbsTypeCode(wbsTypeCodeBottom, wbsTypeBottom.unassignedWbsItem);
          }
        });
      }
    },
  };
  const ecNotifier = new EstimateChangeNotifier();

  const unitRepositoryStub = <any>{
    doUnitConversion: () => {
      return 0;
    },
    getRepositoryByKey: () => {
      return unitRepositoryByKey;
    },
    getUnits: () => {
      return of([]);
    },
    getBaseLengthUnit: () => {
      return 'ft';
    },
    getBaseAreaUnit: () => {
      return 'sqft';
    },
  };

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

  function createSimpleHierarchy(
    estimate: Estimate,
    nameAndCodeAndId: string,
    numberOfLevels = 1,
    estimateClientId = ''
  ): WbsHierarchy {
    const hier = new WbsHierarchy(estimate, nameAndCodeAndId, nameAndCodeAndId, nameAndCodeAndId, []);

    hier.id = nameAndCodeAndId;

    hier.code = nameAndCodeAndId;
    hier.name = nameAndCodeAndId;
    hier.order = 0;
    hier.isOnline = true;
    hier.wbsTypes = [];

    hier.wbsTypeClient = WbsTypeClients.system;
    hier.clientId = '';
    if (estimateClientId) {
      hier.wbsTypeClient = WbsTypeClients.estimate;
      hier.clientId = estimateClientId;
    }

    let wbsTypeParent: WbsType = undefined;
    for (let index = 0; index < numberOfLevels; ++index) {
      let levelNameAndCodeAndId = nameAndCodeAndId + ' Level ' + (index + 1);
      let wbsType = new WbsType(estimate, '', '', '');
      wbsType.order = index + 1;
      wbsType.id = 'id_' + levelNameAndCodeAndId;
      wbsType.name = levelNameAndCodeAndId;
      wbsType.code = hier.code + '#' + (index + 1);
      wbsType.isOnline = hier.isOnline;

      wbsType.wbsTypeClient = WbsTypeClients.system;
      if (estimateClientId) {
        wbsType.wbsTypeClient = WbsTypeClients.estimate;
        wbsType.clientId = estimateClientId;
      }

      if (wbsTypeParent) {
        wbsType.parentWbsType = wbsTypeParent;
        wbsType.parentWbsTypeId = wbsType.parentWbsType.id;
      }

      const wbsItem = new WbsItem(estimate, '', '', '');
      wbsItem.id = 'id_wbsItem ' + levelNameAndCodeAndId;
      wbsItem.code = 'code wbsitem ' + levelNameAndCodeAndId;
      wbsItem.name = 'name wbsitem ' + levelNameAndCodeAndId;
      wbsItem.wbsType = wbsType;
      if (wbsTypeParent && wbsTypeParent.wbsItems[0]) {
        wbsItem.parentWbsItem = wbsTypeParent.wbsItems[0];
      }

      estimate.wbsItems.add(wbsItem);
      wbsType.wbsItems.add(wbsItem);

      wbsType.wbsHierarchy = hier;
      hier.wbsTypes.push(wbsType);

      estimate.wbsTypes.add(wbsType);

      wbsTypeParent = wbsType;
    }

    estimate.wbsHierarchies.add(hier);

    return hier;
  }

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
      providers: [
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        UnitServiceStub.provide(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.restoreAllMocks();
    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    let estimate = new Estimate('0', 'est');
    estimateViewRecManager = new EstimateViewRecManager(
      viewState,
      EstimateItem.typeId,
      undefined,
      undefined,
      new UndoRedoStack()
    );
    estimateViewRecManager.viewRecParent = estimate;
    estimateViewRecManager.estimate = estimate;
    viewState.viewRecManager = estimateViewRecManager;

    modalAdapters = [new ModalAdapter(ModalAdapterIds.SimpleModal, new BsComponentModalComponent())];

    unitRepository = unitRepositoryStub as UnitRepository;

    undoRedoStack = new UndoRedoStack();
    snackbarService = TestBed.inject(SnackbarService);
    translation = TestBed.inject(TranslocoService);
    spreadsheetClipboard = new SpreadsheetClipboard();
    userAppSettingManager = TestBed.inject(UserAppSettingManager);
    subject = new EstimateItemsSpreadsheetRowCellCommandExecuter(
      viewState,
      spreadsheetClipboard,
      undoRedoStack,
      unitRepository,
      transition,
      wbsLoadSave,
      snackbarService,
      translation,
      modalAdapters,
      userAppSettingManager
    );
  });

  describe('executeFilldown', () => {
    it('should return false when filldown cannot be queried on a non-writable estimate', () => {
      expect(subject.executeFilldown()).toBe(false);

      let state = new CommandState(true);
      expect(subject.queryFilldown(state, 2)).toBe(false);
      expect(state.isDisabled).toBe(true);
    });
  });

  describe('executeExpandAllRows', () => {
    it('should return true when executed and disable state when queried with empty selection', () => {
      let state = new CommandState(true);
      expect(subject.queryExpandAllRows(state)).toBe(false);
      expect(state.isDisabled).toBe(true);
      expect(subject.executeExpandAllRows()).toBe(true);
    });
  });

  describe('executeCollapseAllRows', () => {
    it('should return true when executed and disable state when queried with empty selection', () => {
      let state = new CommandState(true);
      expect(subject.queryCollapseAllRows(state)).toBe(false);
      expect(state.isDisabled).toBe(true);
      expect(subject.executeCollapseAllRows()).toBe(true);
    });
  });

  describe('executeExpandRow', () => {
    it('should return true when executed and disable state when queried with empty selection', () => {
      let state = new CommandState(true);
      expect(subject.queryExpandRow(state)).toBe(false);
      expect(state.isDisabled).toBe(true);
      expect(subject.executeExpandRow()).toBe(true);
    });
  });

  describe('executeCollapseRow', () => {
    it('should return true when executed and disable state when queried with empty selection', () => {
      let state = new CommandState(true);
      expect(subject.queryCollapseRow(state)).toBe(false);
      expect(state.isDisabled).toBe(true);
      expect(subject.executeCollapseRow()).toBe(true);
    });
  });

  describe('queryPrintView', () => {
    it('should return true when print and export views are queried and false when actually executed', () => {
      let state = new CommandState(true);
      expect(subject.queryPrintView(state)).toBe(true);
      expect(subject.executePrintView()).toBeFalsy();
      expect(subject.queryExportView(state)).toBe(true);
      expect(subject.executeExportView()).toBeFalsy();
    });
  });

  describe('deleteRows', () => {
    it('should collect deleteable ViewRecs for parent header rows with children and skip group and footer rows', () => {
      let rows = [];

      let parentEst = new EstimateItemParentHeader('1', '1');
      parentEst.childItems.push(new EstimateItem('11', '11'));
      rows.push(new ViewRow(parentEst));
      expect(subject.deleteRows(rows).length).toBeGreaterThan(0);

      parentEst.estimateItemParentFooter = new EstimateItemParentFooter('1', '1');
      rows.push(new ViewRow(parentEst));
      rows.push(new ViewRow(new EstimateItemParentFooter('1', '1')));
      rows.push(new ViewRow(new EstimateItem('1', '1')));
      rows.push(new ViewRow(new ItemRow(new Item(), null, null)));
      rows.push(new ViewRow());
      rows.push(new ViewRow(new ViewGroupRow()));

      expect(subject.deleteRows(rows).length).toBeGreaterThan(0);

      expect(subject.deleteRows([new ViewRow()]).length).toEqual(0);

      expect(subject.deleteRows([new ViewRow(new ViewGroupRow())]).length).toEqual(0);
    });
  });

  describe('executeDelete', () => {
    it('should always return true when executed and mark state disabled when no deleteable rows are selected', () => {
      let state = new CommandState(true);

      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({
        isSingleRowSelection: false,
        isRowSelection: true,
      } as any);
      subject.queryDelete(state, 1);
      expect(state.isDisabled).toBe(true);

      expect(subject.executeDelete(2)).toBe(true);
    });
  });

  describe('cellCanBeDeleted', () => {
    it('should return false when row or column is missing and true when field change is allowed', () => {
      let row: ViewRow;
      let col: ColumnInfo;

      expect(subject.cellCanBeDeleted(row, col)).toBe(false);

      row = ViewRow.createPaddingRow();
      expect(subject.cellCanBeDeleted(row, col)).toBe(false);

      row = ViewRow.createEmptyBottomRow();
      expect(subject.cellCanBeDeleted(row, col)).toBe(false);

      row = new ViewRow();
      expect(subject.cellCanBeDeleted(row, col)).toBe(false);

      row.dataItem = {};
      expect(subject.cellCanBeDeleted(row, col)).toBe(false);

      let estimateItem = new EstimateItem('1', '2');
      estimateItem.fieldChangeAllowed = () => {
        return true;
      };
      row.dataItem = estimateItem;
      expect(subject.cellCanBeDeleted(row, col)).toBe(false);

      col = { fieldName: 'test' } as ColumnInfo;
      expect(subject.cellCanBeDeleted(row, col)).toBe(true);
    });
  });

  describe('transformForDelete', () => {
    it('should return unassigned WBS item and adjusted field name when deleting a WBS item field', () => {
      let viewRec = new EstimateItemParentHeader(new Estimate('1', 'est'), '1');
      const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      wbsHierarchy.wbsTypes = [wbsType];
      wbsType.wbsHierarchy = wbsHierarchy;
      viewRec.estimate.wbsHierarchies.add(wbsHierarchy);
      viewRec.estimate.wbsTypes.add(wbsType);

      let wbsItem = new WbsItem('1', '1', 'UniFormat', 'UniFormat');
      let unassignedWbsItem = new WbsItem('1', '1', 'unassigned', 'Unassigned');
      unassignedWbsItem.wbsItemFlags = WbsItemFlags.IsUnassignedWbs;
      wbsType.wbsItems.add(unassignedWbsItem);
      wbsItem.wbsType = wbsType;
      viewRec.wbsItemsByCode = { UniFormat: wbsItem };

      expect(subject.transformForDelete(viewRec, '', 'wbsItemsByCode.UniFormat.code')).toEqual({
        value: unassignedWbsItem,
        fieldName: 'wbsItemsByCode.UniFormat',
      });
      expect(subject.transformForFilldown(viewRec, '', 'wbsItemsByCode.UniFormat.code')).toEqual({
        value: wbsItem,
        fieldName: 'wbsItemsByCode.UniFormat',
      });

      let newViewRec = new ItemRow(new Item(), null, []);
      expect(subject.transformForDelete(newViewRec, '', 'wbsItemsByCode.UniFormat.code')).toBeUndefined();
      expect(subject.transformForFilldown(newViewRec, '', 'wbsItemsByCode.UniFormat.code')).toBeUndefined();
    });
  });

  describe('executeClipboardCut', () => {
    it('should return false when doClipboardCopyRows fails or selection is not row or cell selection', () => {
      let row = new ViewRow();
      row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row]);
      let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({
        isSingleRowSelection: true,
        isRowSelection: true,
      } as any);

      let state = new CommandState(true);
      subject.queryClipboardCut(state, 2);

      jest.spyOn(subject, 'doClipboardCopyRows').mockReturnValue(false);
      expect(subject.executeClipboardCut()).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: true, isRowSelection: false } as any);
      expect(subject.executeClipboardCut()).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: false, isRowSelection: false } as any);
      expect(subject.executeClipboardCut()).toBeFalsy();
    });
  });

  describe('cellCanBeCut', () => {
    it('should return false when row or column is missing and true when field change is allowed for cut', () => {
      let row: ViewRow;
      let col: ColumnInfo;

      expect(subject.cellCanBeCut(row, col)).toBe(false);

      row = ViewRow.createPaddingRow();
      expect(subject.cellCanBeCut(row, col)).toBe(false);

      row = ViewRow.createEmptyBottomRow();
      expect(subject.cellCanBeCut(row, col)).toBe(false);

      row = new ViewRow();
      expect(subject.cellCanBeCut(row, col)).toBe(false);

      row.dataItem = {};
      expect(subject.cellCanBeCut(row, col)).toBe(false);

      let estimateItem = new EstimateItem('1', '2');
      estimateItem.fieldChangeAllowed = () => {
        return true;
      };
      row.dataItem = estimateItem;
      expect(subject.cellCanBeCut(row, col)).toBe(false);

      col = { fieldName: 'test' } as ColumnInfo;
      expect(subject.cellCanBeCut(row, col)).toBe(true);
    });
  });

  describe('executeClipboardCopy', () => {
    it('should return false when selection is neither row nor cell selection', () => {
      let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({
        isSingleCell: false,
        isRowSelection: false,
      } as any);
      expect(subject.executeClipboardCopy()).toBeFalsy();

      let state = new CommandState(true);
      viewStateSpy.mockReturnValue({ isSingleCell: false, isRowSelection: true } as any);
      subject.queryClipboardCopy(state, 2);

      viewStateSpy.mockReturnValue(throwError('error') as any);
      expect(subject.executeClipboardCopy()).toBeFalsy();
    });
  });

  describe('doClipboardCopyRows', () => {
    it('should return true when rows with valid data items are copied and cells are copied from valid rows', () => {
      let viewState = new ViewState();

      expect(subject.doClipboardCopyRows(new SpreadsheetClipboard(), [], true)).toBeFalsy();
      expect(subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [])).toBeFalsy();

      let row = new ViewRow();
      row.dataItem = new EstimateItemParentHeader(new Estimate('1', 'est'), '2');
      expect(subject.doClipboardCopyRows(new SpreadsheetClipboard(), [row], true)).toBeTruthy();

      let cInfo = new ViewColumnInfo('wbsItemsByCode.UniFormat.code', '', DataType.String);
      viewState.columns[1] = cInfo;
      row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');

      const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      wbsHierarchy.wbsTypes = [wbsType];
      wbsType.wbsHierarchy = wbsHierarchy;
      row.dataItem.estimate.wbsTypes = [wbsType];
      row.dataItem.estimate.wbsHierarchies.add(wbsHierarchy);
      row.dataItem.estimate.wbsItemsByCode = { UniFormat: new WbsItem('1', '1', 'UniFormat', 'UniFormat') };

      jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(row);
      expect(
        subject.doClipboardCopyCells(new SpreadsheetClipboard(), viewState, [{ colIndex: 1, rowIndex: 1 }])
      ).toBeTruthy();
    });
  });

  describe('executeClipboardPaste', () => {
    it('should paste rows and cells correctly and return appropriate success status', () => {
      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.clipboardRawTextEntry = 'test';
      let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({
        isSingleCell: true,
        ranges: [{ row1: 1, column1: 1 }],
      } as any);
      let viewRow = new ViewRow();
      viewRow.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      let spy = jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(viewRow);

      expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
      expect(subject.executeClipboardPaste()).toBeFalsy();

      subject.clipboard = new SpreadsheetClipboard();
      let row = new SpreadsheetClipboardRow();
      row.entity = new EstimateItemParentFooter('1', '1');
      subject.clipboard.rowEntries = [row];

      let estimate = new Estimate('1', '1');
      const ei = new EstimateItem('eid', '1');
      ei.code = 'code';
      ei.takeoffUnit = 'sqft';
      estimate.estimateItems.add(ei);

      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;

      expect(subject.executeClipboardPaste()).toBeTruthy();
      expect(ei.parentItemId).toBeUndefined();
      expect(subject.clipboard.rowEntries.length).toBe(1);

      row.entity = new EstimateItem('1', '1');
      subject.clipboard.rowEntries = [row];
      expect(subject.executeClipboardPaste()).toBeTruthy();

      let rowAssyHeader = new SpreadsheetClipboardRow();
      let rowAssyMember = new SpreadsheetClipboardRow();
      let rowAssyFooter = new SpreadsheetClipboardRow();
      let assyHeader = new EstimateItemParentHeader(estimate, 'hdr1');
      assyHeader.isAssemblyHeader = true;
      assyHeader.assemblyHeaderId = '124';
      let assyMember = new EstimateItem(estimate, 'mem1');
      assyMember.assemblyHeaderId = assyHeader.assemblyHeaderId;
      assyMember.parentItemId = assyHeader.id;
      assyMember.assemblyMemberId = 'abc';
      assyMember.isAssemblyMember = true;
      let assyFooter = new EstimateItemParentFooter(estimate, 'ftr1');
      assyFooter.assemblyHeaderId = assyHeader.assemblyHeaderId;

      rowAssyHeader.entity = assyHeader;
      rowAssyMember.entity = assyMember;
      rowAssyFooter.entity = assyFooter;

      subject.clipboard.rowEntries = [rowAssyHeader, rowAssyMember, rowAssyFooter];
      estimate.estimateItems.add(assyHeader);
      estimate.estimateItems.add(assyMember);
      estimate.estimateItems.add(assyFooter);

      expect(subject.executeClipboardPaste()).toBeTruthy();

      row.entity = new ItemRow(new Item(), null, []);
      subject.clipboard.rowEntries = [row];
      expect(subject.executeClipboardPaste()).toBeFalsy();

      subject.clipboard = new SpreadsheetClipboard();
      let cell = new SpreadsheetClipboardCell(1, 1);
      cell.fieldName = 'wbsItemsByCode.UniFormat.code';
      subject.clipboard.cellEntries = [cell];
      viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
      expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();

      expect(subject.executeClipboardPaste()).toBeFalsy();

      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.cellEntries = [cell, cell];
      viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [{ row1: 1, column1: 1 }] } as any);
      expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();

      expect(subject.executeClipboardPaste()).toBeFalsy();

      viewStateSpy.mockReturnValue({ isSingleCell: false, ranges: [] } as any);
      subject.clipboard.clipboardRawTextEntry = 'test';
      expect(subject.queryClipboardPaste(new CommandState())).toBeFalsy();

      subject.clipboard = new SpreadsheetClipboard();
      expect(subject.executeClipboardPaste()).toBeFalsy();
    });
  });

  describe('executeClipboardPaste - between estimates', () => {
    let viewStateSpy;
    let estimateSource: Estimate;
    let estimateDest: Estimate;
    let row: SpreadsheetClipboardRow;
    let ei: EstimateItem;
    let existingDestEstimateItem: EstimateItem;

    beforeEach(() => {
      viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({
        isSingleCell: true,
        ranges: [{ row1: 0, column1: 0 }],
      } as any);

      estimateSource = new Estimate('1', 'EstSource');
      estimateDest = new Estimate('2', 'EstDest');

      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.viewRecParent = estimateSource;

      existingDestEstimateItem = new EstimateItem(estimateDest, 'eidest1');
      estimateDest.estimateItems.add(existingDestEstimateItem);

      ei = new EstimateItem(estimateSource, '1');
      row = new SpreadsheetClipboardRow();
      row.entity = ei;
      subject.clipboard.rowEntries = [row];

      estimateViewRecManager.estimateDataAccess = new EstimateDataAccess(
        estimateDest,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSave,
        ecNotifier
      );
      estimateViewRecManager.viewRecParent = estimateDest;
      estimateViewRecManager.estimate = estimateDest;
    });

    it('execute Clipboard Paste between estimates - should deal with no est-specific WBSes', () => {
      expect(estimateDest.estimateItems.length).toBe(1);
      expect(estimateDest.wbsTypes.length).toBe(0);
      expect(estimateDest.wbsItems.length).toBe(0);

      // ACT!
      subject.executeClipboardPaste();

      expect(estimateDest.estimateItems.length).toBe(2);
      expect(estimateDest.wbsTypes.length).toBe(0);
      expect(estimateDest.wbsItems.length).toBe(0);
    });

    it('should deal with two est-specific WBSes in source but *not* dest', async () => {
      const wbsHier_1level = createSimpleHierarchy(estimateSource, 'testMerge1', 1, estimateSource.id);
      const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
      ei.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());

      const wbsHier_2level = createSimpleHierarchy(estimateSource, 'testMerge2', 2, estimateSource.id);
      const bottomWbsType21 = wbsHier_2level.wbsTypes[0];
      const bottomWbsType22 = wbsHier_2level.wbsTypes[1];
      ei.assignWbsItemByWbsTypeCode(bottomWbsType21.code, bottomWbsType21.wbsItems.last());
      ei.assignWbsItemByWbsTypeCode(bottomWbsType22.code, bottomWbsType22.wbsItems.last());

      // check initial state of dest estimate
      expect(estimateDest.estimateItems.length).toBe(1);
      expect(estimateDest.wbsTypes.length).toBe(0);
      expect(estimateDest.wbsItems.length).toBe(0);

      expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType1.code]).toBeUndefined();
      expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType21.code]).toBeUndefined();
      expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType22.code]).toBeUndefined();

      // ACT!
      subject.executeClipboardPaste();

      expect(estimateDest.estimateItems.length).toBe(2);
      expect(estimateDest.wbsTypes.length).toBe(3);
      expect(estimateDest.wbsItems.length).toBe(6);

      // make sure we have initialized the unassigned item refs
      expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType1.code].isUnassignedWbsItem).toBe(true);
      expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType21.code].isUnassignedWbsItem).toBe(true);
      expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType22.code].isUnassignedWbsItem).toBe(true);

      expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_1level.wbsTypes[0].code)).toBeTruthy();
      expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[0].code)).toBeTruthy();
      expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[1].code)).toBeTruthy();

      let item = estimateDest.estimateItems.last();
      let wbsItem = item.wbsItemsByCode[bottomWbsType1.code];
      expect(wbsItem).toBeTruthy();
      // is wbs item 1 correctly assigned?
      expect(wbsItem.code).toBe(bottomWbsType1.wbsItems.last().code);
      wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
      expect(wbsItem).toBeTruthy();
      // is wbs item 21 correctly assigned?
      expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
      wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
      expect(wbsItem).toBeTruthy();
      // is wbs item 21 correctly assigned?
      expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
      wbsItem = item.wbsItemsByCode[bottomWbsType22.code];
      expect(wbsItem).toBeTruthy();
      // is wbs item 22 correctly assigned?
      expect(wbsItem.code).toBe(bottomWbsType22.wbsItems.last().code);
    });

    it('should deal with two est-specific WBSes, one of which is already in the dest', () => {
      const wbsHier_1level = createSimpleHierarchy(estimateSource, 'testMerge1', 1, estimateSource.id);
      const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
      ei.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());

      const wbsHier_2level = createSimpleHierarchy(estimateSource, 'testMerge2', 2, estimateSource.id);
      const bottomWbsType21 = wbsHier_2level.wbsTypes[0];
      const bottomWbsType22 = wbsHier_2level.wbsTypes[1];
      ei.assignWbsItemByWbsTypeCode(bottomWbsType21.code, bottomWbsType21.wbsItems.last());
      ei.assignWbsItemByWbsTypeCode(bottomWbsType22.code, bottomWbsType22.wbsItems.last());

      const wbsHier_1levelDest = createSimpleHierarchy(estimateDest, 'testMerge1', 1, estimateDest.id);

      expect(estimateDest.estimateItems.length).toBe(1);
      expect(estimateDest.wbsTypes.length).toBe(1);
      expect(estimateDest.wbsItems.length).toBe(1);

      // ACT!
      subject.executeClipboardPaste();

      // item added?
      expect(estimateDest.estimateItems.length).toBe(2);

      expect(estimateDest.wbsTypes.length).toBe(3);
      expect(estimateDest.wbsItems.length).toBe(5);

      expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_1level.wbsTypes[0].code)).toBeTruthy();
      expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[0].code)).toBeTruthy();
      expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[1].code)).toBeTruthy();

      let item = estimateDest.estimateItems.last();
      let wbsItem = item.wbsItemsByCode[bottomWbsType1.code];
      expect(wbsItem).toBeTruthy();
      // wbs item 1 correctly assigned?
      expect(wbsItem.code).toBe(bottomWbsType1.wbsItems.last().code);
      wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
      expect(wbsItem).toBeTruthy();
      // wbs item 2 correctly assigned?
      expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
      wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
      expect(wbsItem).toBeTruthy();
      expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
      wbsItem = item.wbsItemsByCode[bottomWbsType22.code];
      expect(wbsItem).toBeTruthy();
      // wbs item 2 correctly assigned?
      expect(wbsItem.code).toBe(bottomWbsType22.wbsItems.last().code);
    });

    it('should deal with mis-aligned est-specific WBSes', () => {
      const wbsHier_1level = createSimpleHierarchy(estimateSource, 'testMerge1', 1, estimateSource.id);
      const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
      ei.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());

      // misaligned (2 level instead of 1 level)
      const wbsHier_2levelDest = createSimpleHierarchy(estimateDest, 'testMerge1', 2, estimateDest.id);

      const simpleModal = modalAdapters.find((ma) => ma.id === ModalAdapterIds.SimpleModal);
      const spyOnModal = jest.spyOn(simpleModal, 'show');

      expect(estimateDest.estimateItems.length).toBe(1);

      expect(estimateDest.wbsTypes.length).toBe(2); // already there
      expect(estimateDest.wbsItems.length).toBe(2); // already there

      // ACT!
      subject.executeClipboardPaste();

      // item added?
      expect(estimateDest.estimateItems.length).toBe(2);

      expect(estimateDest.wbsTypes.length).toBe(2); // no change
      expect(estimateDest.wbsItems.length).toBe(2); // no change
    });

    it('should deal service failure on batchAddWbsHierarchies', async () => {
      const wbsHier_1level = createSimpleHierarchy(estimateSource, 'testMerge1', 1, estimateSource.id);
      const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
      ei.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());

      const spyOnbatchAddWbsHierarchies = jest
        .spyOn(wbsLoadSave, 'batchAddWbsHierarchies')
        .mockReturnValue(throwError(() => new Error('error')) as any);
      const spyOnbatchAddWbsItems = jest.spyOn(wbsLoadSave, 'batchAddWbsItems');
      const spyOnSnackBar = jest.spyOn(subject.estimateItemsClipboard, 'showSnackbarHttpError');

      // ACT!
      subject.executeClipboardPaste();
      expect(spyOnbatchAddWbsHierarchies).toHaveBeenCalled();
      expect(spyOnbatchAddWbsItems).not.toHaveBeenCalled();
      expect(spyOnSnackBar).toHaveBeenCalled();
    });

    it('should deal service failure on batchAddWbsItems', async () => {
      const wbsHier_1level = createSimpleHierarchy(estimateSource, 'testMerge1', 1, estimateSource.id);
      const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
      ei.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());

      const spyOnbatchAddWbsItems = jest
        .spyOn(wbsLoadSave, 'batchAddWbsItems')
        .mockReturnValue(throwError(() => new Error('error')) as any);
      const spyOnSnackBar = jest.spyOn(subject.estimateItemsClipboard, 'showSnackbarHttpError');

      // ACT!
      subject.executeClipboardPaste();

      expect(spyOnbatchAddWbsItems).toHaveBeenCalled();
      expect(spyOnSnackBar).toHaveBeenCalled();
    });
  });

  describe('checkAndPasteValueToCell', () => {
    it('should return false when data types mismatch or paste conditions are not met', () => {
      let row = new ViewRow();
      row.dataItem = new EstimateItemParentHeader(new Estimate('1', 'est'), '2');
      let spy = jest.spyOn(viewState, 'getRowAtIndex').mockReturnValue(row);
      let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({
        ranges: [{ row1: 1, column1: 1 }],
      } as any);

      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), 'true')).toBeFalsy();

      subject.viewState.columns[1].dataType = DataType.Number;
      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), '1')).toBeFalsy();

      subject.viewState.columns[1].dataType = DataType.String;
      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), 'test')).toBeFalsy();

      subject.viewState.columns[1].dataType = DataType.Date;
      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), new Date().toDateString())).toBeFalsy();

      let cell = new SpreadsheetClipboardCell(1, 1);
      cell.dataType = DataType.Number;

      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();

      cell.dataType = DataType.Boolean;
      viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
      viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);
      subject.viewState.columns[1].fieldName = 'wbsItemsByCode.UniFormat.code';
      row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');

      const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      wbsHierarchy.wbsTypes = [wbsType];
      wbsType.wbsHierarchy = wbsHierarchy;
      row.dataItem.estimate.wbsTypes = [wbsType];
      row.dataItem.estimate.wbsHierarchies.add(wbsHierarchy);
      row.dataItem.estimate.wbsItemsByCode = { UniFormat: new WbsItem('1', '1', 'UniFormat', 'UniFormat') };

      spy.mockReturnValue(row);
      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();

      row.dataItem.columnIndex = 100;
      spy.mockReturnValue(row);
      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();

      spy.mockReturnValue(new ViewRow());
      expect(subject.checkAndPasteValueToCell(new Estimate('1', 'est'), cell)).toBeFalsy();
    });
  });

  describe('fieldNameIsUnit', () => {
    it('should return true for takeoffUnit field on estimate items and false for non-unit or non-estimate-item fields', () => {
      let estimate = new EstimateItem('1', '1');
      estimate.costItemsByCode = { labor: new CostItem('1', '1') };
      expect(subject.fieldNameIsUnit(estimate, 'costItemsByCode.labor.conversion')).toBeFalsy();

      expect(subject.fieldNameIsUnit(estimate, 'takeoffUnit')).toBeTruthy();

      estimate = new EstimateItemParentFooter('1', '1');
      expect(subject.fieldNameIsUnit(estimate, 'costItemsByCode.labor.conversion')).toBeFalsy();
    });
  });

  describe('canPasteRawTextClipboardValue', () => {
    it('should return false for WBS and conversion unit fields and validate format for numeric and string types', () => {
      subject.clipboard = new SpreadsheetClipboard();
      subject.clipboard.clipboardRawTextEntry = 'test';
      let cInfo = new ViewColumnInfo('', '', DataType.String);
      cInfo.fieldName = 'wbsItemsByCode.UniFormat_3#UniFormat.code';
      let row = new ViewRow();
      row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      let estimate = new Estimate('1', '1');

      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

      cInfo.fieldName = 'costItemsByCode.labor.conversionUnit';
      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

      cInfo.fieldName = 'takeoffUnit';
      estimate.units = UnitRepository.loadFromUnitsAndTypes(
        [
          createUnitDto('unitCode', 'unitName', unitTypeDto.id),
          createUnitDto('m', 'Meter'),
          createUnitDto('ft', 'Feet'),
        ],
        [unitTypeDto],
        'Number'
      );

      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

      subject.clipboard.clipboardRawTextEntry = '1';
      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

      cInfo.fieldName = 'formulaName';
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'Formula1';

      estimate.formulaRepository = new RepositoryById<Formula>();
      estimate.formulaRepository.load([formula]);
      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

      cInfo.fieldName = 'code';
      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeTruthy();

      cInfo.dataType = DataType.Number;
      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeTruthy();

      cInfo.dataType = DataType.Boolean;
      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();

      cInfo.dataType = DataType.Date;
      expect(subject.canPasteRawTextClipboardValue(cInfo, row, estimate)).toBeFalsy();
    });
  });

  describe('allowPasteToCell', () => {
    it('should validate WBS field matching, unit existence, formula existence, and data type compatibility before allowing paste', () => {
      let copied = new SpreadsheetClipboardCell(1, 1);
      copied.fieldName = 'wbsItemsByCode.UniFormat.code';
      copied.dataType = DataType.String;
      let entity = new EstimateItem('1', '1');
      const wbsType = new WbsType('1', 'id', 'UniFormat', 'UniFormat');
      const wbsHierarchy = new WbsHierarchy('1', wbsType.id, wbsType.name, wbsType.code);
      wbsHierarchy.wbsTypes = [wbsType];
      wbsType.wbsHierarchy = wbsHierarchy;
      entity.estimate = new Estimate('1', 'est');
      entity.estimate.wbsTypes.add(wbsType);
      wbsHierarchy.wbsTypes = [wbsType];
      entity.estimate.wbsHierarchies.add(wbsHierarchy);
      //row.dataItem.estimate.wbsItemsByCode = { "UniFormat": new WbsItem('1', '1', 'UniFormat', 'UniFormat') };

      let estimate = new Estimate('1', 'est');
      expect(
        subject.allowPasteToCell('wbs', entity, 'wbsItemsByCode.UniFormat.code', DataType.String, estimate, copied)
      ).toBeFalsy();
      expect(
        subject.allowPasteToCell('wbs', entity, 'wbsItemsByCode.UniFormat1.code', DataType.String, estimate, copied)
      ).toBeFalsy();

      estimate.units = UnitRepository.loadFromUnitsAndTypes(
        [
          createUnitDto('unitCode', 'unitName', unitTypeDto.id),
          createUnitDto('m', 'Meter'),
          createUnitDto('ft', 'Feet'),
        ],
        [unitTypeDto],
        'Number'
      );
      copied.fieldName = 'takeoffUnit';
      expect(subject.allowPasteToCell('unit', entity, 'takeoffUnit', DataType.String, estimate, copied)).toBeFalsy();
      expect(subject.allowPasteToCell('1', entity, 'takeoffUnit', DataType.String, estimate, copied)).toBeFalsy();

      const formula = new Formula();
      formula.id = '1';
      formula.name = 'Formula1';
      copied.fieldName = 'formulaName';

      estimate.formulaRepository = new RepositoryById<Formula>();
      estimate.formulaRepository.load([formula]);
      expect(subject.allowPasteToCell('formula', entity, 'formulaName', DataType.String, estimate, copied)).toBeFalsy();
      expect(subject.allowPasteToCell('1', entity, 'formulaName', DataType.String, estimate, copied)).toBeFalsy();

      copied.dataType = DataType.Boolean;
      expect(subject.allowPasteToCell('formulaABC', entity, 'name', DataType.String, estimate, copied)).toBeFalsy();

      copied.dataType = DataType.String;
      copied.fieldName = 'code';
      expect(subject.allowPasteToCell('codeABC', entity, 'code', DataType.String, estimate, copied)).toBeTruthy();

      copied.fieldName = EstimateItem.composeCostItemFieldName(
        { code: 'labor', costCategory: CostCategory.Labor },
        'conversionUnit'
      );
      expect(subject.allowPasteToCell('codeABC', entity, 'code', DataType.String, estimate, copied)).toBeTruthy();

      copied.dataType = DataType.String;
      copied.fieldName = 'code';
      let costItem = new CostItem('1', '1');
      costItem.estimateItem = entity;
      costItem.conversion = 1; // required for doing anything with conversionUnit
      costItem.costType = new CostType('1', '1', 'labor', 'labor');
      costItem.costType.costCategory = CostCategory.Labor;
      entity.costItemsByCode = { labor: costItem };
      expect(
        subject.allowPasteToCell(
          'codeABC',
          entity,
          'costItemsByCode.labor.conversionUnit',
          DataType.String,
          estimate,
          copied
        )
      ).toBeFalsy();
      copied.fieldName = 'costItemsByCode.labor.conversionUnit';
      expect(
        subject.allowPasteToCell(
          'codeABC',
          entity,
          'costItemsByCode.labor.conversionUnit',
          DataType.String,
          estimate,
          copied
        )
      ).toBeTruthy();

      copied.fieldName = 'costItemsByCode.labor.code';
      expect(
        subject.allowPasteToCell(
          'codeABC',
          entity,
          'costItemsByCode.labor.rateTableName',
          DataType.String,
          estimate,
          copied
        )
      ).toBeFalsy();
    });
  });

  describe('queryClipboardPasteInsert', () => {
    it('should return true when clipboard has estimate items and a valid row is selected in takeoff view', () => {
      expect(subject.queryClipboardPasteInsert(new CommandState())).toBeFalsy();

      let viewInfo = new ViewInfo();
      viewInfo.key = ViewInfoKeys.Takeoff;
      subject.viewState.setViewInfo(viewInfo);

      let row = new SpreadsheetClipboardRow();
      row.entity = new EstimateItem('1', '1');
      subject.clipboard.rowEntries = [row];

      let row1 = new ViewRow();
      row1.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row1]);

      expect(subject.queryClipboardPasteInsert(new CommandState())).toBeTruthy();
    });

    it('should return false when pasting rows from a different source estimate', () => {
      const estimateSource = new Estimate('id-source');
      const estimateDest = new Estimate('id-dest');

      estimateViewRecManager.viewRecParent = estimateDest;
      estimateViewRecManager.estimate = estimateDest;

      let row = new SpreadsheetClipboardRow();
      row.entity = new EstimateItem(estimateSource, '1');
      subject.clipboard.rowEntries = [row];
      subject.clipboard.viewRecParent = estimateSource;

      let row1 = new ViewRow();
      row1.dataItem = new EstimateItem(estimateDest, '2');
      const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row1]);

      expect(subject.queryClipboardPasteInsert(new CommandState())).toBeFalsy();
    });
  });

  describe('doQueryClipboardPasteInsert', () => {
    it('should return true when first clipboard row is an estimate item or contains valid rows to insert', () => {
      let clipRow = new SpreadsheetClipboardRow();
      clipRow.entity = new EstimateItem('1', '1');
      let clipRows = [];
      clipRows.push(clipRow);

      clipRow = new SpreadsheetClipboardRow();
      clipRow.entity = new EstimateItem('2', '2');
      clipRows.push(clipRow);

      let rows = [];

      let parentEst = new EstimateItemParentHeader('1', '1');
      parentEst.childItems.push(new EstimateItem('11', '11'));
      parentEst.estimateItemParentFooter = new EstimateItemParentFooter('1', '1');
      rows.push(new ViewRow(parentEst));
      rows.push(new ViewRow(new EstimateItemParentFooter('1', '1')));
      rows.push(new ViewRow(new EstimateItem('1', '1')));
      rows.push(new ViewRow(new ItemRow(new Item(), null, null)));

      expect(subject.doQueryClipboardPasteInsert(clipRows, rows)).toBeTruthy();

      clipRow = new SpreadsheetClipboardRow();
      clipRow.entity = new EstimateItemParentFooter('3', '3');
      clipRows = [];
      clipRows.push(clipRow);

      clipRow = new SpreadsheetClipboardRow();
      clipRow.entity = new EstimateItem('2', '2');
      clipRows.push(clipRow);

      expect(subject.doQueryClipboardPasteInsert(clipRows, rows)).toBeTruthy();
    });
  });

  describe('executeClipboardPasteInsert', () => {
    it('should return true and maintain clipboard entries when row is not found at the insertion index', () => {
      subject.clipboard = new SpreadsheetClipboard();
      let estimate = new Estimate('1', '1');
      const ei = new EstimateItem('eid', '1');
      ei.code = 'code';
      ei.takeoffUnit = 'sqft';
      estimate.estimateItems.add(ei);

      let row1 = new ViewRow();
      row1.dataItem = ei;
      const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row1]);

      jest.spyOn(subject.viewState, 'getViewInfo').mockReturnValue({ key: ViewInfoKeys.Takeoff } as ViewInfo);

      let estimateViewRecManager = new EstimateViewRecManager(
        undefined,
        EstimateItem.typeId,
        undefined,
        undefined,
        new UndoRedoStack()
      );
      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;
      subject.viewState.viewRecManager = estimateViewRecManager;
      subject.viewState.setSelectionToRow(0);
      subject.clipboard.viewRecParent = estimate;
      expect(subject.executeClipboardPasteInsert()).toBeFalsy();

      let row = new SpreadsheetClipboardRow();
      row.entity = new EstimateItem('1', '1');
      subject.clipboard.rowEntries = [row];

      let viewStateSpy = jest.spyOn(subject.viewState, 'getSelection').mockReturnValue({
        isSingleCell: true,
        ranges: [{ row1: 1, column1: 1 }],
      } as any);
      jest.spyOn(subject.viewState.viewTable, 'getRowByIndex').mockReturnValue(undefined);
      expect(subject.executeClipboardPasteInsert()).toBeTruthy();
      expect(subject.clipboard.rowEntries.length).toBe(1);
    });
  });

  describe('allowableLabEqValue', () => {
    it('should return false when no matching value is found in estimate lab and equipment repositories', () => {
      let estimate = new Estimate('1', '1');
      let ci = new CostItem(estimate, '123');
      let match = false;

      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('rateTableDatabaseId'), '');
      expect(match).toBeFalsy();

      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('rateTableDatabaseName'), '');
      expect(match).toBeFalsy();

      match = subject.allowableLabEqValue(estimate, undefined, '', '');
      expect(match).toBeFalsy();

      ci.costCategory = CostCategory.Labor;
      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('code'), '');
      expect(match).toBeFalsy();

      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('rateTableName'), '');
      expect(match).toBeFalsy();

      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('rateTableColumnName'), '');
      expect(match).toBeFalsy();

      ci.costCategory = CostCategory.Equipment;
      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('code'), '');
      expect(match).toBeFalsy();

      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('rateTableName'), '');
      expect(match).toBeFalsy();

      match = subject.allowableLabEqValue(estimate, ci, CostItem.nameof('rateTableColumnName'), '');
      expect(match).toBeFalsy();
    });
  });

  describe('queryCombineLikeItems', () => {
    it('should return true and enable state when viewRecTypeId matches estimate item type', () => {
      const state = new CommandState(false);
      viewState.viewRecTypeId = EstimateItem.typeId;
      expect(subject.queryCombineLikeItems(state)).toBe(true);
      expect(state.isDisabled).toBe(false);
    });
  });

  describe('executeCombineLikeItems', () => {
    it('should enable combineLikeItemsIsEnabled on viewState when executed', () => {
      viewState.viewRecTypeId = EstimateItem.typeId;
      expect(subject.viewState.combineLikeItemsIsEnabled).toBe(false);
      subject.executeCombineLikeItems();
      expect(subject.viewState.combineLikeItemsIsEnabled).toBe(true);
    });
  });

  describe('queryAddNew', () => {
    it('should return true when estimate is not read-only and false when it is read-only', () => {
      const state = new CommandState(false);
      const estimate = new Estimate('1', 'est');
      const estimateViewRecManager = new EstimateViewRecManager(
        subject.viewState,
        EstimateItem.typeId,
        undefined,
        undefined,
        new UndoRedoStack()
      );
      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;
      subject.viewState.viewRecManager = estimateViewRecManager;

      estimate.readOnly = false;
      expect(subject.queryAddNew(state, 1)).toBe(true);
      expect(state.isDisabled).toBe(false);

      estimate.readOnly = true;
      expect(subject.queryAddNew(state, 1)).toBe(false);
      expect(state.isDisabled).toBe(true);
    });
  });

  describe('executeAddNew', () => {
    it('should call addItem on estimateDataAccess and return true when executed', () => {
      const estimate = new Estimate('1', 'est');
      const estimateViewRecManager = new EstimateViewRecManager(
        subject.viewState,
        EstimateItem.typeId,
        undefined,
        undefined,
        new UndoRedoStack()
      );
      estimateViewRecManager.estimateDataAccess = new EstimateDataAccess(
        estimate,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSave,
        ecNotifier
      );
      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;
      subject.viewState.viewRecManager = estimateViewRecManager;
      const spyAdd = jest.spyOn(estimateViewRecManager.estimateDataAccess, 'addItem');
      expect(subject.executeAddNew(1)).toBe(true);
      expect(spyAdd).toHaveBeenCalled();
    });
  });

  describe('addNewSuccess', () => {
    it('should notify grid of data change when add new item succeeds', () => {
      const estimate = new Estimate('1', 'est');
      const estimateItem = new EstimateItem(estimate, 'estimateItemId2');
      const estimateViewRecManager = new EstimateViewRecManager(
        subject.viewState,
        EstimateItem.typeId,
        undefined,
        undefined,
        new UndoRedoStack()
      );
      estimateViewRecManager.estimateDataAccess = new EstimateDataAccess(
        estimate,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSave,
        ecNotifier
      );
      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;
      subject.viewState.viewRecManager = estimateViewRecManager;

      let trackableChangeAdd = new TrackableChangeAddRecord(estimateItem);
      const spy = jest.spyOn(subject.viewState, 'gridDataHasChanged');
      const result = { estimateId: estimate.id, trackableChanges: [trackableChangeAdd] };
      subject.addNewSuccess(estimateItem.id, result);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('addNewFailed', () => {
    it('should show snackbar error notification when add new item fails', () => {
      const estimate = new Estimate('1', 'est');
      const estimateItem = new EstimateItem(estimate, 'estimateItemId2');
      const estimateViewRecManager = new EstimateViewRecManager(
        subject.viewState,
        EstimateItem.typeId,
        undefined,
        undefined,
        new UndoRedoStack()
      );
      estimateViewRecManager.estimateDataAccess = new EstimateDataAccess(
        estimate,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSave,
        ecNotifier
      );
      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;
      subject.viewState.viewRecManager = estimateViewRecManager;

      let trackableChangeAdd = new TrackableChangeAddRecord(estimateItem);
      const spy = jest.spyOn(subject.snackbarService, 'show');
      const error = { estimateId: estimate.id, trackableChanges: [trackableChangeAdd] };
      subject.addNewFailed(estimateItem.id, error);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('queryModifyCells', () => {
    it('should return true and enable state when queryModifyCells is called', () => {
      let state = new CommandState(true);
      expect(subject.queryModifyCells(state)).toBe(true);
      expect(state.isDisabled).toBe(false);
    });
  });

  describe('executeModifyCells', () => {
    it('should open modify cells modal and return true when executed with valid estimate view rec manager', () => {
      let estimate = new Estimate('1', '1');
      const ei = new EstimateItem('eid', '1');
      let modal = { show: () => {}, hide: () => {}, init: (data: any) => {} };
      let modal2 = { show: () => {}, hide: () => {}, init: (data: any) => {} };
      let modifyCellsModalAdapter = new ModalAdapter(ModalAdapterIds.ModifyCells, modal);
      let errorMessageModalAdapter = new ModalAdapter(ModalAdapterIds.SimpleModal, modal2);

      modalAdapters.push(modifyCellsModalAdapter);
      modalAdapters.push(errorMessageModalAdapter);

      subject.undoRedoStack = new UndoRedoStack();
      ei.code = 'code';
      ei.takeoffUnit = 'sqft';
      estimate.estimateItems.add(ei);

      let estimateViewRecManager = new EstimateViewRecManager(
        subject.viewState,
        EstimateItem.typeId,
        translation,
        undefined,
        subject.undoRedoStack
      );
      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;
      subject.viewState.viewRecManager = estimateViewRecManager;
      expect(subject.executeModifyCells()).toBe(true);
    });
  });
});
