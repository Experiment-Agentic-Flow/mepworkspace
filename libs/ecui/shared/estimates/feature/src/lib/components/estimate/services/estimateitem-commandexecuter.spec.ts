import { TestBed } from '@angular/core/testing';
import {
  BsComponentModalComponent,
  ChooseBoxComponent,
  CommandRouter,
  CommandState,
  ModalAdapter,
  SnackbarService,
  ViewColumnInfo,
  ViewInfo,
  ViewInfoKeys,
  ViewRow,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { JsonPatchItem, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { SelectDialogComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { EstimateItemCommandExecuter } from './estimateitem-commandexecuter';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { CostLibrary, CostLibraryItemService, Item, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { StateService } from '../../../application-services/state.service';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { of, ReplaySubject, throwError } from 'rxjs';
import { EstimateItem, EstimateItemGroupRow } from '../../../data/estimate-item';
import { RepriceEstimateItem } from '../../reprice/helpers/reprice-estimate-item';
import { RepriceDetails } from '../../reprice/helpers/reprice-details';
import { Estimate } from '../../../data/estimate';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { EstimateDataAccess } from '../../../services/estimate-data-access';
import { EstimateChangeNotifier } from '../../../services/estimate-change-notifier.service';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { WbsHierarchy as WbsHierarchyVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsItem, WbsType, WbsHierarchy } from '../../../data/wbs-hierarchy-type-item';
import { CostType } from '../../../data/cost-type';
import { ChooseCrewResult } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ChooseCrewComponent } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { EstimateItemCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { EstimateCommandSpinnerController } from '../estimate-command-spinner-controller';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { TakeoffCalculatorService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';

describe('EstimateItemCommandExecuter', () => {
  let commandRouter: CommandRouter;
  let subject: EstimateItemCommandExecuter;
  let viewState: ViewState;
  let adapters: ModalAdapter[];
  let undoRedoStack: UndoRedoStack;
  let viewStateSpy;
  let translation: TranslocoService;
  let itemService: CostLibraryItemService;
  let costLibraries: CostLibrary[] = [{ id: 'id', name: 'Cost Library', isOnline: true }];

  const esSvc = <any>{
    update: (value: MEPEstimateDto) => of(value),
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
  };
  const ecNotifier = new EstimateChangeNotifier();

  const costLibraryItemServiceStub = <any>{
    uploadImage(formData: FormData) {},
    downloadImage(id: string) {},
    update(id: string, patch: JsonPatch) {
      return of(undefined);
    },
    getItemsByIds() {
      return of([new ItemDto()]);
    },
  };

  const stateServiceMockStub = <any>{
    get userSettings$() {
      return of({
        addItemsToEstimateBrowser: {
          selectedCostLibraryId: '1',
          selectedCostCenterId: '1',
          selectedWbsHierarchyId: '1',
        },
        application: { dontAskClipboardFireFox: false },
        views: { pinnedViews: [], userViews: [], defaultViewId: '' },
        itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
      });
    },
    saveUserSettings: (value: any) => {},
    updateUserSettings: () => {},
  };

  const userAppSettingManagerStub = <any>{
    getSettingByKeys(key) {
      return of();
    },

    setSettingByKeys(value, key) {},

    getSettings() {
      return of({});
    },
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
      providers: [
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: StateService, useFactory: () => stateServiceMockStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    commandRouter = new CommandRouter();
    translation = TestBed.inject(TranslocoService);

    viewState = new ViewState();
    //viewState.initialize(new FlexGridUpdatableWrapper(new FlexGrid(null), new ViewState()));
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    adapters = [
      new ModalAdapter('estimateItemExplorer', new BsComponentModalComponent(), new SelectDialogComponent(null)),
      new ModalAdapter('repriceModal', new BsComponentModalComponent(), new SelectDialogComponent(null)),
      new ModalAdapter('chooseBox', new BsComponentModalComponent(), new ChooseBoxComponent()),
      new ModalAdapter('chooseCrew', new BsComponentModalComponent(), new ChooseCrewComponent(translation)),
    ];
    undoRedoStack = new UndoRedoStack();
    const snackbarService = TestBed.inject(SnackbarService);
    const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);

    itemService = TestBed.inject(CostLibraryItemService);

    TestBed.runInInjectionContext(() => {
      subject = new EstimateItemCommandExecuter(
        commandRouter,
        viewState,
        undoRedoStack,
        snackbarService,
        takeoffCalculatorService,
        translation,
        adapters,
        userAppSettingManagerStub,
        itemService,
        costLibraries
      );
    });
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('general', () => {
    it('should cover command names', () => {
      // COVERAGE_ONLY
      expect(EstimateItemCommandNames.EstimateItemExplorer).toContain('estimateItem.');
      expect(EstimateItemCommandNames.ChooseBox).toContain('estimateItem.');
      expect(EstimateItemCommandNames.ChooseCrew).toContain('estimateItem.');
      expect(EstimateItemCommandNames.RepriceEstimateItem).toContain('estimateItem.');
      expect(EstimateItemCommandNames.RepriceCostLibraryItem).toContain('estimateItem.');
      expect(EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements).toContain('estimateItem.');
    });
  });

  describe('executeEstimateItemExplorer', () => {
    it('should open estimate item explorer modal and return true when valid estimate item row is selected', () => {
      expect(subject.executeEstimateItemExplorer('test')).toBeFalsy();

      let row = new ViewRow();
      row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      const spy = jest.spyOn(subject.viewState, 'getActiveRow').mockReturnValue(row);
      viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: false, isSingleCell: true } as any);

      let recs = [];
      const estimate = new Estimate('eid');
      recs.push({ id: '1', name: 'hello5', quantity: 10, unitCost: 5 });

      const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
      vrm.getViewRecs = () => recs;
      vrm.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      jest.spyOn(vrm, 'calculateTotalsPage');

      subject.viewState.viewRecManager = vrm;
      expect(subject.executeEstimateItemExplorer('')).toBeTruthy();

      let hideSpy = jest.spyOn(adapters[0], 'hide');
      let estimateItem = new EstimateItem(new Estimate('1', 'new'), '2');
      estimateItem.description = 'edited';

      adapters[0].confirmClicked(estimateItem);
      adapters[0].cancelClicked();
      expect(hideSpy).toHaveBeenCalled();

      let state = new CommandState(true);
      expect(subject.queryEstimateItemExplorer(state, 2)).toBeTruthy();
      expect(subject.executeEstimateItemExplorer(2)).toBeTruthy();

      row.dataItem = new EstimateItemGroupRow(new Estimate('1', 'est'), '2');
      spy.mockReturnValue(row);
      expect(subject.queryEstimateItemExplorer(state, 2)).toBeFalsy();

      row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
      spy.mockReturnValue(row);
      const snackbarService = TestBed.inject(SnackbarService);
      const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
      adapters = [new ModalAdapter('repriceModal', new BsComponentModalComponent(), new SelectDialogComponent(null))];
      let newSubject: EstimateItemCommandExecuter;
      TestBed.runInInjectionContext(() => {
        newSubject = new EstimateItemCommandExecuter(
          commandRouter,
          viewState,
          undoRedoStack,
          snackbarService,
          takeoffCalculatorService,
          translation,
          adapters,
          userAppSettingManagerStub,
          itemService,
          costLibraries
        );
      });

      expect(newSubject.executeEstimateItemExplorer(2)).toBeFalsy();
    });

    describe('queryEstimateItemExplorer', () => {
      it('should hide EstimateItemExplorer when in totals page view', () => {
        const viewInfo = new ViewInfo();
        viewInfo.key = ViewInfoKeys.TotalsPage;
        const state = new CommandState(undefined, undefined, true);
        subject.viewState.setViewInfo(viewInfo);
        expect(subject.queryEstimateItemExplorer(state, 2)).toBeFalsy();
        expect(state.isHidden).toBeTruthy();
      });
    });

    describe('executeRepriceEstimateItem', () => {
      it('should open reprice modal and return true when valid estimate item row is selected', () => {
        let row = new ViewRow();
        row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
        const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row]);
        viewStateSpy = jest
          .spyOn(subject.viewState, 'getSelection')
          .mockReturnValue({ isSingleRowSelection: true, isRowSelection: true } as any);
        let recs = [];
        const estimate = new Estimate('eid');
        recs.push({ id: '1', name: 'hello5', quantity: 10, unitCost: 5 });
        const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
        vrm.getViewRecs = () => recs;
        vrm.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        vrm.calculateTotalsPage = () => {};

        subject.viewState.viewRecManager = vrm;
        const repriceDetails = new RepriceDetails();
        repriceDetails.fieldNames = ['test'];
        repriceDetails.repricedItemIds = ['1', '2'];
        repriceDetails.toShowSnackBar = true;
        const estimateItem = new EstimateItem('1', '1');
        estimateItem.id = '1';

        repriceDetails.estimateItems = [estimateItem, new EstimateItem('1', '1')];
        repriceDetails.selectedItemIds = [];

        expect(subject.executeRepriceEstimateItem('')).toBeTruthy();

        let hideSpy = jest.spyOn(adapters[1], 'hide');

        subject.getRepricedEstItemsSubject = new ReplaySubject<RepriceDetails>(1);
        jest.spyOn(subject.getRepricedEstItemsSubject, 'asObservable').mockReturnValue(of(repriceDetails));

        adapters[1].confirmClicked({ repriceDetails: repriceDetails });
        expect(hideSpy).toHaveBeenCalled();

        repriceDetails.toShowSnackBar = false;
        adapters[1].confirmClicked({ repriceDetails: repriceDetails });

        adapters[1].cancelClicked();
        expect(hideSpy).toHaveBeenCalledTimes(3);

        let state = new CommandState(true);
        expect(subject.queryRepriceEstimateItem(state, 2)).toBeTruthy();
        expect(subject.executeRepriceEstimateItem(2)).toBeTruthy();

        viewStateSpy.mockReturnValue({ isSingleRowSelection: false, isRowSelection: true } as any);
        state = new CommandState(true, undefined, true);
        const viewInfo = new ViewInfo();
        viewInfo.key = ViewInfoKeys.TotalsPage;
        subject.viewState.setViewInfo(viewInfo);
        expect(subject.queryRepriceEstimateItem(state, 2)).toBeFalsy();
        expect(viewStateSpy).toHaveBeenCalled();
        expect(state.isHidden).toBeTruthy();

        row.dataItem = new EstimateItemGroupRow(new Estimate('1', 'est'), '2');
        selectedRowsSpy.mockReturnValue([row]);
        expect(subject.queryRepriceEstimateItem(state, 2)).toBeFalsy();

        viewStateSpy.mockReturnValue({ isSingleRowSelection: true, isRowSelection: false } as any);
        expect(subject.executeRepriceEstimateItem(2)).toBeFalsy();
      });
    });

    describe('executeRepriceCostLibraryItem', () => {
      it('should open cost library reprice modal and return true when valid estimate item row is selected', () => {
        let row = new ViewRow();
        row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
        const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row]);
        viewStateSpy = jest
          .spyOn(subject.viewState, 'getSelection')
          .mockReturnValue({ isSingleRowSelection: true, isRowSelection: true } as any);
        let recs = [];
        const estimate = new Estimate('eid');
        recs.push({ id: '1', name: 'hello5', quantity: 10, unitCost: 5 });
        const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
        vrm.estimate = estimate;
        vrm.getViewRecs = () => recs;
        vrm.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
        vrm.calculateTotalsPage = () => {};

        subject.viewState.viewRecManager = vrm;
        const repriceDetails = new RepriceDetails();
        repriceDetails.fieldNames = ['test'];
        repriceDetails.costTypesToAdd = { '1': new JsonPatch() };
        repriceDetails.repricedItemIds = [];
        repriceDetails.selectedItemIds = [];
        repriceDetails.estimateItems = [];

        expect(subject.executeRepriceCostLibraryItem('')).toBeTruthy();

        let hideSpy = jest.spyOn(adapters[1], 'hide');

        subject.getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
        jest.spyOn(subject.getRepricedCLItemsSubject, 'asObservable').mockReturnValue(of(repriceDetails));

        adapters[1].confirmClicked({ repriceDetails: repriceDetails });

        expect(hideSpy).toHaveBeenCalled();

        adapters[1].cancelClicked();

        expect(hideSpy).toHaveBeenCalledTimes(2);

        let state = new CommandState(true);
        expect(subject.queryRepriceCostLibraryItem(state, 2)).toBeTruthy();
        expect(subject.executeRepriceCostLibraryItem(2)).toBeTruthy();

        viewStateSpy.mockReturnValue({ isSingleRowSelection: false, isRowSelection: true } as any);
        state = new CommandState(true, undefined, true);
        const viewInfo = new ViewInfo();
        viewInfo.key = ViewInfoKeys.TotalsPage;
        subject.viewState.setViewInfo(viewInfo);
        expect(subject.queryRepriceCostLibraryItem(state, 2)).toBeTruthy();
        expect(viewStateSpy).toHaveBeenCalled();
        expect(state.isHidden).toBeTruthy();

        row.dataItem = new EstimateItemGroupRow(new Estimate('1', 'est'), '2');
        selectedRowsSpy.mockReturnValue([row]);
        expect(subject.queryRepriceCostLibraryItem(state, 2)).toBeFalsy();

        viewStateSpy.mockReturnValue({ isSingleRowSelection: true, isRowSelection: false } as any);
        expect(subject.executeRepriceCostLibraryItem(2)).toBeFalsy();
      });
    });
  });

  describe('queryUpdateEstimateItemsFromLinkedMeasurements', () => {
    it('should return true when a single estimate item row is selected and is not a linked measurement', () => {
      let row = new ViewRow();
      const estimateItem = new EstimateItem(new Estimate('1', 'est'), '2');
      row.dataItem = estimateItem;
      const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row]);
      viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: true, isRowSelection: true } as any);
      const state = new CommandState(undefined, undefined, true);

      expect(subject.queryUpdateEstimateItemsFromLinkedMeasurements(state, '')).toBe(true);
      expect(selectedRowsSpy).toHaveBeenCalled();
      expect(viewStateSpy).toHaveBeenCalled();
    });
  });

  describe('executeUpdateEstimateItemsFromLinkedMeasurements', () => {
    it('should return false when no linked measurements exist', () => {
      let row = new ViewRow();
      const estimateItem = new EstimateItem(new Estimate('1', 'est'), '2');
      row.dataItem = estimateItem;
      const selectedRowsSpy = jest.spyOn(subject.viewState, 'getSelectedRows').mockReturnValue([row]);
      viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: true, isRowSelection: true } as any);

      // No linked measurements, so it will return early. It would fail otherwise since the full dependencies are not provided
      expect(
        subject.executeUpdateEstimateItemsFromLinkedMeasurements({
          spinnerController: new EstimateCommandSpinnerController(),
        })
      ).toBe(false);
      expect(selectedRowsSpy).toHaveBeenCalled();
      expect(viewStateSpy).toHaveBeenCalled();
    });
  });

  describe('getUserSettingsRepriceFields', () => {
    it('should return reprice fields from user settings when fields exist', () => {
      let selectedFields: string[] = ['hello'];
      const spy = jest.spyOn(userAppSettingManagerStub, 'getSettingByKeys').mockReturnValue(of(selectedFields));

      let result: string[];
      subject.getUserSettingsRepriceFields().subscribe((fields) => {
        result = fields;
      });

      expect(spy).toHaveBeenCalledWith('reprice', 'selectedEstimateItemFieldNames');
      expect(result.length).toBe(selectedFields.length);
      expect(result[0]).toBe('hello');
    });

    it('should return empty array when user settings reprice fields are undefined', () => {
      let selectedFields: string[] = undefined;
      const spy = jest.spyOn(userAppSettingManagerStub, 'getSettingByKeys').mockReturnValue(of(selectedFields));

      let result: string[];
      subject.getUserSettingsRepriceFields().subscribe((fields) => {
        result = fields;
      });

      expect(spy).toHaveBeenCalledWith('reprice', 'selectedEstimateItemFieldNames');
      expect(result.length).toBe(0);
    });
  });

  describe('saveUserSettingsRepriceFields', () => {
    it('should save repricing fields when fields are provided', () => {
      let selectedFields: string[] = ['hello'];
      const spy = jest.spyOn(userAppSettingManagerStub, 'setSettingByKeys');

      subject.saveUserSettingsRepriceFields(selectedFields);

      expect(spy).toHaveBeenCalledWith(['hello'], 'reprice', 'selectedEstimateItemFieldNames');
    });
  });

  describe('executeChooseBox', () => {
    it('should open choose box modal and return true when chooseable wbs column is selected', () => {
      const estimate = new Estimate('eid');
      const adapter = adapters.find((a) => a.id == 'chooseBox');
      let wbsHierarchyVM = WbsHierarchyVM.createSimpleHierarchy('wbstest', 1);
      let wbsHierarchy = new WbsHierarchy(estimate, wbsHierarchyVM.id, wbsHierarchyVM.name, wbsHierarchyVM.code);
      let wbsType = new WbsType(
        estimate,
        wbsHierarchyVM.wbsTypes[0].id,
        wbsHierarchyVM.wbsTypes[0].name,
        wbsHierarchyVM.wbsTypes[0].code
      );
      wbsType.wbsHierarchy = wbsHierarchy;
      wbsHierarchy.wbsTypes = [wbsType];
      let wbsItem = new WbsItem(estimate, 'wbsitemId1', 'code1', 'name1', wbsType);
      wbsType.wbsItems.add(wbsItem);

      let row = new ViewRow();
      let estimateItem = new EstimateItem(estimate, '2');
      estimateItem.assignWbsItemByWbsTypeCode(wbsType.code, wbsItem);
      let columnInfoChooseable = new ViewColumnInfo(
        EstimateItem.composeWbsItemFieldName(wbsType, 'name'),
        'test Code',
        DataType.String
      );
      let columnInfo = new ViewColumnInfo('description', 'test Code', DataType.String);

      estimate.wbsItems.add(wbsItem);
      estimate.wbsTypes.add(wbsType);
      estimate.estimateItems.add(estimateItem);

      row.dataItem = estimateItem;
      let rowAndCol = { row: row, columnInfo: columnInfo };
      const spy = jest.spyOn(subject.viewState, 'getFocusCellData').mockReturnValue(rowAndCol);
      viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: false, isSingleCell: true } as any);

      let recs = [];
      recs.push(estimateItem);

      const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
      vrm.estimate = estimate;
      vrm.getViewRecs = () => recs;
      vrm.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      jest.spyOn(vrm, 'calculateTotalsPage');

      subject.viewState.viewRecManager = vrm;

      let state = new CommandState(true);
      expect(subject.queryChooseBox(state)).toBeFalsy();
      rowAndCol.columnInfo = columnInfoChooseable;
      expect(subject.queryChooseBox(state)).toBeTruthy();

      expect(subject.executeChooseBox()).toBeTruthy();

      let hideSpy = jest.spyOn(adapter, 'hide');
      adapter.confirmClicked();
      expect(hideSpy).toHaveBeenCalled();
      adapter.cancelClicked();
      expect(hideSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('executeChooseCrew', () => {
    it('should open choose crew modal and return true when labor cost item column is selected', () => {
      const estimate = new Estimate('eid');
      const adapter = adapters.find((a) => a.id == 'chooseCrew');
      let costType = new CostType(estimate, 'costtypeId1', 'Labor', 'labor');
      costType.costCategory = CostCategory.Labor;
      estimate.costTypes.add(costType);
      let row = new ViewRow();
      let estimateItem = new EstimateItem(estimate, '2');
      let costItem = estimateItem.createCostItem(costType);
      let columnInfoChooseable = new ViewColumnInfo(
        EstimateItem.composeCostItemFieldName(costType, 'nameFromCode'),
        'test Code',
        DataType.String
      );
      let columnInfo = new ViewColumnInfo('description', 'test Code', DataType.String);

      estimate.estimateItems.add(estimateItem);

      row.dataItem = estimateItem;
      let rowAndCol = { row: row, columnInfo: columnInfo };
      const spy = jest.spyOn(subject.viewState, 'getFocusCellData').mockReturnValue(rowAndCol);
      viewStateSpy = jest
        .spyOn(subject.viewState, 'getSelection')
        .mockReturnValue({ isSingleRowSelection: false, isSingleCell: true } as any);

      let recs = [];
      recs.push(estimateItem);

      const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
      vrm.estimate = estimate;
      vrm.getViewRecs = () => recs;
      vrm.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      jest.spyOn(vrm, 'calculateTotalsPage');

      subject.viewState.viewRecManager = vrm;

      let state = new CommandState(true);
      expect(subject.queryChooseCrew(state)).toBeFalsy();
      rowAndCol.columnInfo = columnInfoChooseable;
      expect(subject.queryChooseCrew(state)).toBeTruthy();

      expect(subject.executeChooseCrew()).toBeTruthy();

      let hideSpy = jest.spyOn(adapter, 'hide');
      let result = {} as ChooseCrewResult;
      adapter.confirmClicked(result);
      expect(hideSpy).toHaveBeenCalled();
      adapter.cancelClicked();
      expect(hideSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('costLibraryItemsBatchUpdate', () => {
    let itemServiceSpy: jest.Mocked<CostLibraryItemService>;
    let snackbarServiceSpy: jest.Mocked<SnackbarService>;
    let translateSpy;

    beforeEach(() => {
      itemServiceSpy = { patchItems: jest.fn() } as any;
      snackbarServiceSpy = { show: jest.fn() } as any;
      translateSpy = jest.spyOn(translation, 'translate');

      subject['_itemService'] = itemServiceSpy;
      subject['snackbarService'] = snackbarServiceSpy;
    });

    it('should handle successful update with both itemsWithCostItemsToAdd and itemsToUpdate', () => {
      // Arrange
      const itemsWithCostItemsToAddItems = { item1: [] as JsonPatchItem[] };
      const itemsToUpdateItems = { item1: [] as JsonPatchItem[] };
      const itemsWithCostItemsToAdd = { item1: new JsonPatch() };
      const itemsToUpdate = { item1: new JsonPatch() };
      itemServiceSpy.patchItems
        .mockReturnValueOnce(
          of([{ chunkSize: 1, chunkIndex: 0, patches: itemsWithCostItemsToAddItems, errorMessage: null }])
        ) // First call for itemsWithCostItemsToAdd
        .mockReturnValueOnce(of([{ chunkSize: 1, chunkIndex: 0, patches: itemsToUpdateItems, errorMessage: null }])); // Second call for itemsToUpdate

      // Act
      subject.costLibraryItemsBatchUpdate(itemsWithCostItemsToAdd, itemsToUpdate, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsWithCostItemsToAdd);
      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsToUpdate);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsUpdated',
        expect.objectContaining({ changedCount: 5, selectedCount: 10 })
      );
    });

    it('should handle successful update with only itemsWithCostItemsToAdd', () => {
      // Arrange
      const itemsWithCostItemsToAddItems = { item1: [] as JsonPatchItem[] };
      const itemsWithCostItemsToAdd = { item1: new JsonPatch() };
      itemServiceSpy.patchItems.mockReturnValue(
        of([{ chunkSize: 1, chunkIndex: 0, patches: itemsWithCostItemsToAddItems, errorMessage: null }])
      );

      // Act
      subject.costLibraryItemsBatchUpdate(itemsWithCostItemsToAdd, null, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsWithCostItemsToAdd);
      expect(itemServiceSpy.patchItems).toHaveBeenCalledTimes(1);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsUpdated',
        expect.objectContaining({ changedCount: 5, selectedCount: 10 })
      );
    });

    it('should handle successful update with only itemsToUpdate', () => {
      // Arrange
      const itemsToUpdateItems = { item1: [] as JsonPatchItem[] };
      const itemsToUpdate = { item1: new JsonPatch() };
      itemServiceSpy.patchItems.mockReturnValue(
        of([{ chunkSize: 1, chunkIndex: 0, patches: itemsToUpdateItems, errorMessage: null }])
      );

      // Act
      subject.costLibraryItemsBatchUpdate(null, itemsToUpdate, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsToUpdate);
      expect(itemServiceSpy.patchItems).toHaveBeenCalledTimes(1);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsUpdated',
        expect.objectContaining({ changedCount: 5, selectedCount: 10 })
      );
    });

    it('should handle no patches to apply', () => {
      // Act
      subject.costLibraryItemsBatchUpdate(null, null, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).not.toHaveBeenCalled();
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsUpdated',
        expect.objectContaining({ changedCount: 5, selectedCount: 10 })
      );
    });

    it('should handle partial failures in itemsWithCostItemsToAdd patch', () => {
      // Arrange
      const itemsWithCostItemsToAddItems = { item1: [] as JsonPatchItem[] };
      const itemsWithCostItemsToAdd = { item1: new JsonPatch() };
      const itemsToUpdate = { item1: new JsonPatch() };
      itemServiceSpy.patchItems.mockReturnValue(
        of([
          {
            chunkSize: 1,
            chunkIndex: 0,
            patches: itemsWithCostItemsToAddItems,
            errorMessage: 'Error updating cost types',
          },
          { chunkSize: 1, chunkIndex: 1, patches: itemsWithCostItemsToAddItems, errorMessage: null },
        ])
      );

      // Act & Assert
      subject.costLibraryItemsBatchUpdate(itemsWithCostItemsToAdd, itemsToUpdate, 5, 10, true);

      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsWithCostItemsToAdd);
      expect(itemServiceSpy.patchItems).toHaveBeenCalledTimes(1); // Should not call for itemsToUpdate
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsBatchUpdateFirstRequestPartialFailure',
        expect.any(Object)
      );
    });

    it('should handle partial failures in itemsToUpdate patch with cost types updated', () => {
      // Arrange
      const itemsWithCostItemsToAddItems = { item1: [] as JsonPatchItem[] };
      const itemsToUpdateItems = { item1: [] as JsonPatchItem[] };
      const itemsWithCostItemsToAdd = { item1: new JsonPatch() };
      const itemsToUpdate = { item1: new JsonPatch(), item2: new JsonPatch() };

      itemServiceSpy.patchItems
        .mockReturnValueOnce(
          of([{ chunkSize: 1, chunkIndex: 0, patches: itemsWithCostItemsToAddItems, errorMessage: null }])
        ) // First call for itemsWithCostItemsToAdd
        .mockReturnValueOnce(
          of([
            { chunkSize: 1, chunkIndex: 0, patches: itemsToUpdateItems, errorMessage: null },
            { chunkSize: 1, chunkIndex: 1, patches: itemsToUpdateItems, errorMessage: 'Failed to update item2' },
          ])
        ); // Second call for itemsToUpdate with partial failure

      // Act
      subject.costLibraryItemsBatchUpdate(itemsWithCostItemsToAdd, itemsToUpdate, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsWithCostItemsToAdd);
      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsToUpdate);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsBatchUpdateSecondRequestFailure',
        expect.any(Object)
      );
    });

    it('should handle partial failures in itemsToUpdate patch with no cost types updated', () => {
      // Arrange
      const itemsToUpdateItems = { item1: [] as JsonPatchItem[], item2: [] as JsonPatchItem[] };
      const itemsToUpdate = { item1: new JsonPatch(), item2: new JsonPatch() };

      itemServiceSpy.patchItems.mockReturnValueOnce(
        of([
          { chunkSize: 1, chunkIndex: 0, patches: itemsToUpdateItems, errorMessage: null },
          { chunkSize: 1, chunkIndex: 1, patches: itemsToUpdateItems, errorMessage: 'Failed to update item2' },
        ])
      ); // Second call for itemsToUpdate with partial failure

      // Act
      subject.costLibraryItemsBatchUpdate(null, itemsToUpdate, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledWith(itemsToUpdate);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsBatchUpdateFirstRequestPartialFailure',
        expect.any(Object)
      );
    });

    it('should not display snackbar when showSnackBar is false', () => {
      // Arrange
      const itemsWithCostItemsToAddItems = { item1: [] as JsonPatchItem[] };
      const itemsWithCostItemsToAdd = { item1: new JsonPatch() };
      itemServiceSpy.patchItems.mockReturnValue(
        of([{ chunkSize: 1, chunkIndex: 0, patches: itemsWithCostItemsToAddItems, errorMessage: null }])
      );

      // Act
      subject.costLibraryItemsBatchUpdate(itemsWithCostItemsToAdd, null, 5, 10, false);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalled();
      expect(snackbarServiceSpy.show).not.toHaveBeenCalled();
    });

    it('should handle observable error in itemsWithCostItemsToAdd patch', () => {
      // Arrange
      const itemsWithCostItemsToAdd = { item1: new JsonPatch() };
      itemServiceSpy.patchItems.mockReturnValue(throwError(() => new Error('Service error message')));

      // Act
      subject.costLibraryItemsBatchUpdate(itemsWithCostItemsToAdd, null, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledTimes(1);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsBatchUpdateCompleteFailure',
        expect.any(Object)
      );
    });

    it('should handle observable error in itemsToUpdate patch with no costItems', () => {
      // Arrange
      const itemsToUpdate = { item1: new JsonPatch() };
      itemServiceSpy.patchItems.mockReturnValue(throwError(() => new Error('Service error message')));

      // Act
      subject.costLibraryItemsBatchUpdate(null, itemsToUpdate, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledTimes(1);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsBatchUpdateCompleteFailure',
        expect.any(Object)
      );
    });

    it('should handle observable error in itemsToUpdate patch with successfull costItems update', () => {
      // Arrange
      const itemsWithCostItemsToAddItems = { item1: [] as JsonPatchItem[] };
      const itemsWithCostItemsToAdd = { item1: new JsonPatch() };
      const itemsToUpdate = { item1: new JsonPatch() };
      itemServiceSpy.patchItems
        .mockReturnValueOnce(
          of([{ chunkSize: 1, chunkIndex: 0, patches: itemsWithCostItemsToAddItems, errorMessage: null }])
        )
        .mockReturnValueOnce(throwError(() => new Error('Service error message')));

      // Act
      subject.costLibraryItemsBatchUpdate(itemsWithCostItemsToAdd, itemsToUpdate, 5, 10, true);

      // Assert
      expect(itemServiceSpy.patchItems).toHaveBeenCalledTimes(2);
      expect(snackbarServiceSpy.show).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith(
        'estimates.snackbar.costLibraryItemsBatchUpdateFirstRequestPartialFailure',
        expect.any(Object)
      );
    });
  });
});
