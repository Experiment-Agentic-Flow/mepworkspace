import { Directive, Input, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { AssemblyTakeoffFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorFacade, TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { ContentViewTypeService } from '../../services/content-view-type.service';
import { featureScopeName } from '../../transloco.scope';
import { UnableToEditAssemblyPopup } from '../unable-to-edit-assembly-pop-up/unable-to-edit-assembly-pop-up.component';
import { TakeoffAuditTrailGridColumnDefinition } from './configuration/takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridToolbarHelperService } from './helpers/takeoff-audit-trail-grid-toolbar-helper.service';
import { TakeoffAuditTrailGridComponent } from './takeoff-audit-trail-grid.component';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';

describe('TakeoffAuditTrailGridComponent', () => {
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;
  const getMockGridOptions = () => {
    return {
      editing: {
        mode: undefined,
      },
      scrolling: {
        showScrollbar: undefined,
      },
      selection: {
        showRowSelector: undefined,
      },
      filterRow: {
        showOperationChooser: undefined,
      },
      paging: {
        pageSize: undefined,
      },
      sorting: {
        mode: 'none',
      },
      onContentReady: undefined,
      onEditingStart: undefined,
      onEditorPreparing: undefined,
      onOptionChanged: undefined,
      onSelectionChanged: undefined,
      columns: [
        {
          dataField: 'catalog',
        },
        {
          dataField: 'drawingName',
        },
        {
          dataField: 'origin',
        },
      ],
      stateStoring: { storageKey: '' },
      toolbarOptions: {},
      showSelectedItemsCount: undefined,
      syncLookupFilterValues: undefined,
    };
  };

  @Directive({
    selector: '[mepSpinner]',
    standalone: false,
  })
  class MepSpinnerDirectiveStub {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
    @Input() mepSpinnerPosition;
  }

  let component: TakeoffAuditTrailGridComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailGridComponent>;
  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let authenticateApi: AuthenticateApi;
  let estimatesApi: EstimatesApi;
  let selectedItemsSignalService: SelectedItemsSignalService;
  let graphicalTakeoffFacade: GraphicalTakeoffFacade;
  let hcuiWbsApi: HcuiWbsApi;
  let takeoffWbsBuilderService: TakeoffWbsBuilderService;
  let createNodeSuccessSignal: WritableSignal<boolean>;
  let lastCreatedNodeSignal: WritableSignal<WbsNode | null>;
  let estimateItemUpdateNotificationsService: { getEstimateItemUpdates: () => Signal<number | null> };
  let updateSignal: WritableSignal<number | null>;
  let gridRefreshService: GridRefreshService;
  let gridRefreshSignal: WritableSignal<number | null>;

  beforeEach(() => {
    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade, {
      deleteTakeoffInformation$: EMPTY,
      updateScaleInformation$: EMPTY,
    });
    spyOnAllFunctions(takeoffOrchestratorFacade);

    const annotationsApiStub = MockService(AnnotationsApi, {
      get isAnnotationGroupsUpdated$() {
        return of(false);
      },

      get isAnnotationGroupDeleted$() {
        return EMPTY;
      },
    });

    const hcuiEstiamtesApiStub = MockService(HcuiEstimatesApi, {
      get estimateWbsTreeList$() {
        return of(<any>[]);
      },
    });

    const takeoffOrchestratorApiStub = MockService(TakeoffOrchestratorApi, {
      get unlinkErrorInformation$() {
        return EMPTY;
      },
      get linkSuccessResult$() {
        return of();
      },
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      },
      updateScaleInformation$: of({ success: false }),
      startDeleteTakeoff() {},
      unlinkLineItemAnnotation() {},
      get isUnlinkedSuccessfully$() {
        return of(false);
      },
    });

    const contentViewTypeSerivceStub = MockService(ContentViewTypeService, {
      viewType$: of(ContentViewType.NAMechanical),
    });

    const assemblyTakeoffFacadeStub = MockService(AssemblyTakeoffFacade);
    const assemblyTakeoffService = MockService(AssemblyTakeoffService);
    const typicalsApiStub = {
      editTypicalSuccess$: EMPTY,
      addItemsToTypicalSuccess$: EMPTY,
      get isTypicalSuccessfullyCreated$() {
        return of(false);
      },
      get itemsSuccesfullyAddedToTypical$() {
        return of(false);
      },
      get isTypicalSuccessfullyUpdated$() {
        return of(false);
      },

      getTypicalDefinition() {},
      resetTypical() {},
      getTypicalRowDetails() {
        return EMPTY;
      },
    };

    const gridConfigFactoryStub = {
      getGridOptions() {
        return getMockGridOptions();
      },
      getSourceFilterValues() {},
      getOriginValues: () => {},
    };

    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      auditTrailExpandedRowDetails$: EMPTY,
    });
    spyOnAllFunctions(estimateTakeoffFacade);
    estimateTakeoffFacade.isAuditTrailLoaded$ = EMPTY;
    estimateTakeoffFacade.editAssemblySuccess$ = EMPTY;
    estimateTakeoffFacade.broadcastRefreshAuditTrailGrid$ = EMPTY;
    estimateTakeoffFacade.broadcastRefreshDetailedAuditTrailGrid$ = EMPTY;

    const columnDefinitionsStub = {
      laborUnit: {},
      pricePerUnit: {},
      priceUnit: {},
      workBreakdownExtendedColumns: [],
      updateWbsFilterDataSource: jest.fn(),
    };
    const router: Router = {
      navigate: () => {},
      get queryParams() {
        return of({ isEditTypicals: false });
      },
    } as any;

    const mockWindowEvent = {
      shiftKey: false,
    };
    (window as any).event = mockWindowEvent;

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal(null);
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(null);
      },
    });

    selectedItemsSignalService = MockService(SelectedItemsSignalService);
    spyOnAllFunctions(selectedItemsSignalService);

    createNodeSuccessSignal = signal(false);
    lastCreatedNodeSignal = signal(null);

    hcuiWbsApi = MockService(HcuiWbsApi, <any>{
      setSelectedTags: jest.fn(),
      createNodeSuccess: createNodeSuccessSignal,
      lastCreatedNode: lastCreatedNodeSignal,
      wbsNodesList$: of(),
    });

    takeoffWbsBuilderService = MockService(TakeoffWbsBuilderService, {
      getWbsTagsForLineItems: jest.fn(),
    });

    graphicalTakeoffFacade = MockService(GraphicalTakeoffFacade);
    spyOnAllFunctions(graphicalTakeoffFacade);
    graphicalTakeoffFacade.updateTakeoffSuccess$ = EMPTY;
    graphicalTakeoffFacade.updateTakeoffByScaleChangeSuccess$ = EMPTY;

    const takeoffAudtiTrailGridToolbarHelperService = MockService(TakeoffAuditTrailGridToolbarHelperService);

    updateSignal = signal<number | null>(null);
    estimateItemUpdateNotificationsService = {
      getEstimateItemUpdates: () => updateSignal,
    };

    gridRefreshSignal = signal<number | null>(null);
    gridRefreshService = MockService(GridRefreshService);
    spyOnAllFunctions(gridRefreshService);
    jest.spyOn(gridRefreshService, 'getGridRefreshTrigger').mockReturnValue(gridRefreshSignal);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        TakeoffAuditTrailGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
        MepSpinnerDirectiveStub,
        MockDirective(SpinnerDirective),
        MockComponent(UnableToEditAssemblyPopup),
      ],
      providers: [
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacadeStub },
        { provide: TakeoffAuditTrailGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: GraphicalTakeoffFacade, useValue: graphicalTakeoffFacade },
        { provide: TypicalsApi, useFactory: () => typicalsApiStub },
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
        { provide: Router, useFactory: () => router },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: MepDialogService, useValue: MockService(MepDialogService) },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService },
        { provide: HcuiWbsApi, useValue: hcuiWbsApi },
        { provide: TakeoffWbsBuilderService, useValue: takeoffWbsBuilderService },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade },
        { provide: AnnotationsApi, useValue: annotationsApiStub },
        { provide: HcuiEstimatesApi, useValue: hcuiEstiamtesApiStub },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApiStub },
        { provide: ContentViewTypeService, useValue: contentViewTypeSerivceStub },
        { provide: TakeoffAuditTrailGridToolbarHelperService, useValue: takeoffAudtiTrailGridToolbarHelperService },
        { provide: EstimateItemUpdateNotificationsService, useValue: estimateItemUpdateNotificationsService },
        { provide: GridRefreshService, useValue: gridRefreshService },
      ],
    })
      .overrideComponent(TakeoffAuditTrailGridComponent, {
        set: {
          providers: [
            { provide: TakeoffAuditTrailGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: TakeoffAuditTrailGridConfigFactory, useValue: gridConfigFactoryStub },
            { provide: TakeoffAuditTrailGridToolbarHelperService, useValue: takeoffAudtiTrailGridToolbarHelperService },
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    const mepGridApi = { isRowEditing: signal(false) };

    fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    component = fixture.componentInstance;
    component.onGridApiReady(mepGridApi);
    fixture.detectChanges();

    return mepGridApi;
  }

  function queryMepGridInstance() {
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    return mepGrid;
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnDestroy', () => {
    it('should set alive to false', () => {
      initComponent();

      component.ngOnDestroy();

      expect(component.isAlive).toBeFalsy();
    });

    it('should reset selected items from selectedItemsSignalService', () => {
      initComponent();

      component.ngOnDestroy();

      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([]);
    });
  });

  it('should set clear the expanded row details on construct', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    jest.spyOn(estimateTakeoffFacade, 'clearAuditTrailExpandedRowDetails');

    TestBed.createComponent(TakeoffAuditTrailGridComponent);

    expect(estimateTakeoffFacade.clearAuditTrailExpandedRowDetails).toHaveBeenCalled();
  });

  it('should set isTypicalsEnabled to true when Typicals feature enabled', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === 'TruEst_DEV_Typicals') {
        return signal(true);
      }
      return signal(false);
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isTypicalsEnabled()).toBeTruthy();
  });

  it('should set isTypicalsEnabled to false when typicals feature is not enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === 'TruEst_DEV_Typicals') {
        return signal(false);
      }
      return signal(false);
    });

    component.ngOnInit();

    expect(component.isTypicalsEnabled()).toBeFalsy();
  });

  it('should set isTypicalsGraphicalTakeoffEnabled to true when TypicalsGraphicalTakeoff feature enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation(() => signal(true));

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isTypicalsGraphicalTakeoffEnabled()).toBeTruthy();
  });

  it('should set isTypicalsGraphicalTakeoffEnabled to false when TypicalsGraphicalTakeoff feature is not enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_DEV_TypicalsGraphicalTakeoff') {
        return signal(false);
      }
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isTypicalsGraphicalTakeoffEnabled()).toBeFalsy();
  });

  describe('EditTypicalSuccess', () => {
    it('should call auditTrailRowUpdated when a typical is edited successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');
      const typicalsApi = TestBed.inject(TypicalsApi);
      typicalsApi.editTypicalSuccess$ = of({ typicalHeaderId: '12345' });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('12345');
    });
  });

  describe('addItemsToTypicalSuccess', () => {
    it('should call auditTrailRowUpdated when an item is added to a typical successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');
      const typicalsApi = TestBed.inject(TypicalsApi);
      typicalsApi.addItemsToTypicalSuccess$ = of({ typicalHeaderId: '12345' });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('12345');
    });
  });

  it('should set isMultipleDeleteEnabled to true when multiple delete feature are enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation(() => signal(true));

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isMultipleDeleteEnabled()).toBeTruthy();
  });

  it('should set isMultipleDeleteEnabled to false when multiple delete feature are not enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_MultipleDeleteAuditTrail') {
        return signal(false);
      }
      return signal(true);
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.ngOnInit();

    expect(component.isMultipleDeleteEnabled()).toBeFalsy();
  });

  [
    { dataField: 'workBreakdown1', treeId: 'id1', name: 'Work Breakdown', color: 'red' },
    { dataField: 'workBreakdown2', treeId: 'id2', name: 'WorkBreakdown2', color: 'yellow' },
    { dataField: 'workBreakdown3', treeId: 'id3', name: 'WorkBreakdown3', color: 'blue' },
    { dataField: 'workBreakdown4', treeId: 'id4', name: 'WorkBreakdown4', color: 'green' },
  ].forEach((testCase) =>
    it('loadWbsLookUpData() should return category nodes and color for any wbs datafield', () => {
      const wbsNodes: WbsNode[] = [
        <WbsNode>{
          forestId: 'testForestId',
          treeId: testCase.treeId,
          nodeName: 'Area 7',
        },
      ];

      const estimateWbsTrees: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: testCase.treeId,
          name: testCase.name,
          color: testCase.color,
        },
      ];

      const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      columnDefinitions.workBreakdownExtendedColumns = [{ dataField: testCase.dataField }];
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const hcuiEstiamtesApi = TestBed.inject(HcuiEstimatesApi);
      jest.spyOn(hcuiEstiamtesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(of(estimateWbsTrees));

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.wbsTreeActiveNodesDictionary[testCase.name] = wbsNodes;
      fixture.detectChanges();

      const result = component.loadWbsLookUpData({ column: { dataField: testCase.dataField } });

      expect(result).toEqual({ wbsNodes: wbsNodes, color: testCase.color, isReadOnly: false });
    })
  );

  it('loadWbsLookUpData() should return an empty list for wbsNodes if there are no active nodes for specified category', () => {
    const treeName = 'Work Breakdown';
    const treeId = '1231321';
    const color = 'blue';
    const estimateWbsTrees: WorkBreakdownTree[] = [
      <WorkBreakdownTree>{
        id: treeId,
        name: treeName,
        color: color,
      },
    ];

    const dataField = 'workBreakdown1';

    const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    columnDefinitions.workBreakdownExtendedColumns = [{ dataField: dataField }];
    columnDefinitions.length = { dataField: 'length' };
    columnDefinitions.count = { dataField: 'count' };

    const hcuiEstiamtesApi = TestBed.inject(HcuiEstimatesApi);

    jest.spyOn(hcuiEstiamtesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(of(estimateWbsTrees));

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.wbsTreeActiveNodesDictionary[treeName] = [];
    fixture.detectChanges();

    const result = component.loadWbsLookUpData({ column: { dataField: dataField } });

    expect(result).toEqual({ wbsNodes: [], color: color, isReadOnly: false });
  });

  it('wbs cells should be read only when typical header item', () => {
    const wbsNodes: WbsNode[] = [
      <WbsNode>{
        forestId: 'testForestId',
        treeId: 'id1',
        nodeName: 'Area 7',
      },
    ];

    const estimateWbsTrees: WorkBreakdownTree[] = [
      <WorkBreakdownTree>{
        id: 'workBreakdown1',
        name: 'Work Breakdown',
        color: 'red',
      },
    ];

    const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    columnDefinitions.workBreakdownExtendedColumns = [{ dataField: 'workBreakdown1' }];
    columnDefinitions.length = { dataField: 'length' };
    columnDefinitions.count = { dataField: 'count' };

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    jest.spyOn(hcuiEstimatesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(of(estimateWbsTrees));

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.wbsTreeActiveNodesDictionary['Work Breakdown'] = wbsNodes;
    fixture.detectChanges();

    const result = component.loadWbsLookUpData({
      column: { dataField: 'workBreakdown1' },
      data: { catalog: Catalog.Typical },
    });

    expect(result).toEqual({ wbsNodes: wbsNodes, color: 'red', isReadOnly: true });
  });

  it('should clear the selection while clearRowSelection is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.isAlive = true;
    component.dataSource = new DataSource({
      store: {
        type: 'array',
        key: 'id',
        data: [<any>{ sizes: '1', quantity: 10 }, <any>{ sizes: '1', quantity: 20 }, <any>{ sizes: '2', quantity: 10 }],
      },
    });
    fixture.detectChanges();

    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    const deselectSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    component.clearRowSelection();

    fixture.detectChanges();
    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  describe('refresh grid', () => {
    it('should refresh the grid when refreshGrid is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            <any>{ sizes: '1', quantity: 10 },
            <any>{ sizes: '1', quantity: 20 },
            <any>{ sizes: '2', quantity: 10 },
          ],
        },
      });
      fixture.detectChanges();

      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component, 'refreshGrid');
      component.refreshGrid();

      fixture.detectChanges();
      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should call refreshGrid when isAuditTrailLoaded$ is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isAuditTrailLoaded$ = of(false);

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).toHaveBeenCalledTimes(1);
    });

    it('should call refreshGrid when editAssemblySuccess$ emits', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.editAssemblySuccess$ = new BehaviorSubject(undefined);

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).toHaveBeenCalledTimes(1);
    });

    it('should call refreshGrid when itemUpdates signal emits', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();
      fixture.detectChanges();
      // Act
      updateSignal.set(1);
      fixture.detectChanges();

      // Assert
      expect(component.refreshGrid).toHaveBeenCalled();
    });

    it('should call refreshGridWithoutDataReload when gridRefreshTrigger signal emits', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.refreshGridWithoutDataReload = jest.fn();
      fixture.detectChanges();

      // Act
      gridRefreshSignal.set(1);
      fixture.detectChanges();

      // Assert
      expect(component.refreshGridWithoutDataReload).toHaveBeenCalled();
    });

    [
      { updateScaleSuccess: true, isAnnotationGroupsUpdated: false, isAnnotationGroupDeleted: false },
      { updateScaleSuccess: false, isAnnotationGroupsUpdated: true, isAnnotationGroupDeleted: false },
      { updateScaleSuccess: false, isAnnotationGroupsUpdated: false, isAnnotationGroupDeleted: true },
      { updateScaleSuccess: true, isAnnotationGroupsUpdated: true, isAnnotationGroupDeleted: false },
      { updateScaleSuccess: false, isAnnotationGroupsUpdated: true, isAnnotationGroupDeleted: true },
      { updateScaleSuccess: true, isAnnotationGroupsUpdated: false, isAnnotationGroupDeleted: true },
      { updateScaleSuccess: true, isAnnotationGroupsUpdated: true, isAnnotationGroupDeleted: true },
    ].forEach((testCase) => {
      it(`should refresh grid when ${testCase.updateScaleSuccess} or ${testCase.isAnnotationGroupsUpdated} or ${testCase.isAnnotationGroupDeleted}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const annotationsApi = TestBed.inject(AnnotationsApi);
        const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
        takeoffOrchestratorApi.updateScaleInformation$ = of({ success: testCase.updateScaleSuccess });
        jest
          .spyOn(annotationsApi, 'isAnnotationGroupsUpdated$', 'get')
          .mockReturnValue(of(testCase.isAnnotationGroupsUpdated));
        jest
          .spyOn(annotationsApi, 'isAnnotationGroupDeleted$', 'get')
          .mockReturnValue(of(testCase.isAnnotationGroupDeleted));
        const component = fixture.componentInstance;
        component.refreshGrid = jest.fn();

        fixture.detectChanges();

        expect(component.refreshGrid).toHaveBeenCalledTimes(1);
      });
    });

    it(`should refresh grid when broadcastRefreshAuditTrailGrid$ is emitted`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.broadcastRefreshAuditTrailGrid$ = new BehaviorSubject(undefined);

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).toHaveBeenCalledTimes(1);
    });

    it(`should NOT refresh grid when scale was not updated successfully`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      takeoffOrchestratorApi.updateScaleInformation$ = of({ success: false });

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).not.toHaveBeenCalled();
    });

    it(`should NOT refresh grid when annotation group was not updated`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const annotationsApi = TestBed.inject(AnnotationsApi);
      jest.spyOn(annotationsApi, 'isAnnotationGroupsUpdated$', 'get').mockReturnValue(of(false));

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).not.toHaveBeenCalled();
    });

    it('should not refresh grid when annotations were not deleted successfully', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const annotationsApi = TestBed.inject(AnnotationsApi);
      jest.spyOn(annotationsApi, 'isAnnotationGroupDeleted$', 'get').mockReturnValue(of(false));

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      component.ngOnInit();

      expect(component.refreshGrid).not.toHaveBeenCalled();
    });
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            <any>{ sizes: '1', quantity: 10 },
            <any>{ sizes: '1', quantity: 20 },
            <any>{ sizes: '2', quantity: 10 },
          ],
        },
      });
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('infinite');
      expect(mepGrid.gridOptions.paging.pageSize).toEqual(100);
      expect(mepGrid.gridOptions.onContentReady).toBeDefined();
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      expect(mepGrid.gridOptions.onOptionChanged).toBeDefined();
      expect(mepGrid.gridOptions.onSelectionChanged).toBeDefined();
      expect(mepGrid.gridOptions.onEditingStart).toBeDefined();
      expect(mepGrid.gridOptions.onEditorPreparing).toBeDefined();
      expect(mepGrid.gridOptions.filterRow).toBeDefined();
      expect(mepGrid.gridOptions.filterRow.visible).toBeTruthy();
      expect(mepGrid.gridOptions.filterRow.showOperationChooser).toEqual(true);
      expect(mepGrid.gridOptions.allowColumnReordering).toBeTruthy();
      expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(true);
      expect(mepGrid.gridOptions.showSelectedItemsCount).toEqual(true);
      expect(mepGrid.gridOptions.syncLookupFilterValues).toEqual(false);
      expect(mepGrid.gridOptions.toolbarOptions.showColumnPicker).toEqual(true);
      expect(mepGrid.gridOptions.summary).toBeDefined();
      expect(mepGrid.gridOptions.summary.totalItems).toBeDefined();
      expect(mepGrid.gridOptions.summary.totalItems).toContainEqual({
        column: 'id',
        summaryType: 'count',
      });
      expect(mepGrid.isLoadPanelDisabled).toBeFalsy();
    });

    [
      { isTypicalsEnabled: true, isMultipleDeleteEnabled: false },
      { isTypicalsEnabled: false, isMultipleDeleteEnabled: true },
    ].forEach((testCase) => {
      it(`should allow selection on multiple rows when isTypicalsEnabled is ${testCase.isTypicalsEnabled}
        and isMultipleDeleteEnabled is ${testCase.isMultipleDeleteEnabled}`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_MultipleDeleteAuditTrail') {
            return signal(testCase.isMultipleDeleteEnabled);
          }
          if (arg === 'TruEst_DEV_Typicals') {
            return signal(testCase.isTypicalsEnabled);
          }
          return signal(true);
        });

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;

        component.dataSource = new DataSource({
          store: {
            type: 'array',
            key: 'id',
            data: [
              <any>{ sizes: '1', quantity: 10 },
              <any>{ sizes: '1', quantity: 20 },
              <any>{ sizes: '2', quantity: 10 },
            ],
          },
        });
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue([
              { id: '1', quantity: 10 },
              { id: '2', quantity: 20 },
            ]),
          },
        };
        fixture.detectChanges();
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '2', quantity: 20 }] });
        const selectedRowsData = component.mepGrid.dxGrid.instance.getSelectedRowsData();

        expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
        expect(mepGrid.gridOptions.selection.selectAllMode).toEqual('page');
        expect(mepGrid.gridOptions.selection.allowSelectAll).toBeTruthy();
        expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('onClick');
        expect(selectedRowsData.length).toBe(2);
        expect(selectedRowsData[0]).toEqual({ id: '1', quantity: 10 });
        expect(selectedRowsData[1]).toEqual({ id: '2', quantity: 20 });
      });
    });

    it('should not allow selection on multiple rows when isTypicalsEnabled and feature flags for multiple delete and multiple duplicate are false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === 'TruEst_MultipleDeleteAuditTrail') {
          return signal(false);
        }
        if (arg === 'TruEst_DEV_Typicals') {
          return signal(false);
        }
        return signal(true);
      });

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            <any>{ sizes: '1', quantity: 10 },
            <any>{ sizes: '1', quantity: 20 },
            <any>{ sizes: '2', quantity: 10 },
          ],
        },
      });
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.selection.mode).not.toBeDefined();
      expect(mepGrid.gridOptions.selection.selectAllMode).not.toBeDefined();
      expect(mepGrid.gridOptions.selection.allowSelectAll).toBeFalsy();
      expect(mepGrid.gridOptions.selection.showCheckBoxesMode).not.toBeDefined();
    });

    it('should display the PriceQuantity and LaborQuantity columns', () => {
      const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      columnDefinitions.priceUnit = { dataField: 'priceQuantity' };
      columnDefinitions.laborUnit = { dataField: 'laborQuantity' };

      const configFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
      const mockGridOptions = getMockGridOptions();
      mockGridOptions.columns.push(...[{ dataField: 'priceQuantity' }, { dataField: 'laborQuantity' }]);
      jest.spyOn(configFactory, 'getGridOptions').mockReturnValue(mockGridOptions as any);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.columns).toContainEqual(columnDefinitions.priceUnit);
      expect(component.gridOptions.columns).toContainEqual(columnDefinitions.laborUnit);
    });

    describe('stateStoring', () => {
      it('should have state storing configured', () => {
        initComponent();

        expect(component.gridOptions.stateStoring.enabled).toBeTruthy();
        expect(component.gridOptions.stateStoring.type).toEqual('custom');
        expect(component.gridOptions.stateStoring.customLoad).toBeDefined();
        expect(component.gridOptions.stateStoring.customSave).toBeDefined();
      });

      it('should load grid state from local storage', () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
        jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
        const _localStorage = Object.getPrototypeOf(localStorage);
        const spy = jest.spyOn(_localStorage, 'getItem');

        initComponent();

        component.gridOptions.stateStoring.customLoad();

        expect(spy).toHaveBeenCalledWith('audit-trail-grid-user-state-user_123-estimateId-estimate_123');
      });

      it('should call local storage for saving grid state with specific key and empty selected row keys', () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
        jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
        const _localStorage = Object.getPrototypeOf(localStorage);
        const spy = jest.spyOn(_localStorage, 'setItem');

        initComponent();

        const gridState = { columns: [{ dataField: 'column1' }], selectedRowKeys: ['row1', 'row2'] };
        component.gridOptions.stateStoring.customSave(gridState);

        expect(spy).toHaveBeenCalledWith(
          'audit-trail-grid-user-state-user_123-estimateId-estimate_123',
          JSON.stringify({ columns: [{ dataField: 'column1' }], selectedRowKeys: [] })
        );
      });
    });
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', () => {
      jest.useFakeTimers();
      const translocoService = TestBed.inject<TranslocoService>(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((translationKey) => {
        switch (translationKey) {
          case 'estimateTakeoffFeature.grid.noDataText':
            return 'noDataText';
          case 'estimateTakeoffFeature.grid.auditTrailEmpty':
            return 'auditTrailEmpty';
          case 'estimateTakeoffFeature.grid.noItemsDescription':
            return 'noItemsDescription';
          default:
            return '';
        }
      });

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      } as any;

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      jest.advanceTimersByTime(100);

      expect(noDataSpan.innerHTML).toContain('class="nodatatext-content"');
      jest.clearAllTimers();
    });

    it('should not show the no data text when grid have items', () => {
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(grid.innerHTML).toContain('dx-datagrid-nodata');
    });
  });

  describe('deleteSelectedRows()', () => {
    it('should set annotationGroupIdList with null and call startDeleteTakeoff if the selected item is an automatic fitting and has an annotation', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const startDeleteTakeoffSpy = jest.spyOn(takeoffOrchestratorApi, 'startDeleteTakeoff');
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            <any>{ sizes: '1', quantity: 10 },
            <any>{ sizes: '1', quantity: 20 },
            <any>{ sizes: '2', quantity: 10 },
          ],
        },
      });
      const selectedRowData = { id: '123456', annotationGroupId: '789', isAutomaticFitting: true, estimateId: '112' };
      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          deselectAll: jest.fn(),
          getSelectedRowsData: jest.fn().mockReturnValue([selectedRowData]),
        },
      };

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedRowData] });
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      const expectedDeleteItem = {
        estimateLineItemIdList: [selectedRowData.id],
        annotationGroupIdList: [],
        estimateId: selectedRowData.estimateId,
      };

      expect(component.mepGrid.dxGrid.instance.getSelectedRowsData).toHaveBeenCalled();
      expect(startDeleteTakeoffSpy).toHaveBeenCalledWith(expectedDeleteItem);
    });
  });

  describe('onUnableToEditPopupClosed', () => {
    it('should set showCannotEditAssemblyMessage to false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.showCannotEditAssemblyMessage$.subscribe((action) => emits.push(action));

      component.onUnableToEditPopupClosed();

      expect(emits[emits.length - 1]).toEqual(false);
    });
  });

  describe('Expand Row', () => {
    it('should configure the master detail template', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      expect(component.gridOptions.masterDetail.template).toEqual('expandedRowTemplate');
    });
  });

  describe('onRowPrepared', () => {
    it('should hide the expand arrow if not an assembly or a typical', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const rowElement = document.createElement('div');
      rowElement.classList.add('dx-command-expand');
      rowElement.append(document.createElement('div'));

      fixture.detectChanges();

      const event = {
        rowType: 'data',
        data: { isAssembly: false },
        rowElement: rowElement,
      };

      jest.spyOn(event.rowElement, 'querySelector').mockReturnValue(rowElement);
      component.onRowPrepared(event);

      expect(event.rowElement.querySelector).toHaveBeenCalledWith('.dx-command-expand');
    });

    it('should show the expand arrow if an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const rowElement = document.createElement('div');
      rowElement.classList.add('dx-command-expand');
      rowElement.append(document.createElement('div'));

      fixture.detectChanges();

      const event = {
        rowType: 'data',
        data: { isAssembly: true },
        rowElement: rowElement,
      };

      jest.spyOn(event.rowElement, 'querySelector').mockReturnValue(rowElement);
      component.onRowPrepared(event);

      expect(event.rowElement.querySelector).not.toHaveBeenCalled();
    });

    it('should show the expand arrow if a typical', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const rowElement = document.createElement('div');
      rowElement.classList.add('dx-command-expand');
      rowElement.append(document.createElement('div'));

      fixture.detectChanges();

      const event = {
        rowType: 'data',
        data: {
          isAssembly: false,
          catalog: Catalog.Typical,
        },
        rowElement: rowElement,
      };

      jest.spyOn(event.rowElement, 'querySelector').mockReturnValue(rowElement);
      component.onRowPrepared(event);

      expect(event.rowElement.querySelector).not.toHaveBeenCalled();
    });
  });

  describe('onRowUpdated', () => {
    it('should call auditTrailRowUpdated', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      component.onRowUpdated({ key: '123456' });

      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('123456');
    });
  });

  describe('Window Resize', () => {
    it('should prepare no data text on window resize', () => {
      jest.useFakeTimers();
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((translationKey) => {
        switch (translationKey) {
          case 'estimateTakeoffFeature.grid.noDataText':
            return 'noDataText';
          case 'estimateTakeoffFeature.grid.auditTrailEmpty':
            return 'auditTrailEmpty';
          case 'estimateTakeoffFeature.grid.noItemsDescription':
            return 'noItemsDescription';
          default:
            return '';
        }
      });

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataSpan);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      window.dispatchEvent(new Event('resize'));
      jest.advanceTimersByTime(100);

      expect(noDataSpan.innerHTML).toContain('class="nodatatext-content"');
      jest.clearAllTimers();
    });

    it('should stop listening for resize events when destroyed', () => {
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataSpan);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      fixture.destroy();

      window.dispatchEvent(new Event('resize'));

      expect(noDataSpan.innerHTML).not.toContain('class="nodatatext-content"');
    });
  });

  it('should show the corect numers of rows based on datasource', async () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    component.dataSource = new DataSource({
      store: {
        type: 'array',
        key: 'id',
        data: [<any>{ sizes: '1', quantity: 10 }, <any>{ sizes: '1', quantity: 20 }, <any>{ sizes: '2', quantity: 10 }],
      },
    });

    fixture.detectChanges();
    expect(await (component.gridOptions.dataSource as DataSource).store().totalCount({})).toEqual(3);
  });

  describe('onEditingStart', () => {
    describe('TruEst_DEV_ImproveWBS_TakeoffPanel', () => {
      it('should set treeId and treeName in selected tags state when editing starts for wbs column and FF is true', () => {
        const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
        jest.spyOn(hcuiEstimatesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(
          of([
            {
              id: 'testTreeId2',
              name: 'WorkBreakdown2',
              color: 'blue',
            } as WorkBreakdownTree,
          ])
        );
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel) {
            return signal(true);
          }
          return signal(false);
        });
        const hcuiWbsApiSpy = jest.spyOn(hcuiWbsApi, 'setSelectedTags');
        const takeoffWbsBuilderServiceSpy = jest
          .spyOn(takeoffWbsBuilderService, 'getWbsTagsForLineItems')
          .mockReturnValue([{ treeId: 'testTreeId2', treeName: 'workBreakdown2' } as WbsNodeExtended]);

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = {
          column: { dataField: 'workBreakdown2' },
          data: { wbsMetadata: { workBreakdown2: { treeId: 'testTreeId2', forestId: '456' } }, workBreakdown2: '1234' },
        } as any;

        mepGrid.gridOptions.onEditingStart(editingEvent);

        expect(takeoffWbsBuilderServiceSpy).toHaveBeenCalledWith(
          [{ wbsMetadata: { workBreakdown2: { treeId: 'testTreeId2', forestId: '456' } }, workBreakdown2: '1234' }],
          [
            {
              id: 'testTreeId2',
              name: 'WorkBreakdown2',
              color: 'blue',
            } as WorkBreakdownTree,
          ]
        );

        expect(hcuiWbsApiSpy).toHaveBeenCalledWith([{ treeId: 'testTreeId2', treeName: 'workBreakdown2' }]);
      });

      it('should not set treeId and treeName in selected tags state when editing starts for wbs column and FF is false', () => {
        const hcuiWbsApiSpy = jest.spyOn(hcuiWbsApi, 'setSelectedTags');
        const takeoffWbsBuilderServiceSpy = jest.spyOn(takeoffWbsBuilderService, 'getWbsTagsForLineItems');

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = {
          column: { dataField: 'workBreakdown2' },
          data: { wbsMetadata: { workBreakdown2: { treeId: 'testTreeId2', forestId: '456' } }, workBreakdown2: '1234' },
        } as any;

        mepGrid.gridOptions.onEditingStart(editingEvent);

        expect(takeoffWbsBuilderServiceSpy).not.toHaveBeenCalled();
        expect(hcuiWbsApiSpy).not.toHaveBeenCalled();
      });

      it('should not set treeId and treeName in selected tags state when editing starts for non wbs column', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel) {
            return signal(true);
          }
          return signal(false);
        });
        const hcuiWbsApiSpy = jest.spyOn(hcuiWbsApi, 'setSelectedTags');
        const takeoffWbsBuilderServiceSpy = jest.spyOn(takeoffWbsBuilderService, 'getWbsTagsForLineItems');

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = {
          column: { dataField: 'count' },
        } as any;

        mepGrid.gridOptions.onEditingStart(editingEvent);

        expect(takeoffWbsBuilderServiceSpy).not.toHaveBeenCalled();
        expect(hcuiWbsApiSpy).not.toHaveBeenCalled();
      });
    });
    it('should cancel discount multiplier edit when is typical item', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        cancel: false,
        data: { catalog: Catalog.Typical },
        component: { cancelEditData() {} },
      };
      jest.spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditingStart(editingEvent);

      expect(editingEvent.cancel).toBeTruthy();
      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });

    it('should not allow quantity to be edited when is typical item', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'quantity',
        cancel: false,
        data: { catalog: Catalog.Typical },
        component: { cancelEditData() {} },
      };
      jest.spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditingStart(editingEvent);

      expect(editingEvent.cancel).toBeTruthy();
      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });
  });

  describe('onEditorPreparing', () => {
    it('should cancel discount multiplier edit when unitPrice is zero', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        row: { data: { unitPrice: 0 } },
        component: { cancelEditData() {} },
      };
      jest.spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when price is greater than zero', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'discountMultiplier',
        row: { data: { price: 1 } },
        component: { cancelEditData() {} },
      };
      jest.spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });

    it('should not allow quantity to be edited when it is attached to a annotation', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'quantity',
        row: { data: { annotationGroupId: 1 } },
        component: { cancelEditData() {} },
      };
      jest.spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });

    [
      {
        name: 'count',
        measureType: ItemMeasureType.Length,
      },
      {
        name: 'length',
        measureType: ItemMeasureType.Count,
      },
    ].forEach((testcase) => {
      it('should not allow quantity to be edited when there are no values', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = <any>{
          name: testcase.name,
          dataField: 'quantity',
          row: { data: { measureType: testcase.measureType } },
          component: { cancelEditData() {} },
        };
        jest.spyOn(editingEvent.component, 'cancelEditData');

        mepGrid.gridOptions.onEditorPreparing(editingEvent);

        expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
      });
    });

    it('should allow quantity to be edited when there are no attached annotations', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        dataField: 'quantity',
        row: { data: { annotationGroupId: null } },
        component: { cancelEditData() {} },
      };
      jest.spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });

    it('should set static data-product-id on the editor element', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance;
      const editorElement = document.createElement('div');

      const mockComponent = {
        option: jest.fn(),
      };

      const editingEvent = <any>{
        parentType: 'filterRow',
        cellTemplate: 'wbsAuditTrailExtendedCellTemplate',
        editorOptions: { onInitialized: null },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);
      editingEvent.editorOptions.onInitialized({ element: editorElement, component: mockComponent });

      expect(editorElement.getAttribute('data-product-id')).toEqual('takeoffFilterByWbs');
    });

    it('should set static data-product-id on filter list items', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance;

      const mockListItems = document.createElement('div');
      mockListItems.className = 'dx-list-item';

      const attrSpy = jest.fn();
      const mockFind = jest.fn().mockReturnValue({
        attr: attrSpy,
      });

      const mockComponent = {
        option: jest.fn((key, callback) => {
          if (key === 'onContentReady')
            callback({
              component: {
                _$list: {
                  find: mockFind,
                },
              },
            });
        }),
      };

      const editingEvent = <any>{
        parentType: 'filterRow',
        cellTemplate: 'wbsAuditTrailExtendedCellTemplate',
        editorOptions: { onInitialized: null },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);
      editingEvent.editorOptions.onInitialized({ element: document.createElement('div'), component: mockComponent });
      expect(attrSpy).toHaveBeenCalledWith('data-product-id', 'wbsFilterOption');
    });
  });

  describe('delete audit trail item button', () => {
    [
      {
        tooltip: 'estimateTakeoffFeature.disabledDeleteButtonTooltip',
        selectedRowsData: [
          { id: '1', catalog: Catalog.Typical },
          { id: '2', catalog: Catalog.Assemblies },
        ],
        isMultipleDelete: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledMultipleDeleteButtonTooltip',
        selectedRowsData: [],
        isMultipleDelete: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledDeleteButtonTooltip',
        selectedRowsData: [],
        isMultipleDelete: false,
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of delete item(s) button if button is disabled `, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_MultipleDeleteAuditTrail') {
            return signal(testcase.isMultipleDelete);
          }
          return signal(true);
        });
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.isAlive = true;
        fixture.detectChanges();

        let buttonIsDisabled = false;
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
        item.tooltipText$.subscribe();
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonIsDisabled).toBeTruthy();
      });
    });

    [
      {
        tooltip: 'estimateTakeoffFeature.deleteButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies }],
        isMultipleDelete: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
        isMultipleDelete: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
        isMultipleDelete: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies }],
        isMultipleDelete: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
        isMultipleDelete: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
        isMultipleDelete: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [
          { id: '1', catalog: Catalog.Typical },
          { id: '2', catalog: Catalog.Assemblies },
        ],
        isMultipleDelete: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [
          { id: '1', catalog: Catalog.ItemLibrary },
          { id: '2', catalog: Catalog.Typical },
        ],
        isMultipleDelete: true,
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of delete item(s) button if button is enabled `, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_MultipleDeleteAuditTrail') {
            return signal(testcase.isMultipleDelete);
          }
          return signal(true);
        });

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.isAlive = true;
        fixture.detectChanges();

        let buttonIsDisabled = true;
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
        item.tooltipText$.subscribe();
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonIsDisabled).toBeFalsy();
      });
    });
  });

  describe('duplicate audit trail item button', () => {
    [
      {
        emptySelection: true,
        multipleRowsWithoutTypical: false,
        multipleRowsWithTypical: true,
        singleRow: false,
        singleRowTypical: true,
      },
    ].forEach((testcase) => {
      it('should be enable or disable according to selection', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

        initComponent();

        const disabledStates = [];
        const duplicateButton = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
        duplicateButton.disableItem$.subscribe((disabled) => disabledStates.push(disabled));

        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }, { id: '2' }] });
        component.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [{ id: '1' }, { id: '2', catalog: Catalog.Typical }],
        });
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', catalog: Catalog.Typical }] });

        expect(disabledStates).toEqual([
          testcase.emptySelection, // empty selection (default)
          testcase.multipleRowsWithoutTypical, // multiple rows without typical
          testcase.multipleRowsWithTypical, // multiple rows with typical
          testcase.singleRow, // single row
          testcase.singleRowTypical, // single row, typical item
        ]);
      });
    });

    [
      {
        selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies }],
      },
      {
        selectedRowsData: [
          { id: '1', catalog: Catalog.Assemblies },
          { id: '2', catalog: Catalog.ItemLibrary },
        ],
      },
    ].forEach((testcase) => {
      it('should enable duplicate button and provide specific translated tooltip when selected rows are valid for duplicate', () => {
        initComponent();

        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
        item.tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.duplicateButtonTooltip');
      });
    });

    [
      {
        selectedRowsData: [
          { id: '1', catalog: Catalog.Typical },
          { id: '2', catalog: Catalog.Assemblies },
        ],
      },
      {
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
      },
    ].forEach((testcase) => {
      it('should disable duplicate button and provide specific translated tooltip when selected rows contain typicals', () => {
        initComponent();

        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
        item.tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.duplicateButtonTooltipInvalidSelection');
      });
    });

    it('should disable duplicate button and provide specific translated tooltip when no rows are selected', () => {
      initComponent();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.disabledDuplicateButtonTooltip');
    });

    describe('Duplicate Multiple Audit Trail Items', () => {
      it('should emit isMultipleDuplicateItemsPopUpVisible and set selected items', () => {
        initComponent();
        const mockData = [<EstimateLineItem>{ id: '1', quantity: 10 }, <EstimateLineItem>{ id: '2', quantity: 20 }];

        component.dataSource = new DataSource({
          store: {
            type: 'array',
            key: 'id',
            data: mockData,
          },
        });

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue([
              { id: '1', quantity: 10 },
              { id: '2', quantity: 20 },
            ]),
          },
        };

        fixture.detectChanges();

        component.isMultipleDuplicateItemsPopUpVisible.emit = jest.fn();

        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
        item.itemClicked(undefined);

        expect(component.isMultipleDuplicateItemsPopUpVisible.emit).toHaveBeenCalledWith(true);
        expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([
          { id: '1', quantity: 10 },
          { id: '2', quantity: 20 },
        ] as EstimateLineItem[]);
        expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('typicals audit trail item button', () => {
    it('should handle disableTypicalButton$ based on rows selection', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const disabledStates = [];
      component.disableTypicalButton$.subscribe((disabled) => disabledStates.push(disabled));

      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [
          { id: '1', catalog: Catalog.ItemLibrary },
          { id: '2', catalog: Catalog.Assemblies },
        ],
      });
      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [
          { id: '1', catalog: Catalog.ItemLibrary },
          { id: '2', catalog: Catalog.Assemblies },
          { id: '3', catalog: Catalog.Typical },
        ],
      });
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies }] });
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', catalog: Catalog.Custom }] });
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', catalog: Catalog.Typical }] });

      expect(disabledStates).toEqual([
        true, // empty selection (default)
        false, // multiple rows when selection does not contain a Typical item
        true, //multiple rows when selection contains a Typical item
        false, // single row when assembly
        false, //simgle row when item is not typical
        true, //single row when item is typical
      ]);
    });

    [
      {
        tooltip: 'estimateTakeoffFeature.typicalsButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies }],
      },
      {
        tooltip: 'estimateTakeoffFeature.typicalsButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
      },
      {
        tooltip: 'estimateTakeoffFeature.typicalsButtonTooltip',
        selectedRowsData: [
          { id: '1', catalog: Catalog.Custom },
          { id: '2', catalog: Catalog.Assemblies },
        ],
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of typicals button if button is enabled `, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.isAlive = true;
        fixture.detectChanges();

        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
        item.tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
      });
    });

    [
      {
        tooltip: 'estimateTakeoffFeature.disabledTypicalsButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledTypicalsButtonTooltip',
        selectedRowsData: [
          { id: '1', catalog: Catalog.ItemLibrary },
          { id: '2', catalog: Catalog.Typical },
        ],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledTypicalsButtonTooltip',
        selectedRowsData: [],
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of typicals button if button is disabled `, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.isAlive = true;
        fixture.detectChanges();

        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
        item.tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
      });
    });

    it('should be visible while isTypicalsEnabled is enabled and hasGraphicalTakeoff is false', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_Typicals') {
          return signal(true);
        }
        return signal(false);
      });

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      component.hasGraphicalTakeoff = false;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(true);
    });

    it('should be visible while isTypicalsGraphicalTakeoffEnabled is enabled and hasGraphicalTakeoff is true', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === 'TruEst_DEV_TypicalsGraphicalTakeoff') {
          return signal(true);
        }
        return signal(true);
      });

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      component.hasGraphicalTakeoff = true;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(true);
    });

    it('should NOT be visible while isTypicalsEnabled is true and hasGraphicalTakeoff is true', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_Typicals') {
          return signal(true);
        }
        return signal(false);
      });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = true;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(false);
    });

    it('should NOT be visible while isTypicalsGraphicalTakeoffEnabled is false and hasGraphicalTakeoff is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === 'TruEst_DEV_TypicalsGraphicalTakeoff') {
          return signal(false);
        }
        return signal(false);
      });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = false;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(false);
    });

    it('should assign typicalDropDownComponent as html template ref', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_Typicals') {
          return signal(true);
        }
        return signal(false);
      });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');

      expect(item.htmlTemplateRef).toEqual(fixture.componentInstance.typicalDropDownComponent);
    });
  });

  describe('openCreateTypicalsDialog', () => {
    it('should call router.navigate when isTypicalsGraphicalTakeoff is disabled ', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ getSelectedRowsData() {} } } };

      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      component.openCreateTypicalsDialog();

      expect(routerSpy).toHaveBeenCalledWith([{ outlets: { aux: 'takeoff-typicals' } }]);
      expect(routerSpy).toHaveBeenCalledTimes(1);
    });

    it('should call estimateTakeoffFacade.loadTypicalItemsDialog with selected items when isTypicalsGraphicalTakeoff is enabled', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation(() => signal(true));

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      const mockData = [{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }];
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });

      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', quantity: 10 }]),
        },
      };
      fixture.detectChanges();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });

      component.openCreateTypicalsDialog();

      expect(estimateTakeoffFacade.loadTypicalItemsDialog).toHaveBeenCalledWith([{ id: '1', quantity: 10 }]);
    });
  });

  describe('openEditTypicalsDialog', () => {
    it('should call router.navigate with isEditTypicals param set with true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const getTypicalDefinition = {
        id: 'id',
        estimateId: 'estimateId',
      };

      const typicalsApi = TestBed.inject(TypicalsApi);
      typicalsApi.getTypicalDefinition = jest.fn();

      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      component.openEditTypicalsDialog(getTypicalDefinition);

      expect(routerSpy).toHaveBeenCalledWith([{ outlets: { aux: 'takeoff-typicals' } }], {
        queryParams: { isEditTypicals: true },
      });
    });
  });

  describe('onOptionChanged', () => {
    it('should deselect row while applying grid filter', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();
      const optionChangeArgs = {
        fullName: 'filterValue',
        component: {
          getSelectedRowKeys: () => ['1'],
          deselectRows: () => {},
        },
      };
      jest.spyOn(optionChangeArgs.component, 'deselectRows');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onOptionChanged(<any>optionChangeArgs);

      expect(optionChangeArgs.component.deselectRows).toHaveBeenCalledWith(['1']);
    });
  });

  describe('getWbsTreeNameFromDatafield', () => {
    [
      {
        dataField: 'workBreakdown1',
        expected: 'Work Breakdown',
      },
      {
        dataField: 'workBreakdown2',
        expected: 'WorkBreakdown2',
      },
    ].forEach((testData) => {
      it('should return the field name', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;

        const treeName = component.getWbsTreeNameFromDatafield(testData.dataField);

        expect(treeName).toEqual(testData.expected);
      });
    });
  });

  it('should set wbsTreeActiveNodesDictionary when ngOnInit is called', () => {
    const wbsNodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Area 2',
      },
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId2',
        nodeName: 'Area 4',
      },
    ];

    const estimateReferenceTrees: WorkBreakdownTree[] = [
      {
        id: 'testTreeId',
        name: 'Work Breakdown',
        color: 'testColor',
      },
      {
        id: 'testTreeId2',
        name: 'Work Breakdown2',
        color: 'testColor2',
      },
    ];

    const expectedResult: { [key: string]: WbsNode[] } = {};
    estimateReferenceTrees.forEach((tree) => {
      const categoryNodes = wbsNodes.filter((node) => node.treeId === tree.id);
      expectedResult[tree.name] = categoryNodes;
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);

    hcuiWbsApi.wbsNodesList$ = of(wbsNodes);

    jest.spyOn(hcuiEstimatesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(of(estimateReferenceTrees));

    fixture.detectChanges();

    expect(component.wbsTreeActiveNodesDictionary).toEqual(expectedResult);
  });

  describe('replace audit trail item button', () => {
    [
      { tooltip: `${featureScopeName}.disabledReplaceButtonTooltip`, selectedRowsData: [] },
      {
        tooltip: `${featureScopeName}.disabledReplaceButtonTooltip`,
        selectedRowsData: [
          { id: '1', isAssembly: false },
          { id: '2', catalog: Catalog.Custom },
        ],
      },
      {
        tooltip: `${featureScopeName}.disabledReplaceAssemblyTooltip`,
        selectedRowsData: [{ id: '1', isAssembly: true }],
      },
      {
        tooltip: `${featureScopeName}.disabledReplaceDesignationTooltip`,
        selectedRowsData: [{ id: '1', isAssembly: true, assemblyCategory: AssemblyCategory.Designation }],
      },
      {
        tooltip: `${featureScopeName}.disabledReplaceTypicalTooltip`,
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
      },
      {
        tooltip: `${featureScopeName}.enabledReplaceButtonTooltip`,
        selectedRowsData: [{ id: '1', catalog: Catalog.TopazComponent }],
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of replace button`, () => {
        const takeoffAudtiTrailGridToolbarHelperService = TestBed.inject(TakeoffAuditTrailGridToolbarHelperService);
        jest
          .spyOn(takeoffAudtiTrailGridToolbarHelperService, 'getReplaceButtonTooltip')
          .mockImplementation((selectedRows) => {
            if (selectedRows === testcase.selectedRowsData) {
              return testcase.tooltip;
            }

            return '';
          });
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();
        const translateService = TestBed.inject(TranslocoService);
        jest.spyOn(translateService, 'translate').mockReturnValue(testcase.tooltip);

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
        let buttonTooltipText = '';
        item.tooltipText$.subscribe((tooltipText) => (buttonTooltipText = tooltipText));
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(buttonTooltipText).toEqual(testcase.tooltip);
      });
    });

    [
      {
        selectedRowsData: [],
        disabled: true,
      },
      {
        selectedRowsData: [
          { id: '1', isAssembly: false },
          { id: '2', catalog: Catalog.Custom },
        ],
        disabled: true,
      },
      {
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
        disabled: true,
      },
      {
        selectedRowsData: [{ id: '1', isAssembly: true }],
        disabled: true,
      },
      {
        selectedRowsData: [{ id: '1', catalog: Catalog.TopazComponent }],
        disabled: false,
      },
    ].forEach((testcase) => {
      it('should handle a disabled state of replace button', () => {
        const takeoffAudtiTrailGridToolbarHelperService = TestBed.inject(TakeoffAuditTrailGridToolbarHelperService);
        jest
          .spyOn(takeoffAudtiTrailGridToolbarHelperService, 'isReplaceButtonDisabled')
          .mockImplementation((selectedRows) => {
            if (selectedRows === testcase.selectedRowsData) {
              return testcase.disabled;
            }

            return false;
          });
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
        let buttonIsDisabled = false;
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(buttonIsDisabled).toEqual(testcase.disabled);
      });
    });

    it('should always be visible', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');

      expect(item.visible).toEqual(true);
    });

    it('should emit the selected rows when replaceButton is clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }];
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });
      fixture.detectChanges();

      component.replaceSelectedRowClicked.emit = jest.fn();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      item.itemClicked('test');
      fixture.detectChanges();

      expect(component.replaceSelectedRowClicked.emit).toHaveBeenCalledWith({ id: '1', quantity: 10 } as any);
    });
  });

  it('should set estimateWbsTrees when ngOnInit is called', () => {
    const expectedWbsTrees: WorkBreakdownTree[] = [
      {
        id: 'testTreeId2',
        name: 'WorkBreakdown2',
        color: 'blue',
      },
      {
        id: 'testTreeId3',
        name: 'WorkBreakdown3',
        color: 'red',
      },
      {
        id: 'testTreeId4',
        name: 'WorkBreakdown4',
        color: 'green',
      },
    ];

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    jest.spyOn(hcuiEstimatesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(of(expectedWbsTrees));

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.estimateWbsTrees).toEqual(expectedWbsTrees);
  });

  describe('lengthAndCountCellLookupData() ', () => {
    it('should set showAnnotation on true if there is annotationGroupId for count column', () => {
      const cellData = {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { assemblyType: AssemblyType.Count, assemblyCount: 2, annotationGroupId: 2 },
      };

      const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyCount, isReadOnly: true, showAnnotationIcon: true });
    });

    it('should set showAnnotation on true if there is annotationGroupId for length column', () => {
      const cellData = {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { assemblyType: AssemblyType.Length, assemblyLength: 3, annotationGroupId: 2 },
      };

      const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyLength, isReadOnly: true, showAnnotationIcon: true });
    });

    [
      {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { measureType: ItemMeasureType.Length, quantity: 4 },
      },
      {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { measureType: ItemMeasureType.Count, quantity: 5 },
      },
    ].forEach((testcase) => {
      it('should set cellText with quantity for non assembly items', () => {
        const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: testcase.data.quantity, isReadOnly: false, showAnnotationIcon: false });
      });
    });

    [
      {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { measureType: ItemMeasureType.Count },
      },
      {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { measureType: ItemMeasureType.Length },
      },
    ].forEach((testcase) => {
      it('should set cellText with null when ItemMeasureType is different from column name', () => {
        const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: null, isReadOnly: true, showAnnotationIcon: false });
      });
    });

    [
      {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { measureType: ItemMeasureType.Length, quantity: 4, catalog: Catalog.Typical },
      },
      {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { measureType: ItemMeasureType.Count, quantity: 5, catalog: Catalog.Typical },
      },
    ].forEach((testcase) => {
      it('should set readonly for quantity length and count cells when typical header item', () => {
        const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: testcase.data.quantity, isReadOnly: true, showAnnotationIcon: false });
      });
    });
  });

  describe('onSelectionChanged', () => {
    it('should emit selected line item id when a single row is selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [
        { annotationGroupId: '1234', id: '1', quantity: 10 },
        <any>{ annotationGroupId: '1234', id: '2', quantity: 10 },
      ];

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });
      fixture.detectChanges();

      const selectedItemIdSpy = jest.spyOn(component.selectedItemId, 'emit');
      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ annotationGroupId: '1235', id: '3', quantity: 10 }],
      });
      fixture.detectChanges();

      expect(selectedItemIdSpy).toHaveBeenCalledWith('3');
    });

    it('should not emit selected line item id when a row is not selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [
        { annotationGroupId: '1234', id: '1', quantity: 10 },
        <any>{ annotationGroupId: '1234', id: '2', quantity: 10 },
      ];
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });
      fixture.detectChanges();

      const selectedItemIdSpy = jest.spyOn(component.selectedItemId, 'emit');
      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [
          { annotationGroupId: '1235', id: '3', quantity: 10 },
          { annotationGroupId: '1236', id: '4', quantity: 5 },
        ],
      });
      fixture.detectChanges();

      expect(selectedItemIdSpy).not.toHaveBeenCalled();
    });

    it('should not emit selected line item id when multiple rows are selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [
        { annotationGroupId: '1234', id: '1', quantity: 10 },
        <any>{ annotationGroupId: '1234', id: '2', quantity: 10 },
      ];
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });

      fixture.detectChanges();

      const selectedItemIdSpy = jest.spyOn(component.selectedItemId, 'emit');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(selectedItemIdSpy).not.toHaveBeenCalled();
    });

    it('should set selectedItemIds', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [
        { annotationGroupId: '1234', id: '1', quantity: 10 },
        { annotationGroupId: '1234', id: '2', quantity: 10 },
        { annotationGroupId: '1234', id: '3', quantity: 10 },
      ];

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });
      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [
          { annotationGroupId: '1234', id: '3', quantity: 10 },
          { annotationGroupId: '1234', id: '1', quantity: 10 },
        ],
      });
      fixture.detectChanges();

      expect(component.selectedItemIds).toEqual(['3', '1']);
    });
  });

  describe('Unlink audit trail item button', () => {
    [
      {
        tooltip: 'estimateTakeoffFeature.disabledUnlinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', annotationGroupId: null }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledUnlinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', annotationGroupId: '' }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledUnlinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [],
      },
      {
        tooltip: 'estimateTakeoffFeature.automaticBendUnlinkButtonToolTip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', annotationGroupId: 'annotationGroupId', isAutomaticFitting: true }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledUnlinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', annotationGroupId: 'annotationGroupId', catalog: Catalog.Typical }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledUnlinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [
          { id: '1', annotationGroupId: 'annotationGroupId' },
          { id: '2', annotationGroupId: 'annotationGroupId2', isAutomaticFitting: false },
        ],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledUnlinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [
          { id: '1', annotationGroupId: 'annotationGroupId', catalog: Catalog.Typical },
          { id: '2', annotationGroupId: 'annotationGroupId2', isAutomaticFitting: false },
        ],
      },
      {
        tooltip: 'estimateTakeoffFeature.unlinkButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', annotationGroupId: 'annotationGroupId', isAutomaticFitting: false }],
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of unlink button if button is ${testcase.state} `, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate').mockReturnValue(testcase.tooltip);

        const mockWindowEvent = {
          shiftKey: false,
        };
        (window as any).event = mockWindowEvent;

        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');
        let buttonTooltipText = '';
        item.tooltipText$.subscribe((tooltipText) => (buttonTooltipText = tooltipText));
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonTooltipText).toEqual(testcase.tooltip);
      });
    });

    [
      {
        message: 'item is unlinked',
        selectedRowsData: [{ id: '1', annotationGroupId: null }],
      },
      {
        message: 'item is typical',
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
      },
      {
        message: 'multiple items are selected but not include typical items',
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1' },
          { id: '2', annotationGroupId: 'groupId2' },
        ],
      },
      {
        message: 'multiple items are selected and includes typical items',
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1' },
          { id: '2', annotationGroupId: 'groupId2', catalog: Catalog.Typical },
        ],
      },
      {
        message: 'no items are selected',
        selectedRowsData: [],
      },
    ].forEach((testcase) => {
      it(`should be disabled if ${testcase.message}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');
        let buttonIsDisabled = false;
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(buttonIsDisabled).toEqual(true);
      });
    });

    [
      {
        message: 'item is linked and is assembly',
        selectedRowsData: [{ id: '1', annotationGroupId: 'groupId' }],
      },
      {
        message: 'item is linked and is not Typical',
        selectedRowsData: [{ id: '1', catalog: Catalog.Custom, annotationGroupId: 'groupId' }],
      },
    ].forEach((testcase) => {
      it(`should be enabled if ${testcase.message}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');
        let buttonIsDisabled = true;
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: testcase.selectedRowsData,
        });
        fixture.detectChanges();

        expect(buttonIsDisabled).toEqual(false);
      });
    });

    it('should be disabled if row has origin Automatic', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');
      let buttonIsDisabled = false;
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ isAutomaticFitting: true, id: '1' }] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toEqual(true);
    });

    it('should not be enabled if selected row does not have an annotation', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');
      let buttonIsDisabled = true;
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', annotationGroupId: null }] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toEqual(true);
    });

    [
      {
        hasGraphicalTakeoff: true,
        state: 'visible',
        visible: true,
      },
      {
        hasGraphicalTakeoff: false,
        state: 'invisible',
        visible: false,
      },
    ].forEach((testcase) => {
      it(`should be ${testcase.state}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.hasGraphicalTakeoff = testcase.hasGraphicalTakeoff;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');

        expect(item.visible).toEqual(testcase.visible);
      });
    });

    it(`should have the link-off.svg image`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');

      expect(item.imageSrc).toEqual('assets/estimation/images/link-off.svg');
    });

    it('should call unlinkLineItemsAnnotation when the icon is clicked', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const unlinkLineItemAnnotationSpy = jest.spyOn(takeoffOrchestratorApi, 'unlinkLineItemAnnotation');

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');

      const selectedRow = { id: '1', annotationGroupId: 'annotationGroupId1', estimateId: 'estId1' };
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [selectedRow],
      });
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(unlinkLineItemAnnotationSpy).toHaveBeenCalledWith({
        estimateLineItemId: selectedRow.id,
        estimateId: selectedRow.estimateId,
        annotationGroupId: selectedRow.annotationGroupId,
      });
      expect(unlinkLineItemAnnotationSpy).toHaveBeenCalledTimes(1);
    });

    it('should show the spinner while unlinking is done on the server', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const selectedRow = { id: '1', annotationGroupId: 'annotationGroupId1', estimateId: 'estId1' };
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedRow] });
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

      component.unlinkLineItemAnnotation();
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(true);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    [
      { isUnlinkedSuccessfully: true, linkSuccessResult: null },
      { isUnlinkedSuccessfully: true, linkSuccessResult: undefined },
      {
        isUnlinkedSuccessfully: false,
        linkSuccessResult: {
          success: true,
          estimateLineItemId: '',
          annotationGroupId: 'annotationGroupId',
          itemDescription: '',
        },
      },
    ].forEach((testcase) => {
      it(`should call refreshGrid when isUnlinkedSuccessfully$ is ${testcase.isUnlinkedSuccessfully} and linkSuccessResult$ is ${testcase.linkSuccessResult}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
        jest
          .spyOn(takeoffOrchestratorApi, 'isUnlinkedSuccessfully$', 'get')
          .mockReturnValue(of(testcase.isUnlinkedSuccessfully));
        jest.spyOn(takeoffOrchestratorApi, 'linkSuccessResult$', 'get').mockReturnValue(of(testcase.linkSuccessResult));

        const component = fixture.componentInstance;
        component.refreshGrid = jest.fn();
        component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

        fixture.detectChanges();

        expect(component.refreshGrid).toHaveBeenCalledTimes(1);
      });
    });

    [
      { isUnlinkedSuccessfully: true, linkSuccessResult: null },
      { isUnlinkedSuccessfully: true, linkSuccessResult: undefined },
      {
        isUnlinkedSuccessfully: false,
        linkSuccessResult: {
          success: true,
          estimateLineItemId: '',
          annotationGroupId: 'annotationGroupId',
          itemDescription: '',
        },
      },
    ].forEach((testcase) => {
      it(`should stop the spinner when isUnlinkedSuccessfully$ is ${testcase.isUnlinkedSuccessfully} and linkSuccessResult$ is ${testcase.linkSuccessResult}`, () => {
        const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
        jest
          .spyOn(takeoffOrchestratorApi, 'isUnlinkedSuccessfully$', 'get')
          .mockReturnValue(of(testcase.isUnlinkedSuccessfully));
        jest.spyOn(takeoffOrchestratorApi, 'linkSuccessResult$', 'get').mockReturnValue(of(testcase.linkSuccessResult));

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
        const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

        fixture.detectChanges();

        const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(spinner.mepSpinner).toEqual(false);
        expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
        expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
      });
    });

    [
      { isUnlinkedSuccessfully: false, linkSuccessResult: null },
      { isUnlinkedSuccessfully: false, linkSuccessResult: undefined },
      {
        isUnlinkedSuccessfully: false,
        linkSuccessResult: {
          success: false,
          estimateLineItemId: '',
          annotationGroupId: 'annotationGroupId',
          itemDescription: '',
        },
      },
      {
        isUnlinkedSuccessfully: false,
        linkSuccessResult: { success: true, estimateLineItemId: '', annotationGroupId: null, itemDescription: '' },
      },
      {
        isUnlinkedSuccessfully: false,
        linkSuccessResult: { success: true, estimateLineItemId: '', annotationGroupId: undefined, itemDescription: '' },
      },
    ].forEach((testcase) => {
      it(`should not call refreshGrid when isUnlinkedSuccessfully$ is ${testcase.isUnlinkedSuccessfully} and linkSuccessResult$ is ${testcase.linkSuccessResult}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
        jest
          .spyOn(takeoffOrchestratorApi, 'isUnlinkedSuccessfully$', 'get')
          .mockReturnValue(of(testcase.isUnlinkedSuccessfully));
        jest.spyOn(takeoffOrchestratorApi, 'linkSuccessResult$', 'get').mockReturnValue(of(testcase.linkSuccessResult));

        const component = fixture.componentInstance;
        component.refreshGrid = jest.fn();
        component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

        fixture.detectChanges();

        expect(component.refreshGrid).not.toHaveBeenCalled();
      });
    });

    it('should stop the spinner when unlinkErrorInformation$ is not null', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest
        .spyOn(takeoffOrchestratorApi, 'unlinkErrorInformation$', 'get')
        .mockReturnValue(of({ errorMessage: 'My error' }));

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    it('unlink button should be disabled if unlink succeeded', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchestratorApi, 'isUnlinkedSuccessfully$', 'get').mockReturnValue(of(true));

      const component = fixture.componentInstance;
      fixture.detectChanges();

      let disableUnlinkButton: boolean;
      const unlinkButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'unlink');
      unlinkButton.disableItem$.subscribe((disabled) => (disableUnlinkButton = disabled));

      expect(disableUnlinkButton).toEqual(true);
    });
  });

  describe('refreshGridWithoutDataReload', () => {
    it('should not attempt to refresh if mepGrid is not initialized', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = {
        dxGrid: {
          instance: {
            getScrollable: jest.fn().mockReturnValue(null),
          },
        },
      } as any;

      // Act
      component.refreshGridWithoutDataReload();

      // Assert
      expect(component.mepGrid.dxGrid.instance.getScrollable).not.toHaveBeenCalled();
    });

    it('should refresh the grid by manipulating the scrollable position', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      // Setup mock grid instance with scrollable
      const scrollToSpy = jest.fn();
      const scrollable = {
        scrollTop: jest.fn().mockReturnValue(100),
        scrollTo: scrollToSpy,
      };

      component.mepGrid = {
        dxGrid: {
          instance: {
            getScrollable: jest.fn().mockReturnValue(scrollable),
          },
        },
      } as any;

      // Use fake timers to test setTimeout
      jest.useFakeTimers();

      // Execute the method
      component.refreshGridWithoutDataReload();

      // Fast-forward setTimeout
      jest.advanceTimersByTime(100);

      // Verify the scrollable was manipulated correctly
      expect(scrollable.scrollTop).toHaveBeenCalled();
      expect(scrollToSpy).toHaveBeenCalledTimes(2);
      expect(scrollToSpy).toHaveBeenNthCalledWith(1, 101); // Current position + 1
      expect(scrollToSpy).toHaveBeenNthCalledWith(2, 100); // Back to original position

      // Cleanup
      jest.useRealTimers();
    });

    it('should do nothing if scrollable is not available', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      // Setup mock grid with no scrollable
      component.mepGrid = {
        dxGrid: {
          instance: {
            getScrollable: jest.fn().mockReturnValue(null),
          },
        },
      } as any;

      // Use fake timers
      jest.useFakeTimers();

      // Execute the method
      component.refreshGridWithoutDataReload();

      // Fast-forward setTimeout
      jest.advanceTimersByTime(100);

      // Verify that getScrollable was called but no further actions were taken
      expect(component.mepGrid.dxGrid.instance.getScrollable).toHaveBeenCalled();

      // Cleanup
      jest.useRealTimers();
    });

    it('should call refreshGridWithoutDataReload when gridRefreshTrigger signal emits', () => {
      //Arrange
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const refreshSpy = jest.spyOn(component, 'refreshGridWithoutDataReload').mockImplementation();
      fixture.detectChanges();

      // Act
      gridRefreshSignal.set(1);
      fixture.detectChanges();

      // Assert
      expect(refreshSpy).toHaveBeenCalled();
    });
  });

  describe('GridRefreshService integration', () => {
    it('should subscribe to the GridRefreshService trigger', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      // Act
      fixture.detectChanges();

      // Assert
      expect(gridRefreshService.getGridRefreshTrigger).toHaveBeenCalled();
    });

    it('should respond to GridRefreshService signals', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const refreshSpy = jest.spyOn(component, 'refreshGridWithoutDataReload').mockImplementation();
      fixture.detectChanges();

      // Act
      gridRefreshSignal.set(1);
      fixture.detectChanges();

      // Assert
      expect(refreshSpy).toHaveBeenCalled();
    });
  });

  describe('Link audit trail item button', () => {
    [
      {
        tooltip: 'estimateTakeoffFeature.linkButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', annotationGroupId: null }],
      },
      {
        tooltip: 'estimateTakeoffFeature.linkButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', annotationGroupId: '' }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledLinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', annotationGroupId: 'annotationGroupId' }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledLinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', annotationGroupId: null, catalog: Catalog.Typical }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledLinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [
          { id: '1', annotationGroupId: null, catalog: Catalog.Custom },
          { id: '2', annotationGroupId: null, catalog: Catalog.Assemblies },
        ],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledLinkButtonTooltip',
        state: 'disabled',
        selectedRowsData: [],
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of link button if button is ${testcase.state} `, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate').mockReturnValue(testcase.tooltip);

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');
        let buttonTooltipText = '';
        item.tooltipText$.subscribe((tooltipText) => (buttonTooltipText = tooltipText));
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonTooltipText).toEqual(testcase.tooltip);
      });
    });

    [
      {
        message: 'no row has been selected',
        selectedRowsData: [],
      },
      {
        message: 'is typical item selected',
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
      },
      {
        message: 'selected row has annotation',
        selectedRowsData: [{ id: '1', annotationGroupId: 'annotationId' }],
      },
      {
        message: 'multiple rows have been selected with no typical',
        selectedRowsData: [
          { id: '1', annotationGroupId: null, catalog: Catalog.Custom },
          { id: '2', annotationGroupId: null, catalog: Catalog.Assemblies },
        ],
      },
      {
        message: 'multiple rows have been selected with typical included',
        selectedRowsData: [
          { id: '1', annotationGroupId: null, catalog: Catalog.Custom },
          { id: '2', annotationGroupId: null, catalog: Catalog.Typical },
        ],
      },
    ].forEach((testcase) => {
      it(`should be disabled if ${testcase.message}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');
        let buttonIsDisabled = false;
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(buttonIsDisabled).toEqual(true);
      });
    });

    [
      {
        message: 'selected row is an assembly and is unliked',
        selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies, annotationGroupId: null }],
      },
      {
        message: 'selected row is any item except typicals and is unlinked',
        selectedRowsData: [{ id: '1', catalog: Catalog.Custom, annotationGroupId: null }],
      },
    ].forEach((testcase) => {
      it(`should be enabled if ${testcase.message}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');
        let buttonIsDisabled = false;
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: testcase.selectedRowsData,
        });
        fixture.detectChanges();

        expect(buttonIsDisabled).toEqual(false);
      });
    });

    [
      {
        hasGraphicalTakeoff: true,
        state: 'visible',
        visible: true,
      },
      {
        hasGraphicalTakeoff: false,
        state: 'invisible',
        visible: false,
      },
    ].forEach((testcase) => {
      it(`should be ${testcase.state}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.hasGraphicalTakeoff = testcase.hasGraphicalTakeoff;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

        expect(item.visible).toEqual(testcase.visible);
      });
    });

    it(`should have the link.svg image`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

      expect(item.imageSrc).toEqual('assets/estimation/images/link.svg');
    });

    describe('linkAnnotation', () => {
      it(`should call linkAnnotation with Count Takeoff Annotation when the icon is clicked and
          estimate line item has measure type count`, () => {
        initComponent();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

        const selectedRow = {
          id: '1',
          annotationGroupId: null,
          estimateId: 'estId1',
          measureType: ItemMeasureType.Count,
          itemDescription: 'description',
        } as EstimateLineItem;

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [selectedRow],
        });

        item.itemClicked(undefined);
        fixture.detectChanges();

        expect(estimateTakeoffFacade.linkAnnotation).toHaveBeenCalledWith(
          '1',
          'description',
          AnnotationGroupType.manualCountTakeoff
        );
        expect(estimateTakeoffFacade.linkAnnotation).toBeCalledTimes(1);
      });

      it(`should call linkAnnotation with Count Takeoff Annotation when the icon is clicked and
          estimate line item is assembly with type Count`, () => {
        initComponent();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

        const selectedRow = {
          id: '1',
          annotationGroupId: null,
          estimateId: 'estId1',
          isAssembly: true,
          assemblyType: AssemblyType.Count,
          itemDescription: 'description',
        } as EstimateLineItem;

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [selectedRow],
        });

        item.itemClicked(undefined);
        fixture.detectChanges();

        expect(estimateTakeoffFacade.linkAnnotation).toHaveBeenCalledWith(
          '1',
          'description',
          AnnotationGroupType.manualCountTakeoff
        );
        expect(estimateTakeoffFacade.linkAnnotation).toHaveBeenCalledTimes(1);
      });

      it(`should call linkAnnotation with Length Takeoff Annotation when the icon is clicked and
          estimate line item has measure type length`, () => {
        initComponent();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

        const selectedRow = {
          id: '1',
          annotationGroupId: null,
          estimateId: 'estId1',
          measureType: ItemMeasureType.Length,
          itemDescription: 'description',
        } as EstimateLineItem;

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [selectedRow],
        });

        item.itemClicked(undefined);
        fixture.detectChanges();

        expect(estimateTakeoffFacade.linkAnnotation).toHaveBeenCalledWith(
          '1',
          'description',
          AnnotationGroupType.lengthTakeoff
        );
        expect(estimateTakeoffFacade.linkAnnotation).toHaveBeenCalledTimes(1);
      });

      [AssemblyType.Length, AssemblyType.LengthAndCount].forEach((assemblyType) => {
        it(`should call linkAnnotation with Length Takeoff Annotation when the icon is clicked and
             estimate line item is assembly with type ${assemblyType}`, () => {
          initComponent();
          const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
            .componentInstance as MEPGridComponent;
          const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

          const selectedRow = {
            id: '1',
            annotationGroupId: null,
            estimateId: 'estId1',
            isAssembly: true,
            assemblyType,
            itemDescription: 'description',
          } as EstimateLineItem;

          mepGrid.gridOptions.onSelectionChanged(<any>{
            selectedRowsData: [selectedRow],
          });

          item.itemClicked(undefined);
          fixture.detectChanges();

          expect(estimateTakeoffFacade.linkAnnotation).toHaveBeenCalledWith(
            '1',
            'description',
            AnnotationGroupType.lengthTakeoff
          );
          expect(estimateTakeoffFacade.linkAnnotation).toHaveBeenCalledTimes(1);
        });
      });

      it('link button should be disabled if link succeeded', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);

        const linkSuccessResult = {
          success: true,
          estimateLineItemId: '',
          annotationGroupId: 'annotationGroupId',
          itemDescription: '',
        };
        jest.spyOn(takeoffOrchestratorApi, 'linkSuccessResult$', 'get').mockReturnValue(of(linkSuccessResult));

        const component = fixture.componentInstance;
        fixture.detectChanges();

        let disableLinkButton: boolean;
        const linkButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'link');
        linkButton.disableItem$.subscribe((disabled) => (disableLinkButton = disabled));

        expect(disableLinkButton).toEqual(true);
      });
    });
  });

  describe('Delete with saga flow', () => {
    it('should call reloadGrid when isDeleteTakeoffSuccessfully$ is true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchestratorApi, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));
      jest.spyOn(takeoffOrchestratorApi, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();

      fixture.detectChanges();

      expect(component.reloadGrid).toHaveBeenCalledTimes(1);
    });

    it('should clear selection, reset page index, reload data source and repaint grid when isDeleteTakeoffSuccessfully$ is true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchestratorApi, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));
      jest.spyOn(takeoffOrchestratorApi, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const mockGridInstance = {
        clearSelection: jest.fn(),
        pageIndex: jest.fn(),
        getDataSource: jest.fn().mockReturnValue({
          reload: jest.fn(),
        }),
        repaint: jest.fn(),
      };

      component.mepGrid = {
        dxGrid: {
          instance: mockGridInstance,
        },
      } as any;

      fixture.detectChanges();

      expect(mockGridInstance.clearSelection).toHaveBeenCalledTimes(1);
      expect(mockGridInstance.pageIndex).toHaveBeenCalledWith(0);
      expect(mockGridInstance.pageIndex).toHaveBeenCalledTimes(1);
      expect(mockGridInstance.getDataSource).toHaveBeenCalledTimes(1);
      expect(mockGridInstance.getDataSource().reload).toHaveBeenCalledTimes(1);
      expect(mockGridInstance.repaint).toHaveBeenCalledTimes(1);
    });

    it('should stop the spinner when isDeleteTakeoffSuccessfully$ is true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchestratorApi, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));
      jest.spyOn(takeoffOrchestratorApi, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const component = fixture.componentInstance;
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call reloadGrid and stop the spinner when isDeleteTakeoffSuccessfully$ is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchestratorApi, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(false));
      jest.spyOn(takeoffOrchestratorApi, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      expect(component.reloadGrid).not.toHaveBeenCalled();
      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });

    it('should call startDeleteTakeoff and start the spinner when estimateLineItem.isAutomaticFitting is false on deleteSelectedRows', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const startDeleteTakeoffSpy = jest.spyOn(takeoffOrchestratorApi, 'startDeleteTakeoff');

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const selectedRowData = { id: '123456', annotationGroupId: '789', estimateId: '112', isAutomaticFitting: false };
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '31', quantity: 10 }, selectedRowData],
        },
      });
      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue([selectedRowData]),
          },
        },
      };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedRowData] });
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();
      fixture.detectChanges();

      component.deleteSelectedRows();

      const expectedDeleteItem = {
        estimateLineItemIdList: [selectedRowData.id],
        annotationGroupIdList: [selectedRowData.annotationGroupId],
        estimateId: selectedRowData.estimateId,
      };
      expect(startDeleteTakeoffSpy).toHaveBeenCalledWith(expectedDeleteItem);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(true);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    it('should call startDeleteTakeoff and start the spinner when estimateLineItem.isAutomaticFitting is true but has no annotation on deleteSelectedRows', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const startDeleteTakeoffSpy = jest.spyOn(takeoffOrchestratorApi, 'startDeleteTakeoff');

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const selectedRowData = { id: '123456', estimateId: '112', isAutomaticFitting: true };
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '31', quantity: 10 }, selectedRowData],
        },
      });
      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue([selectedRowData]),
          },
        },
      };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedRowData] });
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();
      fixture.detectChanges();

      component.deleteSelectedRows();

      const expectedDeleteItem = {
        estimateLineItemIdList: [selectedRowData.id],
        annotationGroupIdList: [],
        estimateId: selectedRowData.estimateId,
      };
      expect(startDeleteTakeoffSpy).toHaveBeenCalledWith(expectedDeleteItem);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(true);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    it(`should call startDeleteTakeoff when estimateLineItem.isAutomaticFitting is true on deleteSelectedRows`, () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const startDeleteTakeoffSpy = jest.spyOn(takeoffOrchestratorApi, 'startDeleteTakeoff');

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const selectedRowData = {
        id: '123456',
        annotationGroupId: '789',
        estimateId: '112',
        isAutomaticFitting: true,
      };
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '31', quantity: 10 }, selectedRowData],
        },
      });
      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue([selectedRowData]),
            deselectAll() {},
          },
        },
      };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedRowData] });
      fixture.detectChanges();

      component.deleteSelectedRows();

      const expectedDeleteItem = {
        estimateLineItemIdList: [selectedRowData.id],
        annotationGroupIdList: [],
        estimateId: selectedRowData.estimateId,
      };

      expect(startDeleteTakeoffSpy).toHaveBeenCalledWith(expectedDeleteItem);
    });

    it('should stop the spinner when deleteErrorInformation$ is defined', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchestratorApi, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
      jest
        .spyOn(takeoffOrchestratorApi, 'deleteErrorInformation$', 'get')
        .mockReturnValue(of({ errorMessage: 'error on delete' }));

      const component = fixture.componentInstance;
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    [
      { deleteErrorInformation: { errorMessage: null } },
      { deleteErrorInformation: { errorMessage: undefined } },
      { deleteErrorInformation: undefined },
      { deleteErrorInformation: null },
      { deleteErrorInformation: { errorMessage: undefined } },
    ].forEach((item) => {
      it(`should not call reloadGrid and stop the spinner when deleteErrorInformation$ is undefined`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
        jest.spyOn(takeoffOrchestratorApi, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
        jest
          .spyOn(takeoffOrchestratorApi, 'deleteErrorInformation$', 'get')
          .mockReturnValue(of(item.deleteErrorInformation));

        const component = fixture.componentInstance;
        component.reloadGrid = jest.fn();
        const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

        fixture.detectChanges();

        expect(component.reloadGrid).not.toHaveBeenCalled();
        expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
      });
    });

    it('should call reloadGrid and stop the spinner when deleteErrorInformation$ is defined', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);

      jest.spyOn(takeoffOrchestratorApi, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
      jest
        .spyOn(takeoffOrchestratorApi, 'deleteErrorInformation$', 'get')
        .mockReturnValue(of({ errorMessage: 'error on delete' }));

      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      expect(component.reloadGrid).toHaveBeenCalled();
      expect(onToggleSpinnerSpy).toHaveBeenCalled();
    });
  });

  describe('Edit Assembly, Designation Or Typical', () => {
    it('should call assemblySelectedForEdit (or not, depending on data) when itemClicked and item selected is an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);

      fixture.detectChanges();

      const toolbarItem = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'editAssemblyDesignationOrTypical'
      );

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', quantity: 10 }]),
        },
      };

      let assemblyProperties = { itemFrequency: 0 };
      assemblyTakeoffFacade.assemblySelectedForEdit = jest.fn();
      assemblyTakeoffService.getAssemblyContents = () =>
        of([{ assemblyProperties: assemblyProperties } as EstimateLineItem]);

      toolbarItem.itemClicked({});
      expect(assemblyTakeoffFacade.assemblySelectedForEdit).not.toHaveBeenCalled();
      expect(selectedItemsSignalService.setSelectedItems).not.toHaveBeenCalled();

      assemblyProperties.itemFrequency = 1;
      toolbarItem.itemClicked({});
      expect(assemblyTakeoffFacade.assemblySelectedForEdit).toHaveBeenCalled();
      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([
        { id: '1', quantity: 10 },
      ] as EstimateLineItem[]);
    });

    it('should call assemblySelectedForEdit and set selected items when editing a designation item', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);

      fixture.detectChanges();

      const toolbarItem = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'editAssemblyDesignationOrTypical'
      );

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest
            .fn()
            .mockReturnValue([{ id: '1', quantity: 10, assemblyCategory: AssemblyCategory.Designation }]),
        },
      };

      let assemblyProperties = { itemFrequency: 0 };
      assemblyTakeoffFacade.assemblySelectedForEdit = jest.fn();
      assemblyTakeoffService.getAssemblyContents = () =>
        of([{ assemblyProperties: assemblyProperties } as EstimateLineItem]);

      toolbarItem.itemClicked({});
      expect(assemblyTakeoffFacade.assemblySelectedForEdit).toHaveBeenCalled();
      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalled();
    });

    it('should call openEditTypicalsDialog when itemClicked and item selected is a typical', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const toolbarItem = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'editAssemblyDesignationOrTypical'
      );

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest
            .fn()
            .mockReturnValue([{ id: '1', itemDescription: 'typicalName', catalog: Catalog.Typical }]),
        },
      };

      const selectedTypical = {
        id: '1',
        itemDescription: 'typicalName',
        catalog: Catalog.Typical,
      };

      jest.spyOn(component, 'openEditTypicalsDialog');

      toolbarItem.itemClicked({});
      expect(component.openEditTypicalsDialog).toHaveBeenCalledWith(selectedTypical);
    });

    [
      { selectedRows: [{ catalog: Catalog.Typical }], disabled: false },
      { selectedRows: [{ isAssembly: true, assemblyCategory: AssemblyCategory.Assembly }], disabled: false },
      { selectedRows: [{ isAssembly: true, assemblyCategory: AssemblyCategory.Designation }], disabled: false },
      {
        selectedRows: [
          { catalog: Catalog.Typical },
          { isAssembly: true, assemblyCategory: AssemblyCategory.Designation },
        ],
        disabled: true,
      },
      { selectedRows: [{ catalog: Catalog.TopazComponent }], disabled: true },
    ].forEach((testcase) => {
      it('should disable the editAssemblyDesignationOrTypical button based on selected rows', () => {
        const takeoffAudtiTrailGridToolbarHelperService = TestBed.inject(TakeoffAuditTrailGridToolbarHelperService);
        jest
          .spyOn(takeoffAudtiTrailGridToolbarHelperService, 'isEditButtonDisabled')
          .mockImplementation((selectedRows) => {
            if (selectedRows === testcase.selectedRows) {
              return testcase.disabled;
            }

            return false;
          });
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const toolbarItem = mepGrid.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'editAssemblyDesignationOrTypical'
        );

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRows });

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue(testcase.selectedRows),
          },
        };

        const emits = [];
        toolbarItem.disableItem$.subscribe((disabled) => emits.push(disabled));

        expect(emits).toEqual([testcase.disabled]);
      });
    });

    [
      {
        selectedRows: [],
        nonGraphicalTypicalEnabled: true,
        graphicalTypicalEnabled: true,
        designationEnabled: true,
        hasGraphicalTakeoff: false,
        translationText: `${featureScopeName}.disabledEditAssemblyDesignationOrTypicalButtonTooltip`,
      },
      {
        selectedRows: [{ catalog: Catalog.Typical }, { isAssembly: true }],
        nonGraphicalTypicalEnabled: true,
        graphicalTypicalEnabled: true,
        designationEnabled: false,
        hasGraphicalTakeoff: false,
        translationText: `${featureScopeName}.disabledEditAssemblyOrTypicalButtonTooltip`,
      },
      {
        selectedRows: [
          { catalog: Catalog.TopazComponent },
          { isAssembly: true, assemblyCategory: AssemblyCategory.Designation },
        ],
        nonGraphicalTypicalEnabled: true,
        graphicalTypicalEnabled: false,
        designationEnabled: true,
        hasGraphicalTakeoff: true,
        translationText: `${featureScopeName}.disabledEditAssemblyOrDesignationButtonTooltip`,
      },
      {
        selectedRows: [{ catalog: Catalog.TopazComponent }],
        nonGraphicalTypicalEnabled: false,
        graphicalTypicalEnabled: false,
        designationEnabled: false,
        hasGraphicalTakeoff: false,
        translationText: `${featureScopeName}.disabledEditAssemblyButtonTooltip`,
      },
    ].forEach((testcase) => {
      it('should show disabled tooltip text for different type of invalid edit of assembly, designation or typical', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === FeatureFlags.TruEst_DEV_Typicals) {
            return signal(testcase.nonGraphicalTypicalEnabled);
          }
          if (flag === FeatureFlags.TruEst_DEV_TypicalsGraphicalTakeoff) {
            return signal(testcase.graphicalTypicalEnabled);
          }
          if (flag === FeatureFlags.TruEst_Designations) {
            return signal(testcase.designationEnabled);
          }
          return signal(true);
        });
        const takeoffAudtiTrailGridToolbarHelperService = TestBed.inject(TakeoffAuditTrailGridToolbarHelperService);
        jest
          .spyOn(takeoffAudtiTrailGridToolbarHelperService, 'getEditButtonTooltip')
          .mockImplementation(
            (
              selectedRows,
              isTypicalsEnabled,
              isDesignationsEnabled,
              hasGraphicalTakeoff,
              isTypicalsGraphicalTakeoffEnabled
            ) => {
              if (
                selectedRows === testcase.selectedRows &&
                isTypicalsEnabled === testcase.nonGraphicalTypicalEnabled &&
                isDesignationsEnabled === testcase.designationEnabled &&
                hasGraphicalTakeoff === testcase.hasGraphicalTakeoff &&
                isTypicalsGraphicalTakeoffEnabled === testcase.graphicalTypicalEnabled
              ) {
                return testcase.translationText;
              }

              return '';
            }
          );
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.hasGraphicalTakeoff = testcase.hasGraphicalTakeoff;

        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const toolbarItem = mepGrid.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'editAssemblyDesignationOrTypical'
        );

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRows });

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue(testcase.selectedRows),
          },
        };

        const emits = [];
        toolbarItem.tooltipText$.subscribe((tooltipText) => emits.push(tooltipText));

        expect(emits[0]).toEqual(testcase.translationText);
      });
    });
  });

  it('should prevent default action when CTRL+A is pressed', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    const preventDefaultSpy = jest.fn();
    const mockWindowEvent = {
      which: 65, // "A" key
      keyCode: 65,
      ctrlKey: true,
      preventDefault: preventDefaultSpy,
    };

    (window as any).event = mockWindowEvent;

    fixture.detectChanges();

    component.onCtrlAShortcut();

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('should not prevent default action when other keys are pressed', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    const preventDefaultSpy = jest.fn();
    const mockWindowEvent = {
      which: 66, // "B" key
      keyCode: 66,
      ctrlKey: true,
      preventDefault: preventDefaultSpy,
    };

    (window as any).event = mockWindowEvent;

    fixture.detectChanges();

    component.onCtrlAShortcut();

    expect(preventDefaultSpy).not.toHaveBeenCalled();
  });

  it('should call deleteSelectedRows when isMultipleDeleteEnabled is false', () => {
    let dialogService = TestBed.inject(MepDialogService);
    jest.spyOn(dialogService, 'deleteMultipleItemsConfirmation').mockReturnValue({ afterClosed$: of(false) });
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_MultipleDeleteAuditTrail') {
        return signal(false);
      }
      return signal(true);
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const toolbarItem = component.gridOptions.toolbarOptions.items.find((item) => item.template === 'deleteAction');
    jest.spyOn(component, 'deleteSelectedRows').mockImplementation();

    toolbarItem.itemClicked({});

    expect(component.deleteSelectedRows).toHaveBeenCalled();
  });

  it('should open delete dialog and call deleteSelectedRows when isMultipleDeleteEnabled is true and dialog result is true', () => {
    let dialogService = TestBed.inject(MepDialogService);
    jest.spyOn(dialogService, 'deleteMultipleItemsConfirmation').mockReturnValue({ afterClosed$: of(true) });
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_MultipleDeleteAuditTrail') {
        return signal(true);
      }
      return signal(true);
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const toolbarItem = component.gridOptions.toolbarOptions.items.find((item) => item.template === 'deleteAction');
    jest.spyOn(component, 'deleteSelectedRows').mockImplementation();

    toolbarItem.itemClicked({});

    expect(component.deleteSelectedRows).toHaveBeenCalled();
  });

  it('should not call deleteSelectedRows when isMultipleDeleteEnabled is true and dialog result is false', () => {
    let dialogService = TestBed.inject(MepDialogService);
    jest.spyOn(dialogService, 'deleteMultipleItemsConfirmation').mockReturnValue({ afterClosed$: of(false) });
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_MultipleDeleteAuditTrail') {
        return signal(true);
      }
      return signal(true);
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const toolbarItem = component.gridOptions.toolbarOptions.items.find((item) => item.template === 'deleteAction');
    jest.spyOn(component, 'deleteSelectedRows').mockImplementation();

    toolbarItem.itemClicked({});

    expect(component.deleteSelectedRows).not.toHaveBeenCalled();
  });

  it('should call reloadGrid and auditTrailRowUpdated when updateTakeoffSuccess$ emits and FF isUpdateFaultToleranceEnabled is true', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
        return signal(true);
      }
      return signal(false);
    });

    const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
    const annotationGroupIds = ['group-1', 'group-2', 'group-3'];
    graphicalTakeoffFacade.updateTakeoffSuccess$ = new BehaviorSubject(annotationGroupIds);

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const expandedRowDetails = [
      {
        lineItemId: 'line-1',
        lineItems: [{ annotationGroupId: 'group-1' } as any],
        rowUpdated: false,
        selectedWbsCategoryName: 'category1',
      },
      {
        lineItemId: 'line-2',
        lineItems: [{ annotationGroupId: 'group-3' } as any],
        rowUpdated: false,
        selectedWbsCategoryName: 'category2',
      },
    ];
    estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(expandedRowDetails);
    estimateTakeoffFacade.auditTrailRowUpdated = jest.fn();

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.reloadGrid = jest.fn();

    fixture.detectChanges();

    expect(component.reloadGrid).toHaveBeenCalled();
    expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('line-1');
    expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('line-2');
    expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledTimes(2);
  });

  it('should not call reloadGrid when updateTakeoffSuccess$ emits and FF isUpdateFaultToleranceEnabled is false', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
        return signal(false);
      }
      return signal(true);
    });

    const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
    graphicalTakeoffFacade.updateTakeoffSuccess$ = new BehaviorSubject(['group-1', 'group-2']);

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of([]);
    estimateTakeoffFacade.auditTrailRowUpdated = jest.fn();

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.reloadGrid = jest.fn();

    fixture.detectChanges();

    expect(component.reloadGrid).not.toHaveBeenCalled();
    expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
  });

  it('should not call auditTrailRowUpdated for rows without matching annotation group IDs', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
        return signal(true);
      }
      return signal(false);
    });

    const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
    const annotationGroupIds = ['group-1', 'group-2', 'group-3'];
    graphicalTakeoffFacade.updateTakeoffSuccess$ = new BehaviorSubject(annotationGroupIds);

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const expandedRowDetails = [
      {
        lineItemId: 'line-1',
        lineItems: [{ annotationGroupId: 'group-4' } as any, { annotationGroupId: 'group-5' } as any],
        rowUpdated: false,
        selectedWbsCategoryName: 'category1',
      },
      {
        lineItemId: 'line-2',
        lineItems: [{ annotationGroupId: 'group-6' } as any],
        rowUpdated: false,
        selectedWbsCategoryName: 'category2',
      },
    ];
    estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(expandedRowDetails);
    estimateTakeoffFacade.auditTrailRowUpdated = jest.fn();

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.reloadGrid = jest.fn();

    fixture.detectChanges();

    expect(component.reloadGrid).toHaveBeenCalled();
    expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
  });

  describe('change Work Breakdowns toolbar button', () => {
    [
      {
        selection: [],
        expectedDisabled: true,
        state: 'it contains no selection',
      },
      {
        selection: [{ catalog: Catalog.Assemblies }],
        expectedDisabled: false,
        state: 'selection contains assemblies',
      },
      {
        selection: [{ catalog: Catalog.Typical }, { catalog: Catalog.Assemblies }],
        expectedDisabled: true,
        state: 'selection contains a typical',
      },
    ].forEach((testcase) => {
      it(`should be ${testcase.expectedDisabled ? 'disabled' : 'enabled'} when ${testcase.state}`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_DEV_ChangeWorkBreakdowns') {
            return signal(true);
          }
          return signal(true);
        });

        initComponent();

        const changeWorkBreakdownsButton = component.gridOptions.toolbarOptions.items.find(
          (x) => x.id === 'changeWorkBreakdowns'
        );
        let buttonIsDisabled: boolean | undefined;

        changeWorkBreakdownsButton.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

        component.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: testcase.selection,
        });
        fixture.detectChanges();
        expect(buttonIsDisabled).toBe(testcase.expectedDisabled);
      });

      [
        {
          selectedRowsData: [{ catalog: Catalog.Assemblies }],
          tooltip: 'estimateTakeoffFeature.changeWorkBreakdowns.enabledTooltip',
          state: 'selection contains assemblies',
        },
        {
          selectedRowsData: [{ catalog: Catalog.Typical }],
          tooltip: 'estimateTakeoffFeature.changeWorkBreakdowns.invalidSelectionTooltip',
          state: 'selection contains a typical',
        },
        {
          selectedRowsData: [],
          tooltip: 'estimateTakeoffFeature.changeWorkBreakdowns.disabledTooltip',
          state: 'it contains no selection',
        },
      ].forEach((testcase) => {
        it(`should provide a translated tooltip text when ${testcase.state}`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
            if (arg === 'TruEst_DEV_ChangeWorkBreakdowns') {
              return signal(true);
            }
            return signal(true);
          });

          initComponent();

          const translateService = TestBed.inject(TranslocoService);
          const translateSpy = jest.spyOn(translateService, 'translate');
          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'changeWorkBreakdowns');
          item.tooltipText$.subscribe();

          component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });

          fixture.detectChanges();

          expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        });
      });

      [
        {
          isChangeWorkBreakdownsEnabled: true,
          expectedVisibility: true,
        },
        {
          isChangeWorkBreakdownsEnabled: false,
          expectedVisibility: false,
        },

        {
          isChangeWorkBreakdownsEnabled: undefined,
          expectedVisibility: false,
        },
        {
          isChangeWorkBreakdownsEnabled: null,
          expectedVisibility: false,
        },
      ].forEach((testcase) => {
        it(`should be ${testcase.expectedVisibility ? 'visible' : 'hidden'} when the feature flag is ${
          testcase.isChangeWorkBreakdownsEnabled ? 'enabled' : 'disabled'
        }`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
            if (arg === 'TruEst_DEV_ChangeWorkBreakdowns') {
              return signal(testcase.isChangeWorkBreakdownsEnabled);
            }
            return signal(true);
          });

          initComponent();

          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'changeWorkBreakdowns');
          expect(item.visible).toBe(testcase.expectedVisibility);
        });
      });

      it('should emit isChangeWorkBreakdownsPopUpVisible and set selected items', () => {
        initComponent();
        const mockData = [<EstimateLineItem>{ id: '1', quantity: 10 }, <EstimateLineItem>{ id: '2', quantity: 20 }];

        component.dataSource = new DataSource({
          store: {
            type: 'array',
            key: 'id',
            data: mockData,
          },
        });

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getSelectedRowsData: jest.fn().mockReturnValue([
              { id: '1', quantity: 10 },
              { id: '2', quantity: 20 },
            ]),
          },
        };

        fixture.detectChanges();

        component.isChangeWorkBreakdownsPopUpVisible.emit = jest.fn();

        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'changeWorkBreakdowns');
        item.itemClicked(undefined);

        expect(component.isChangeWorkBreakdownsPopUpVisible.emit).toHaveBeenCalledWith(true);
        expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([
          { id: '1', quantity: 10 },
          { id: '2', quantity: 20 },
        ] as EstimateLineItem[]);
        expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('deleteTakeoffInformation$', () => {
    it('should call auditTrailRowUpdated when a typical is deleted successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const deleteResult = { success: true, annotationGroupIdList: ['group1', 'group2'] };
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ annotationGroupId: 'group2' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.deleteTakeoffInformation$ = of(deleteResult);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('typical');
    });

    it('should not call auditTrailRowUpdated when a typical delete fails', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const deleteResult = { success: false, annotationGroupIdList: ['group1', 'group2'] };
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ annotationGroupId: 'group2' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.deleteTakeoffInformation$ = of(deleteResult);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
    });

    it('should not call auditTrailRowUpdated when delete information is undefined', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const deleteResult = undefined;
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ annotationGroupId: 'group2' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.deleteTakeoffInformation$ = of(deleteResult);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
    });

    it('should not call auditTrailRowUpdated when a typical is deleted successfully but not in the list of expanded rows', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const deleteResult = { success: true, annotationGroupIdList: ['group1', 'group2'] };
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ annotationGroupId: 'group3' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.deleteTakeoffInformation$ = of(deleteResult);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
    });
  });

  describe('updateScaleInformation$', () => {
    it('should call auditTrailRowUpdated when an expanded rows associated drawings scale is updated successfully from takeoffOrchestratorFacade', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const updateResult = { success: true, drawingId: 'draw-1' };
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ drawingId: 'draw-1' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.updateScaleInformation$ = of(updateResult);
      estimateTakeoffFacade.broadcastRefreshDetailedAuditTrailGrid$ = EMPTY;

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('typical');
    });

    it('should not call auditTrailRowUpdated when an expanded rows associated drawings scale is not updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const updateResult = { success: false, drawingId: 'draw-1' };
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ drawingId: 'draw-1' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.updateScaleInformation$ = of(updateResult);
      estimateTakeoffFacade.broadcastRefreshDetailedAuditTrailGrid$ = EMPTY;

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
    });

    it('should not call auditTrailRowUpdated when the result is undefined', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const updateResult = undefined;
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ drawingId: 'draw-1' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.updateScaleInformation$ = of(updateResult);
      estimateTakeoffFacade.broadcastRefreshDetailedAuditTrailGrid$ = EMPTY;

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
    });

    it('should not call auditTrailRowUpdated when a drawing scale is update successfully but not in the list of expanded rows', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const updateResult = { success: true, drawingId: 'draw-2' };
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical',
          lineItems: [{ drawingId: 'draw-1' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.updateScaleInformation$ = of(updateResult);
      estimateTakeoffFacade.broadcastRefreshDetailedAuditTrailGrid$ = EMPTY;

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
    });
  });

  describe('broadcastRefreshDetailedAuditTrailGrid$', () => {
    it('should call auditTrailRowUpdated when an expanded rows associated drawings scale is updated successfully from broadcastRefreshDetailedAuditTrailGrid$', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const updateResult = { success: true, drawingId: 'draw-2' };
      const auditTrailExpandedRowDetails = [
        {
          lineItemId: 'typical-2',
          lineItems: [{ drawingId: 'draw-2' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      takeoffOrchestratorFacade.updateScaleInformation$ = EMPTY;
      estimateTakeoffFacade.broadcastRefreshDetailedAuditTrailGrid$ = of(updateResult);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      fixture.detectChanges();

      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('typical-2');
    });
  });

  describe('updateTakeoffByScaleChangeSuccess$', () => {
    it('should call reloadGrid when updateTakeoffByScaleChangeSuccess$ emits and isScaleChangeEnabled is true', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === FeatureFlags.TruEst_DEV_ScaleChange) {
          return signal(true);
        }
        return signal(false);
      });

      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      graphicalTakeoffFacade.updateTakeoffByScaleChangeSuccess$ = new BehaviorSubject(undefined);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();

      fixture.detectChanges();

      expect(component.reloadGrid).toHaveBeenCalled();
    });

    it('should not call reloadGrid when updateTakeoffByScaleChangeSuccess$ emits and isScaleChangeEnabled is false', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === FeatureFlags.TruEst_DEV_ScaleChange) {
          return signal(false);
        }
        return signal(true);
      });

      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      graphicalTakeoffFacade.updateTakeoffByScaleChangeSuccess$ = new BehaviorSubject(undefined);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();

      fixture.detectChanges();

      expect(component.reloadGrid).not.toHaveBeenCalled();
    });
  });

  describe('updateWbsFilterDataSource', () => {
    it('should call updateWbsFilterDataSource when a new WBS node is created successfully', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const updateWbsFilterDataSourceSpy = jest
        .spyOn(component as any, 'updateWbsFilterDataSource')
        .mockImplementation();

      fixture.detectChanges();
      expect(updateWbsFilterDataSourceSpy).not.toHaveBeenCalled();

      const mockNode: WbsNode = {
        id: 'nodeId123',
        treeId: 'testTreeId',
        forestId: 'testForestId',
        nodeName: 'Test WBS Node',
      };

      lastCreatedNodeSignal.set(mockNode);
      createNodeSuccessSignal.set(true);

      fixture.detectChanges();

      expect(updateWbsFilterDataSourceSpy).toHaveBeenCalledWith(mockNode.treeId);
    });

    it('should not call updateWbsFilterDataSource when createNodeSuccess is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const updateWbsFilterDataSourceSpy = jest
        .spyOn(component as any, 'updateWbsFilterDataSource')
        .mockImplementation();

      const mockNode: WbsNode = {
        id: 'nodeId123',
        treeId: 'testTreeId',
        forestId: 'testForestId',
        nodeName: 'Test WBS Node',
      };

      fixture.detectChanges();
      expect(updateWbsFilterDataSourceSpy).not.toHaveBeenCalled();

      lastCreatedNodeSignal.set(mockNode);

      createNodeSuccessSignal.set(false);

      fixture.detectChanges();

      expect(updateWbsFilterDataSourceSpy).not.toHaveBeenCalled();
    });
    it('should not call updateWbsFilterDataSource when lastCreatedNode returns null', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const hcuiWbsApi = TestBed.inject(HcuiWbsApi);

      jest.spyOn(hcuiWbsApi, 'lastCreatedNode').mockReturnValue(null);
      jest.spyOn(hcuiWbsApi, 'createNodeSuccess').mockReturnValue(true);

      const updateWbsFilterDataSourceSpy = jest
        .spyOn(component as any, 'updateWbsFilterDataSource')
        .mockImplementation();

      fixture.detectChanges();

      expect(updateWbsFilterDataSourceSpy).not.toHaveBeenCalled();
    });

    it('should update column options when updateWbsFilterDataSource is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const columnDefinition = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      const mockFilter = {
        dataField: 'workBreakdown2',
        dataSource: [{ nodeKey: 'tag1', nodeValue: 'Tag 1' }],
      };

      jest.spyOn(columnDefinition, 'updateWbsFilterDataSource').mockReturnValue(mockFilter);

      component.mepGrid = {
        dxGrid: {
          instance: {
            columnOption: jest.fn(),
          },
        },
      } as any;

      (component as any).updateWbsFilterDataSource('testTreeId');

      expect(columnDefinition.updateWbsFilterDataSource).toHaveBeenCalledWith('testTreeId');
      expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith(
        'workBreakdown2',
        'lookup',
        expect.objectContaining({
          dataSource: mockFilter.dataSource,
        })
      );
    });

    it('should not call columnOption when updateWbsFilterDataSource returns null', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const columnDefinition = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      jest.spyOn(columnDefinition, 'updateWbsFilterDataSource').mockReturnValue(null);

      component.mepGrid = {
        dxGrid: {
          instance: {
            columnOption: jest.fn(),
          },
        },
      } as any;

      (component as any).updateWbsFilterDataSource('testTreeId');

      expect(columnDefinition.updateWbsFilterDataSource).toHaveBeenCalledWith('testTreeId');
      expect(component.mepGrid.dxGrid.instance.columnOption).not.toHaveBeenCalled();
    });
  });

  describe('onClearSelection', () => {
    it('should call clearRowSelection when onClearSelection is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const clearRowSelectionSpy = jest.spyOn(component, 'clearRowSelection');

      component.onClearSelection();

      expect(clearRowSelectionSpy).toHaveBeenCalledTimes(1);
    });

    it('should deselect all rows in the grid when onClearSelection is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            deselectAll: jest.fn(),
          },
        },
      };
      const deselectAllSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

      component.onClearSelection();

      expect(deselectAllSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Disable Grid Load Indictaor on Editing', () => {
    it('should display the load indicator by default', () => {
      var mepGridApi = initComponent();
      mepGridApi.isRowEditing.set(false);
      fixture.detectChanges();

      // Start Editing
      var mepGrid = queryMepGridInstance();
      expect(mepGrid.isLoadPanelDisabled).toBeFalsy();
    });

    it('should NOT display the load indicator while editing', () => {
      var mepGridApi = initComponent();
      mepGridApi.isRowEditing.set(true);
      fixture.detectChanges();

      // Start Editing
      var mepGrid = queryMepGridInstance();
      expect(mepGrid.isLoadPanelDisabled).toBeTruthy(); // load panel should be disabled while editing

      // Finish editing
      mepGridApi.isRowEditing.set(false);
      fixture.detectChanges();

      mepGrid = queryMepGridInstance();
      expect(mepGrid.isLoadPanelDisabled).toBeFalsy(); // load panel should not be disabled after editing
    });
  });

  describe('EstimateItemUpdateNotificationsService getEstimateItemUpdates() effect', () => {
    it('should call refreshGrid and clearAuditTrailExpandedRowDetails when itemUpdates signal changes', () => {
      // Arrange
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component, 'refreshGrid');
      fixture.detectChanges();
      expect(component.refreshGrid).not.toHaveBeenCalled();
      // this is already called once in the constructor
      expect(estimateTakeoffFacade.clearAuditTrailExpandedRowDetails).toHaveBeenCalledTimes(1);

      // Act
      updateSignal.set(1);
      fixture.detectChanges();

      // Assert
      expect(component.refreshGrid).toHaveBeenCalled();
      expect(estimateTakeoffFacade.clearAuditTrailExpandedRowDetails).toHaveBeenCalledTimes(2);
    });
  });
});
