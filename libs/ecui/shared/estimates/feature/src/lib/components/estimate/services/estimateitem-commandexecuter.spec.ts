import { TestBed } from '@angular/core/testing';
import { BsComponentModalComponent, ChooseBoxComponent, CommandRouter, CommandState, ModalAdapter, SnackbarService, ViewColumnInfo, ViewInfo, ViewInfoKeys, ViewRow, ViewState } from '@hcworkspace/ecui/ui-common';
import { DataType, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { SelectDialogComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/select-dialog/select-dialog.component';
import { EstimateItemCommandExecuter } from './estimateitem-commandexecuter';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_TRANSPILER } from '@ngneat/transloco';
import { CostCategory, CostLibraryItemService, Item, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { StateService } from "../../../application-services/state.service";
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { of, Subject } from 'rxjs';
import { EstimateItem, EstimateItemGroupRow } from '../../../data/EstimateItem';
import { RepriceMode } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/reprice-mode';
import { RepriceDetails, RepriceEstimateItem } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceEstimateItem';
import { Estimate } from '../../../data/Estimate';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { EstimateDataAccess } from '../../../services/EstimateDataAccess';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { RepriceCostLibraryItem } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceCostLibraryItem';
import { ViewInfoLoader } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info-loader';
import { UserAppSettingManager } from '@hcworkspace/ecui/shared/components';
import { WbsHierarchy as WbsHierarchyVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsItem, WbsType, WbsHierarchy } from '../../../data/wbs-hierarchy-type-item';
import { CostType } from '../../../data/CostType';
import { ChooseCrewResult } from "@hcworkspace/ecui/shared/labor-equip-databases/feature";
import { ChooseCrewComponent } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { EstimateItemCommandNames } from './estimateitem-commandnames';

describe('EstimateItemCommandExecuter', () => {
  let commandRouter = new CommandRouter();
  let subject: EstimateItemCommandExecuter;
  let viewState: ViewState;
  let adapters: ModalAdapter[];
  let undoRedoStack: UndoRedoStack;
  let stateServiceStub : StateService;
  let viewStateSpy;
  let translation: TranslocoService;
  let itemService: CostLibraryItemService;
  let costLibrariesFacadestub : CostLibrariesFacade;
  let ctSvc : CosttypeService;
  let viewInfoLoader: ViewInfoLoader;

  const costLibraryItemServiceStub = <any>{
    uploadImage(formData: FormData) { },
    downloadImage(id: string) { },
    update(id: string, patch: JsonPatch) { return of(undefined) },
    updateItemsByIds() { return of([new Item()]) },
    getItemsByIds() { return of([new ItemDto()]) }
  };

  const costTypeServiceStub = <any>{
    getAllCostTypes() { return of([]) },
  };

  const costLibraryFacadeStub = <any>{
    loadAll() { return of([]) },
  };

  const stateServiceMockStub = <any>{
    get userSettings$() {
      return of({
          addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
          settings: { dontAskClipboardFF: false, Views: {} },
          itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
      });
    },
    saveUserSettings: (value: any) => { },
    updateUserSettings: () => { }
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
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: CosttypeService, useFactory: () => costTypeServiceStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibraryFacadeStub },
        { provide: StateService, useFactory: () => stateServiceMockStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
      ]
    }).compileComponents();
  });

  beforeEach(() => {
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

    itemService = TestBed.inject(CostLibraryItemService);
    ctSvc = TestBed.inject(CosttypeService);
    costLibrariesFacadestub = TestBed.inject(CostLibrariesFacade);
    stateServiceStub = TestBed.inject(StateService);
    viewInfoLoader = new ViewInfoLoader(translation, TestBed.inject(UserAppSettingManager), stateServiceStub);

    subject = new EstimateItemCommandExecuter(commandRouter, viewState, undoRedoStack, snackbarService, translation, viewInfoLoader, adapters, itemService, ctSvc, costLibrariesFacadestub, stateServiceStub);
  });

  it("should create", () => {
    expect(subject).toBeDefined();
  });

  it("should cover command names", () => {
    expect(EstimateItemCommandNames.EstimateItemExplorer).toContain("estimateItem.");
    expect(EstimateItemCommandNames.ChooseBox).toContain("estimateItem.");
    expect(EstimateItemCommandNames.ChooseCrew).toContain("estimateItem.");
    expect(EstimateItemCommandNames.RepriceEstimateItem).toContain("estimateItem.");
    expect(EstimateItemCommandNames.RepriceCostLibraryItem).toContain("estimateItem.");
  });

  it("should query and execute Estimate Item Explorer", () => {
    expect(subject.executeEstimateItemExplorer('test')).toBeFalsy();

    let row = new ViewRow();
    row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
    const spy = spyOn(subject.viewState, 'getActiveRow').and.returnValue(row);
    viewStateSpy = spyOn(subject.viewState, 'getSelection').and.returnValue({ isSingleRowSelection: false, isSingleCell: true } as any);

    let recs = [];
    const mepEst = new MEPEstimateDto();
    const estimate = new Estimate('eid');
    recs.push({ id: '1', name: 'hello5', quantity: 10, unitCost: 5 });

    const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
    vrm.getViewRecs = () => recs;
    vrm.estimateDataAccess = new EstimateDataAccess(mepEst, estimate, undefined, undefined, undefined)
    spyOn(vrm, 'calculateTotalsPage').and.callThrough();

    subject.viewState.viewRecManager = vrm;
    expect(subject.executeEstimateItemExplorer('')).toBeTruthy();

    let hideSpy = spyOn(adapters[0], 'hide');
    let estimateItem = new EstimateItem(new Estimate('1', 'new'), '2');
    estimateItem.description = 'edited';

    adapters[0].confirmClicked(estimateItem);
    adapters[0].cancelClicked();
    expect(hideSpy).toHaveBeenCalled();

    let state = new CommandState(true);
    expect(subject.queryEstimateItemExplorer(state, 2)).toBeTruthy();
    expect(subject.executeEstimateItemExplorer(2)).toBeTruthy();

    row.dataItem = new EstimateItemGroupRow(new Estimate('1', 'est'), '2');
    spy.and.returnValue(row);
    expect(subject.queryEstimateItemExplorer(state, 2)).toBeFalsy();

    row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
    spy.and.returnValue(row);
    const snackbarService = TestBed.inject(SnackbarService);
    adapters = [new ModalAdapter('repriceModal', new BsComponentModalComponent(), new SelectDialogComponent(null))];
    let newSubject = new EstimateItemCommandExecuter(commandRouter, viewState, undoRedoStack, snackbarService, translation, viewInfoLoader, adapters, itemService, ctSvc, costLibrariesFacadestub, stateServiceStub);
    expect(newSubject.executeEstimateItemExplorer(2)).toBeFalsy();
  });

  it("should query and execute Reprice Estimate Item", () => {
    let row = new ViewRow();
    row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
    const selectedRowsSpy = spyOn(subject.viewState, 'getSelectedRows').and.returnValue([row]);
    viewStateSpy = spyOn(subject.viewState, 'getSelection').and.returnValue({ isSingleRowSelection: true, isRowSelection: true } as any);
    let recs = [];
    const mepEst = new MEPEstimateDto();
    const estimate = new Estimate('eid');
    recs.push({ id: '1', name: 'hello5', quantity: 10, unitCost: 5 });
    const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
    vrm.getViewRecs = () => recs;
    vrm.estimateDataAccess = new EstimateDataAccess(mepEst, estimate, undefined, undefined, undefined)
    vrm.calculateTotalsPage = () => { };

    subject.viewState.viewRecManager = vrm;
    const repriceDetails = new RepriceDetails();
    repriceDetails.fieldNames = ['test'];
    repriceDetails.repricedItemIds = ['1','2'];
    repriceDetails.toShowSnackBar = true;
    const estimateItem = new EstimateItem('1', '1');
    estimateItem.id = '1';

    repriceDetails.estimateItems = [estimateItem, new EstimateItem('1', '1')];
    repriceDetails.selectedItemIds = [];

    expect(subject.executeRepriceEstimateItem('')).toBeTruthy();

    let hideSpy = spyOn(adapters[1], 'hide');

    let applyRepricingSpy = spyOn(RepriceEstimateItem.prototype, 'applyRepicing').and.returnValue(of(repriceDetails));
    adapters[1].confirmClicked({ repriceDetails: repriceDetails });
    expect(hideSpy).toHaveBeenCalled();

    repriceDetails.toShowSnackBar = false;
    adapters[1].confirmClicked({ repriceDetails: repriceDetails });

    applyRepricingSpy.and.returnValue(of(undefined));
    adapters[1].confirmClicked({ repriceDetails: repriceDetails });
    
    adapters[1].cancelClicked();
    expect(hideSpy).toHaveBeenCalledTimes(4);

    let state = new CommandState(true);
    expect(subject.queryRepriceEstimateItem(state, 2)).toBeTruthy();
    expect(subject.executeRepriceEstimateItem(2)).toBeTruthy();

    viewStateSpy.and.returnValue({ isSingleRowSelection: false, isRowSelection: true } as any);
    state = new CommandState(true,undefined,true);
    const viewInfo = new ViewInfo();
    viewInfo.key = ViewInfoKeys.TotalsPage;
    subject.viewState.setViewInfo(viewInfo);
    expect(subject.queryRepriceEstimateItem(state, 2)).toBeFalsy();
    expect(viewStateSpy).toHaveBeenCalled();
    expect(state.isHidden).toBeTruthy();
    
    row.dataItem = new EstimateItemGroupRow(new Estimate('1', 'est'), '2');
    selectedRowsSpy.and.returnValue([row]);
    expect(subject.queryRepriceEstimateItem(state, 2)).toBeFalsy();

    viewStateSpy.and.returnValue({ isSingleRowSelection: true, isRowSelection: false } as any);
    expect(subject.queryRepriceEstimateItem(state, 2)).toBeFalsy();

    spyOn(subject,'queryRepriceEstimateItem').and.returnValue(false);
    expect(subject.executeRepriceEstimateItem(2)).toBeFalsy();
  });

  it("should query and execute Reprice CL Item", () => {
    let row = new ViewRow();
    row.dataItem = new EstimateItem(new Estimate('1', 'est'), '2');
    const selectedRowsSpy = spyOn(subject.viewState, 'getSelectedRows').and.returnValue([row]);
    viewStateSpy = spyOn(subject.viewState, 'getSelection').and.returnValue({ isSingleRowSelection: true, isRowSelection: true } as any);
    let recs = [];
    const mepEst = new MEPEstimateDto();
    const estimate = new Estimate('eid');
    recs.push({ id: '1', name: 'hello5', quantity: 10, unitCost: 5 });
    const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
    vrm.getViewRecs = () => recs;
    vrm.estimateDataAccess = new EstimateDataAccess(mepEst, estimate, undefined, undefined, undefined, undefined)
    vrm.calculateTotalsPage = () => { };

    subject.viewState.viewRecManager = vrm;
    const repriceDetails = new RepriceDetails();
    repriceDetails.fieldNames = ['test'];
    repriceDetails.costTypesToAdd = { '1': [] };
    repriceDetails.repricedItemIds = [];
    repriceDetails.selectedItemIds = [];
    repriceDetails.estimateItems = [];

    expect(subject.executeRepriceCostLibraryItem('')).toBeTruthy();

    let hideSpy = spyOn(adapters[1], 'hide');

    let spy = spyOn(RepriceCostLibraryItem.prototype, 'repriceCostLibraryItem').and.callFake(()=>{
      RepriceCostLibraryItem.prototype.getRepricedCLItemsSubject = new Subject<any>();
      RepriceCostLibraryItem.prototype.getRepricedCLItemsSubject.next(repriceDetails);
    });
    //spyOnProperty(RepriceCostLibraryItem.prototype, 'getRepricedCLItemsObservable$').and.returnValue(of(repriceDetails));

    adapters[1].confirmClicked({ repriceDetails: repriceDetails });
    expect(spy).toHaveBeenCalled();
    RepriceCostLibraryItem.prototype.getRepricedCLItemsObservable$ = of(repriceDetails);
    expect(hideSpy).toHaveBeenCalled();

    adapters[1].cancelClicked();
    expect(hideSpy).toHaveBeenCalledTimes(2);

    let state = new CommandState(true);
    expect(subject.queryRepriceCostLibraryItem(state, 2)).toBeTruthy();
    expect(subject.executeRepriceCostLibraryItem(2)).toBeTruthy();

    viewStateSpy.and.returnValue({ isSingleRowSelection: false, isRowSelection: true } as any);
    state = new CommandState(true,undefined,true);
    const viewInfo = new ViewInfo();
    viewInfo.key = ViewInfoKeys.TotalsPage;
    subject.viewState.setViewInfo(viewInfo);
    expect(subject.queryRepriceCostLibraryItem(state, 2)).toBeTruthy();
    expect(viewStateSpy).toHaveBeenCalled();
    expect(state.isHidden).toBeTruthy();

    row.dataItem = new EstimateItemGroupRow(new Estimate('1', 'est'), '2');
    selectedRowsSpy.and.returnValue([row]);
    expect(subject.queryRepriceCostLibraryItem(state, 2)).toBeFalsy();

    viewStateSpy.and.returnValue({ isSingleRowSelection: true, isRowSelection: false } as any);
    expect(subject.queryRepriceCostLibraryItem(state, 2)).toBeFalsy();
    
    spyOn(subject,'queryRepriceCostLibraryItem').and.returnValue(false);
    expect(subject.executeRepriceCostLibraryItem(2)).toBeFalsy();
  });

  it('should set User AppData', () => {
    const spy = spyOn(viewInfoLoader, 'saveRepriceEstimateItemsSelections');
    subject.setUserAppData(['test']);
    expect(spy).toHaveBeenCalled();

    subject.setUserAppData(['new']);
    expect(spy).toHaveBeenCalled();
  });

  it('should get User AppData', () => {
    const spy = spyOnProperty(stateServiceStub, 'userSettings$').and.returnValue(
      of({
          addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
          settings: {
            dontAskClipboardFF: false,
            Views: {
              repriceEstimateItemsSelections: ["id"]
            }
          },
          itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
      })
    );
    const data = { repriceMode: RepriceMode.RepiceCLItemsFromEstimateItems, selectedFields: ["test"] }
    subject.getUserAppData(data);

    spy.and.returnValue(of(undefined));
    subject.getUserAppData(data);

    expect(spy).toHaveBeenCalled();
  })
  it('should hide EstimateItemExplorer in totals view', () => {
      const viewInfo = new ViewInfo();
      viewInfo.key = ViewInfoKeys.TotalsPage;
      const  state = new CommandState(undefined,undefined,true)
      subject.viewState.setViewInfo(viewInfo);
      expect(subject.queryEstimateItemExplorer(state, 2)).toBeFalsy();
      expect(state.isHidden).toBeTruthy();
  });

  it("should query and execute ChooseBox", () => {
    const mepEst = new MEPEstimateDto();
    const estimate = new Estimate('eid');
    const adapter = adapters.find(a =>a.id == "chooseBox");
    let wbsHierarchyVM = WbsHierarchyVM.createSimpleHierarchy("wbstest", 1);
    let wbsHierarchy = new WbsHierarchy(estimate, wbsHierarchyVM.id, wbsHierarchyVM.name, wbsHierarchyVM.code);
    let wbsType = new WbsType(estimate, wbsHierarchyVM.wbsTypes[0].id, wbsHierarchyVM.wbsTypes[0].name, wbsHierarchyVM.wbsTypes[0].code);
    wbsType.wbsHierarchy = wbsHierarchy;
    wbsHierarchy.wbsTypes = [wbsType];
    let wbsItem = new WbsItem(estimate, "wbsitemId1", "code1", "name1", wbsType)
    wbsType.wbsItems.add(wbsItem);

    let row = new ViewRow();
    let estimateItem = new EstimateItem(estimate, '2');
    estimateItem.assignWbsItemByWbsTypeCode(wbsType.code, wbsItem);
    let columnInfoChooseable = new ViewColumnInfo(EstimateItem.composeWbsItemFieldName(wbsType, "name"), "test Code", DataType.String);
    let columnInfo = new ViewColumnInfo("description", "test Code", DataType.String);

    estimate.wbsItems.add(wbsItem);
    estimate.wbsTypes.add(wbsType);    
    estimate.estimateItems.add(estimateItem);

    row.dataItem = estimateItem;
    let rowAndCol = {row: row, columnInfo: columnInfo};
    const spy = spyOn(subject.viewState, 'getFocusCellData').and.returnValue(rowAndCol);
    viewStateSpy = spyOn(subject.viewState, 'getSelection').and.returnValue({ isSingleRowSelection: false, isSingleCell: true } as any);

    let recs = [];
    recs.push(estimateItem);

    const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
    vrm.estimate = estimate;
    vrm.getViewRecs = () => recs;
    vrm.estimateDataAccess = new EstimateDataAccess(mepEst, estimate, undefined, undefined, undefined)
    spyOn(vrm, 'calculateTotalsPage').and.callThrough();

    subject.viewState.viewRecManager = vrm;

    let state = new CommandState(true);
    expect(subject.queryChooseBox(state)).toBeFalsy();
    rowAndCol.columnInfo = columnInfoChooseable;
    expect(subject.queryChooseBox(state)).toBeTruthy();

    expect(subject.executeChooseBox()).toBeTruthy();

    let hideSpy = spyOn(adapter, 'hide');
    adapter.confirmClicked();
    expect(hideSpy).toHaveBeenCalled();
    adapter.cancelClicked();
    expect(hideSpy).toHaveBeenCalledTimes(2);

  });

  it("should query and execute ChooseCrew", () => {
    const mepEst = new MEPEstimateDto();
    const estimate = new Estimate('eid');
    const adapter = adapters.find(a =>a.id == "chooseCrew");
    let costType = new CostType(estimate, "costtypeId1", "Labor", "labor");
    costType.costCategory = CostCategory.Labor;
    estimate.costTypes.add(costType);
    let row = new ViewRow();
    let estimateItem = new EstimateItem(estimate, '2');
    let costItem = estimateItem.createCostItem(costType);
    let columnInfoChooseable = new ViewColumnInfo(EstimateItem.composeCostItemFieldName(costType, "labEqCrewName"), "test Code", DataType.String);
    let columnInfo = new ViewColumnInfo("description", "test Code", DataType.String);

    estimate.estimateItems.add(estimateItem);

    row.dataItem = estimateItem;
    let rowAndCol = {row: row, columnInfo: columnInfo};
    const spy = spyOn(subject.viewState, 'getFocusCellData').and.returnValue(rowAndCol);
    viewStateSpy = spyOn(subject.viewState, 'getSelection').and.returnValue({ isSingleRowSelection: false, isSingleCell: true } as any);

    let recs = [];
    recs.push(estimateItem);

    const vrm = new EstimateViewRecManager(viewState, '1', translation, undefined, undoRedoStack);
    vrm.estimate = estimate;
    vrm.getViewRecs = () => recs;
    vrm.estimateDataAccess = new EstimateDataAccess(mepEst, estimate, undefined, undefined, undefined)
    spyOn(vrm, 'calculateTotalsPage').and.callThrough();

    subject.viewState.viewRecManager = vrm;

    let state = new CommandState(true);
    expect(subject.queryChooseCrew(state)).toBeFalsy();
    rowAndCol.columnInfo = columnInfoChooseable;
    expect(subject.queryChooseCrew(state)).toBeTruthy();

    expect(subject.executeChooseCrew()).toBeTruthy();

    let hideSpy = spyOn(adapter, 'hide');
    let result = {} as ChooseCrewResult;
    adapter.confirmClicked(result);
    expect(hideSpy).toHaveBeenCalled();
    adapter.cancelClicked();
    expect(hideSpy).toHaveBeenCalledTimes(2);

  });
});