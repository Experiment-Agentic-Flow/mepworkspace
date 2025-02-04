import { TestBed } from '@angular/core/testing';
import { BsComponentModalComponent, CommandState, ModalAdapter, SnackbarService, ViewColumnInfo, ViewInfo, ViewInfoKeys, ViewRow, ViewState } from '@hcworkspace/ecui/ui-common';
import { DataType, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { SelectDialogComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/select-dialog/select-dialog.component';
import { EstimateItemCommandExecuter } from './estimateitem-commandexecuter';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_TRANSPILER } from '@ngneat/transloco';
import { CostLibraryItemService, Item, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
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

describe('EstimateItemCommandExecuter', () => {
  let subject: EstimateItemCommandExecuter;
  let viewState: ViewState;
  let adapter: ModalAdapter[];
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
    viewState = new ViewState();
    //viewState.initialize(new FlexGridUpdatableWrapper(new FlexGrid(null), new ViewState()));
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    adapter = [new ModalAdapter('estimateItemExplorer', new BsComponentModalComponent(), new SelectDialogComponent(null)),
    new ModalAdapter('repriceModal', new BsComponentModalComponent(), new SelectDialogComponent(null))];
    undoRedoStack = new UndoRedoStack();
    const snackbarService = TestBed.inject(SnackbarService);
    translation = TestBed.inject(TranslocoService);
    itemService = TestBed.inject(CostLibraryItemService);
    ctSvc = TestBed.inject(CosttypeService);
    costLibrariesFacadestub = TestBed.inject(CostLibrariesFacade);
    stateServiceStub = TestBed.inject(StateService);
    viewInfoLoader = new ViewInfoLoader(translation, TestBed.inject(UserAppSettingManager), stateServiceStub);

    subject = new EstimateItemCommandExecuter(viewState, undoRedoStack, snackbarService, translation, viewInfoLoader, adapter, itemService, ctSvc, costLibrariesFacadestub, stateServiceStub);
  });

  it("should create", () => {
    expect(subject).toBeDefined();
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

    let hideSpy = spyOn(adapter[0], 'hide');
    let estimateItem = new EstimateItem(new Estimate('1', 'new'), '2');
    estimateItem.description = 'edited';

    adapter[0].confirmClicked(estimateItem);
    adapter[0].cancelClicked();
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
    adapter = [new ModalAdapter('repriceModal', new BsComponentModalComponent(), new SelectDialogComponent(null))];
    let newSubject = new EstimateItemCommandExecuter(viewState, undoRedoStack, snackbarService, translation, viewInfoLoader, adapter, itemService, ctSvc, costLibrariesFacadestub, stateServiceStub);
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

    let hideSpy = spyOn(adapter[1], 'hide');

    let applyRepricingSpy = spyOn(RepriceEstimateItem.prototype, 'applyRepicing').and.returnValue(of(repriceDetails));
    adapter[1].confirmClicked({ repriceDetails: repriceDetails });
    expect(hideSpy).toHaveBeenCalled();

    repriceDetails.toShowSnackBar = false;
    adapter[1].confirmClicked({ repriceDetails: repriceDetails });

    applyRepricingSpy.and.returnValue(of(undefined));
    adapter[1].confirmClicked({ repriceDetails: repriceDetails });
    
    adapter[1].cancelClicked();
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

    let hideSpy = spyOn(adapter[1], 'hide');

    let spy = spyOn(RepriceCostLibraryItem.prototype, 'repriceCostLibraryItem').and.callFake(()=>{
      RepriceCostLibraryItem.prototype.getRepricedCLItemsSubject = new Subject<any>();
      RepriceCostLibraryItem.prototype.getRepricedCLItemsSubject.next(repriceDetails);
    });
    //spyOnProperty(RepriceCostLibraryItem.prototype, 'getRepricedCLItemsObservable$').and.returnValue(of(repriceDetails));

    adapter[1].confirmClicked({ repriceDetails: repriceDetails });
    expect(spy).toHaveBeenCalled();
    RepriceCostLibraryItem.prototype.getRepricedCLItemsObservable$ = of(repriceDetails);
    expect(hideSpy).toHaveBeenCalled();

    adapter[1].cancelClicked();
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
});