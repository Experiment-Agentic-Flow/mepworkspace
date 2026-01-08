import { Directive, Input, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { AssemblyTakeoffFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { TakeoffOrchestratorApi } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsCellTemplateComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPGridComponent,
  MepGridContextMenu,
  MEPTemplateDirective,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorFacade, TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { ContentViewTypeService } from '../../services/content-view-type.service';
import { featureScopeName } from '../../transloco.scope';
import { UnableToEditAssemblyPopup } from '../unable-to-edit-assembly-pop-up/unable-to-edit-assembly-pop-up.component';
import { TakeoffAuditTrailGridColumnDefinition } from './configuration/takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';
import {
  TakeoffAuditTrailGridContextMenuDefinition,
  TakeoffContextMenuAction,
} from './configuration/takeoff-audit-trail-grid-context-menu-definition';
import {
  ChangeWorkBreakdownStatus,
  DuplicateStatus,
  TakeoffAuditTrailGridToolbarHelperService,
} from './helpers/takeoff-audit-trail-grid-toolbar-helper.service';
import { TakeoffAuditTrailGridComponent } from './takeoff-audit-trail-grid.component';

describe('TakeoffAuditTrailGridComponent', () => {
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;

  // Const values for DuplicateStatus to avoid string literal repetition
  const INVALID_SELECTION_FOR_DUPLICATE: DuplicateStatus = 'InvalidSelectionForDuplicate';
  const VALID_SELECTION_FOR_DUPLICATE: DuplicateStatus = 'ValidSelectionForDuplicate';
  const DISABLE_DUPLICATE_BUTTON: DuplicateStatus = 'DisableDuplicateButton';

  // Const values for ChangeWorkBreakdownStatus to avoid string literal repetition
  const DISABLE_CHANGE_WORK_BREAKDOWN_BUTTON: ChangeWorkBreakdownStatus = 'DisableChangeWorkBreakdownButton';
  const VALID_SELECTION_FOR_CHANGE_WORK_BREAKDOWN: ChangeWorkBreakdownStatus = 'ValidSelectionForChangeWorkBreakdown';
  const INVALID_SELECTION_FOR_CHANGE_WORK_BREAKDOWN: ChangeWorkBreakdownStatus =
    'InvalidSelectionForChangeWorkBreakdown';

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
      showFiltersCount: undefined,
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
  let hcuiWbsApi: HcuiWbsApi;
  let takeoffWbsBuilderService: TakeoffWbsBuilderService;
  let lastCreatedNodeSignal: WritableSignal<WbsNode | null>;
  let estimateItemUpdateNotificationsService: EstimateItemUpdateNotificationsService;
  let gridRefreshService: GridRefreshService;
  let gridRefreshSignal: WritableSignal<number | null>;
  let drawingsApi: DrawingsApi;
  let takeoffAuditTrailGridToolbarHelperService: TakeoffAuditTrailGridToolbarHelperService;
  let takeoffAuditTrailGridContextMenuDefinition: TakeoffAuditTrailGridContextMenuDefinition;
  let typicalsApi: TypicalsApi;

  beforeEach(() => {
    takeoffAuditTrailGridToolbarHelperService = MockService(TakeoffAuditTrailGridToolbarHelperService);
    spyOnAllFunctions(takeoffAuditTrailGridToolbarHelperService);

    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade, {
      deleteTakeoffInformation$: EMPTY,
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
      updateTakeoffByScaleChangeSuccess$: EMPTY,
      startDeleteTakeoff() {},
      unlinkLineItemAnnotation() {},
      get isUnlinkedSuccessfully$() {
        return of(false);
      },
      updateTakeoffSuccess$: EMPTY,
    });

    const contentViewTypeSerivceStub = MockService(ContentViewTypeService, {
      viewType$: of(ContentViewType.NAMechanical),
    });

    const assemblyTakeoffFacadeStub = MockService(AssemblyTakeoffFacade);
    const assemblyTakeoffService = MockService(AssemblyTakeoffService);

    typicalsApi = MockService(TypicalsApi, {
      isTypicalSuccessfullyCreated$: of(false),
      isTypicalSuccessfullyUpdated$: of(false),
      itemsSuccesfullyAddedToTypical$: of(false),
      editTypicalSuccess$: EMPTY,
      addItemsToTypicalSuccess$: EMPTY,
      getTypicalDefinition: jest.fn(),
      getTypicalRowDetails: jest.fn().mockReturnValue(EMPTY),
      resetTypical: jest.fn(),
      addItemsToTypical: jest.fn(),
    });

    const gridConfigFactoryStub = {
      getGridOptions() {
        return getMockGridOptions();
      },
      getSourceFilterValues() {},
      getOriginValues: () => {},
    };

    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      auditTrailExpandedRowDetails$: EMPTY,
      isAuditTrailLoaded$: EMPTY,
      editAssemblySuccess$: EMPTY,
    });
    spyOnAllFunctions(estimateTakeoffFacade);

    const columnDefinitionsStub = {
      count: { dataField: 'count' },
      length: { dataField: 'length' },
      discountMultiplier: { dataField: 'discountMultiplier' },
      laborUnit: {},
      pricePerUnit: {},
      priceUnit: {},
      netPrice: { dataField: 'netPrice' },
      labor: { dataField: 'labor' },
      workBreakdownColumns: [],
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

    lastCreatedNodeSignal = signal(null);

    hcuiWbsApi = MockService(HcuiWbsApi, <any>{
      setSelectedTags: jest.fn(),
      createNodeSuccess$: new Subject(),
      lastCreatedNode: lastCreatedNodeSignal,
      wbsNodesList$: of(),
    });

    takeoffWbsBuilderService = MockService(TakeoffWbsBuilderService, {
      getWbsTagsForLineItems: jest.fn(),
    });

    takeoffAuditTrailGridContextMenuDefinition = MockService(TakeoffAuditTrailGridContextMenuDefinition, {
      getContextMenuDefinition: jest.fn().mockReturnValue([]),
    });

    estimateItemUpdateNotificationsService = MockService(EstimateItemUpdateNotificationsService, {
      getEstimateItemUpdates$: () => EMPTY,
    });

    gridRefreshSignal = signal<number | null>(null);
    gridRefreshService = MockService(GridRefreshService);
    spyOnAllFunctions(gridRefreshService);
    jest.spyOn(gridRefreshService, 'getGridRefreshTrigger').mockReturnValue(gridRefreshSignal);

    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings: signal([]),
    });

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
        { provide: TypicalsApi, useValue: typicalsApi },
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
        { provide: TakeoffAuditTrailGridContextMenuDefinition, useValue: takeoffAuditTrailGridContextMenuDefinition },
        { provide: EstimateItemUpdateNotificationsService, useValue: estimateItemUpdateNotificationsService },
        { provide: TakeoffAuditTrailGridToolbarHelperService, useValue: takeoffAuditTrailGridToolbarHelperService },
        { provide: GridRefreshService, useValue: gridRefreshService },
        { provide: DrawingsApi, useValue: drawingsApi },
        {
          provide: UserSettingsApi,
          useValue: {
            userSettings: jest.fn().mockReturnValue({}),
            updateUserSettings: jest.fn(),
          },
        },
      ],
    })
      .overrideComponent(TakeoffAuditTrailGridComponent, {
        set: {
          providers: [
            { provide: TakeoffAuditTrailGridToolbarHelperService, useValue: takeoffAuditTrailGridToolbarHelperService },
            { provide: TakeoffAuditTrailGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: TakeoffAuditTrailGridConfigFactory, useValue: gridConfigFactoryStub },
            {
              provide: TakeoffAuditTrailGridContextMenuDefinition,
              useValue: takeoffAuditTrailGridContextMenuDefinition,
            },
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
      if (flag === 'TruEst_Typicals') {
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
      if (flag === 'TruEst_Typicals') {
        return signal(false);
      }
      return signal(false);
    });

    component.ngOnInit();

    expect(component.isTypicalsEnabled()).toBeFalsy();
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
      { isAnnotationGroupsUpdated: false, isAnnotationGroupDeleted: true },
      { isAnnotationGroupsUpdated: true, isAnnotationGroupDeleted: true },
      { isAnnotationGroupsUpdated: true, isAnnotationGroupDeleted: false },
    ].forEach((testCase) => {
      it(`should refresh grid when  ${testCase.isAnnotationGroupsUpdated} or ${testCase.isAnnotationGroupDeleted}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const annotationsApi = TestBed.inject(AnnotationsApi);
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
      expect(mepGrid.gridOptions.showFiltersCount).toEqual(true);
      expect(mepGrid.gridOptions.syncLookupFilterValues).toEqual(false);
      expect(mepGrid.gridOptions.toolbarOptions.showColumnPicker).toEqual(true);
      expect(mepGrid.gridOptions.toolbarOptions.columnPickerLocation).toEqual('right');
      expect(mepGrid.gridOptions.summary).toBeDefined();
      expect(mepGrid.gridOptions.summary.totalItems).toBeDefined();
      expect(mepGrid.gridOptions.summary.totalItems).toContainEqual({
        column: 'id',
        summaryType: 'count',
      });
      expect(mepGrid.isLoadPanelDisabled).toBeFalsy();
    });

    it(`should allow selection on multiple rows`, () => {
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

    describe('grid user settings configuration', () => {
      it('should configure grid state storing with custom save and load', () => {
        initComponent();

        expect(component.gridOptions.stateStoring).toEqual({
          enabled: true,
          type: 'custom',
          customSave: expect.any(Function),
          customLoad: expect.any(Function),
        });
      });

      it('should use correct storage key for grid state', () => {
        const userSettingsApi = TestBed.inject(UserSettingsApi);
        initComponent();

        const testState = { columns: [] };
        component.gridOptions.stateStoring.customSave(testState);

        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('auditTrailGrid', expect.any(Object));
      });
    });

    describe('stateStoring', () => {
      let userSettingsApi: UserSettingsApi;

      beforeEach(() => {
        userSettingsApi = TestBed.inject(UserSettingsApi);
      });

      it('should have state storing configured', () => {
        initComponent();

        expect(component.gridOptions.stateStoring.enabled).toBeTruthy();
        expect(component.gridOptions.stateStoring.type).toEqual('custom');
        expect(component.gridOptions.stateStoring.customLoad).toBeDefined();
        expect(component.gridOptions.stateStoring.customSave).toBeDefined();
      });

      it('should only store column settings and filter values when saving grid state', () => {
        const gridState = {
          columns: [{ dataField: 'test', visible: true }],
          filterValues: ['value1', 'value2'],
          filterPanel: { filterEnabled: true },
          someOtherData: 'should not be saved',
        };

        initComponent();

        component.gridOptions.stateStoring.customSave(gridState);

        const expectedState = {
          columns: gridState.columns,
          filterValues: gridState.filterValues,
          filterPanel: gridState.filterPanel,
        };

        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('auditTrailGrid', expectedState);
      });

      it('should load grid state from user settings', () => {
        const savedState = {
          columns: [{ dataField: 'catalog' }, { dataField: 'drawingName' }, { dataField: 'origin' }],
          filterValues: ['value1'],
          filterPanel: { filterEnabled: true },
        };

        jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
          auditTrailGrid: savedState,
        });

        initComponent();

        const loadedState = component.gridOptions.stateStoring.customLoad();
        expect(loadedState).toEqual(savedState);
      });

      it('should handle missing user settings when loading grid state', () => {
        jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
          auditTrailGrid: { columns: [] },
        });

        initComponent();

        const loadedState = component.gridOptions.stateStoring.customLoad();
        expect(loadedState).toBeUndefined();
      });

      it('should handle null user settings when loading grid state', () => {
        jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({
          auditTrailGrid: { columns: [] },
        });

        initComponent();

        const loadedState = component.gridOptions.stateStoring.customLoad();
        expect(loadedState).toBeUndefined();
      });
    });
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready using requestAnimationFrame', () => {
      jest.useFakeTimers();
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

      // Execute requestAnimationFrame callback
      jest.runAllTimers();

      expect(noDataSpan.innerHTML).toContain('class="nodatatext-content"');
      jest.useRealTimers();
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

    it('should use ViewContainerRef to create embedded view for no data text', () => {
      jest.useFakeTimers();
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('div');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.appendChild(noDataSpan);

      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      } as any;

      fixture.detectChanges();

      const viewContainerRefClearSpy = jest.spyOn(component['viewContainerRef'], 'clear');
      const viewContainerRefCreateSpy = jest.spyOn(component['viewContainerRef'], 'createEmbeddedView');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      jest.runAllTimers();

      expect(viewContainerRefClearSpy).toHaveBeenCalled();
      expect(viewContainerRefCreateSpy).toHaveBeenCalledWith(component.noDataTextTemplate);
      jest.useRealTimers();
    });
  });

  describe('deleteSelectedRows()', () => {
    it('should set annotationGroupIdList with null and call startDeleteTakeoff if the selected item is an automatic fitting and has an annotation', () => {
      const dialogService = TestBed.inject(MepDialogService);
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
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
    it('should prepare no data text on window resize using requestAnimationFrame', () => {
      jest.useFakeTimers();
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

      // Execute requestAnimationFrame callback
      jest.runAllTimers();

      expect(noDataSpan.innerHTML).toContain('class="nodatatext-content"');
      jest.useRealTimers();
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

  describe('Editing', () => {
    it('should not allow any edits when is typical header', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        column: {},
        cancel: false,
        data: { catalog: Catalog.Typical },
      };
      mepGrid.gridOptions.onEditingStart(editingEvent);

      expect(editingEvent.cancel).toBeTruthy();
    });

    it('should not allow discount multiplier to be edited when unitPrice is zero', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        column: { dataField: 'discountMultiplier' },
        data: { unitPrice: 0 },
      };

      mepGrid.gridOptions.onEditingStart(editingEvent);

      expect(editingEvent.cancel).toBeTruthy();
    });

    it('should allow discount multiplier to be edited when price is greater than zero', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        column: { dataField: 'discountMultiplier' },
        data: { price: 1 },
      };

      mepGrid.gridOptions.onEditingStart(editingEvent);
      expect(editingEvent.cancel).toBeFalsy();
    });

    [
      { dataField: 'netPrice' },
      { dataField: 'labor' },
    ].forEach(({ dataField }) => {
      it(`should prevent editing ${dataField} when the row is an assembly`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = <any>{
          column: { dataField },
          cancel: false,
          data: { isAssembly: true, catalog: Catalog.ItemLibrary },
        };

        mepGrid.gridOptions.onEditingStart(editingEvent);

        expect(editingEvent.cancel).toBeTruthy();
      });
    });

    [
      {
        dataField: 'count',
      },
      {
        dataField: 'length',
      },
    ].forEach((testCase) => {
      it('should not allow quantity to be edited when it is attached to a annotation', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = <any>{
          column: { dataField: testCase.dataField },
          data: { annotationGroupId: 1 },
        };

        mepGrid.gridOptions.onEditingStart(editingEvent);
        expect(editingEvent.cancel).toBeTruthy();
      });

      it('should allow quantity to be edited when there are no attached annotations', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = <any>{
          column: { dataField: testCase.dataField },
          data: { annotationGroupId: null },
        };

        mepGrid.gridOptions.onEditingStart(editingEvent);
        expect(editingEvent.cancel).toBeFalsy();
      });

      it('should not allow quantity edit when item measure does not match', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = <any>{
          column: { dataField: testCase.dataField },
          data: {
            measureType: testCase.dataField === 'count' ? ItemMeasureType.Length : ItemMeasureType.Count,
          },
        };
        mepGrid.gridOptions.onEditingStart(editingEvent);
        expect(editingEvent.cancel).toBeTruthy();
      });

      it('should allow quantity edit when length and count assembly', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const editingEvent = <any>{
          column: { dataField: testCase.dataField },
          data: {
            measureType: testCase.dataField === 'count' ? ItemMeasureType.Length : ItemMeasureType.Count,
            assemblyType: AssemblyType.LengthAndCount,
          },
        };
        mepGrid.gridOptions.onEditingStart(editingEvent);
        expect(editingEvent.cancel).toBeFalsy();
      });
    });
  });

  describe('onCellPrepared', () => {
    let fixture: ComponentFixture<TakeoffAuditTrailGridComponent>;
    let component: TakeoffAuditTrailGridComponent;
    let cellElement: HTMLElement;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();
      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
      .componentInstance as MEPGridComponent;
      cellElement = document.createElement('div');
    });

    describe('when cell should be marked as read-only', () => {
      it('should add read-only-cell class for assembly discountMultiplier / netprice/ labor cell', () => {
        const restrictedFields = ['discountMultiplier', 'netPrice', 'labor'];
        restrictedFields.forEach(dataField => {
          const cellElement = document.createElement('div');
          const event = <any>{
            rowType: 'data',
            column: {
              allowEditing: true,
              dataField,
            },
            data: {
              isAssembly: true,
              catalog: Catalog.ItemLibrary,
            },
            cellElement,
          };

          mepGrid.gridOptions.onCellPrepared(event);

          expect(cellElement.classList.contains('read-only-cell')).toBe(true);
        });
      });

      it('should add read-only-cell class for typical discountMultiplier / netprice/ labor cell', () => {
        const restrictedFields = ['discountMultiplier', 'netPrice', 'labor'];
        
        restrictedFields.forEach(dataField => {
          const cellElement = document.createElement('div');
          const event = <any>{
            rowType: 'data',
            column: {
              allowEditing: true,
              dataField,
            },
            data: {
              isAssembly: true,
              catalog: Catalog.Typical,
            },
            cellElement,
          };

          mepGrid.gridOptions.onCellPrepared(event);

          expect(cellElement.classList.contains('read-only-cell')).toBe(true);
        });
      });
    });

    describe('when cell should NOT be marked as read-only', () => {
      it('should NOT add read-only-cell class when rowType is not data', () => {
        const event = <any>{
          rowType: 'header',
          column: {
            allowEditing: true,
            dataField: 'discountMultiplier',
          },
          data: {
            isAssembly: true,
            catalog: Catalog.ItemLibrary,
          },
          cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(event);

        expect(cellElement.classList.contains('read-only-cell')).toBe(false);
      });

      it('should NOT add read-only-cell class when column is not editable', () => {
        const event = <any>{
          rowType: 'data',
          column: {
            allowEditing: false,
            dataField: 'discountMultiplier',
          },
          data: {
            isAssembly: true,
            catalog: Catalog.ItemLibrary,
          },
          cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(event);

        expect(cellElement.classList.contains('read-only-cell')).toBe(false);
      });

      it('should NOT add read-only-cell class for non-assembly and non-typical item', () => {
        const event = <any>{
          rowType: 'data',
          column: {
            allowEditing: true,
            dataField: 'discountMultiplier',
          },
          data: {
            isAssembly: false,
            catalog: Catalog.ItemLibrary,
          },
          cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(event);

        expect(cellElement.classList.contains('read-only-cell')).toBe(false);
      });

      it('should NOT add read-only-cell class for assembly on non-restricted column (count)', () => {
        const event = <any>{
          rowType: 'data',
          column: {
            allowEditing: true,
            dataField: 'count',
          },
          data: {
            isAssembly: true,
            catalog: Catalog.ItemLibrary,
          },
          cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(event);

        expect(cellElement.classList.contains('read-only-cell')).toBe(false);
      });

      it('should NOT add read-only-cell class for typical on non-restricted column (count)', () => {
        const event = <any>{
          rowType: 'data',
          column: {
            allowEditing: true,
            dataField: 'count',
          },
          data: {
            isAssembly: false,
            catalog: Catalog.Typical,
          },
          cellElement,
        };

        mepGrid.gridOptions.onCellPrepared(event);

        expect(cellElement.classList.contains('read-only-cell')).toBe(false);
      });

      it('should NOT add read-only-cell class for regular item on restricted columns', () => {
        const restrictedFields = ['discountMultiplier', 'netPrice', 'labor'];
        
        restrictedFields.forEach(dataField => {
          const cellElement = document.createElement('div');
          const event = <any>{
            rowType: 'data',
            column: {
              allowEditing: true,
              dataField,
            },
            data: {
              isAssembly: false,
              catalog: Catalog.ItemLibrary,
            },
            cellElement,
          };

          mepGrid.gridOptions.onCellPrepared(event);

          expect(cellElement.classList.contains('read-only-cell')).toBe(false);
        });
      });
    });
  });

  describe('onEditorPreparing', () => {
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
        cellTemplate: WbsCellTemplateComponent.templateName,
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
        cellTemplate: WbsCellTemplateComponent.templateName,
        editorOptions: { onInitialized: null },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);
      editingEvent.editorOptions.onInitialized({ element: document.createElement('div'), component: mockComponent });
      expect(attrSpy).toHaveBeenCalledWith('data-product-id', 'wbsFilterOption');
    });

    describe('text selection for editable numeric columns', () => {
      let fixture: ComponentFixture<TakeoffAuditTrailGridComponent>;
      let component: TakeoffAuditTrailGridComponent;
      let mepGrid: MEPGridComponent;

      beforeEach(() => {
        fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance;
      });

      ['netPrice', 'discountMultiplier', 'labor'].forEach((dataField) => {
        it(`should select text for ${dataField} column on editor initialization`, () => {
          const inputElement = document.createElement('input');
          inputElement.classList.add('dx-texteditor-input');
          const selectSpy = jest.spyOn(inputElement, 'select');

          const mockEditorElement = document.createElement('div');
          mockEditorElement.appendChild(inputElement);

          const mockComponent = {
            element: jest.fn().mockReturnValue(mockEditorElement),
          };

          const editingEvent = <any>{
            parentType: 'dataRow',
            dataField: dataField,
            editorOptions: {},
          };

          // Spy on requestAnimationFrame and execute callback immediately
          const rafSpy = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: any) => {
            callback();
            return 0;
          });

          mepGrid.gridOptions.onEditorPreparing(editingEvent);
          editingEvent.editorOptions.onInitialized({ component: mockComponent });

          expect(selectSpy).toHaveBeenCalled();
          rafSpy.mockRestore();
        });
      });

      [
        { scenario: 'non-numeric editable columns', parentType: 'dataRow', dataField: 'itemDescription' },
        { scenario: 'parentType is not dataRow', parentType: 'filterRow', dataField: 'netPrice', cellTemplate: 'someOtherTemplate' },
      ].forEach(({ scenario, parentType, dataField, cellTemplate }) => {
        it(`should NOT select text when ${scenario}`, () => {
          const inputElement = document.createElement('input');
          inputElement.classList.add('dx-texteditor-input');
          const selectSpy = jest.spyOn(inputElement, 'select');

          const editingEvent = <any>{
            parentType: parentType,
            dataField: dataField,
            cellTemplate: cellTemplate,
            editorOptions: {},
          };

          mepGrid.gridOptions.onEditorPreparing(editingEvent);

          // Should not have added onInitialized handler for these cases
          expect(editingEvent.editorOptions.onInitialized).toBeUndefined();
          expect(selectSpy).not.toHaveBeenCalled();
        });
      });

      it('should call original onInitialized handler if it exists', () => {
        const inputElement = document.createElement('input');
        inputElement.classList.add('dx-texteditor-input');

        const mockEditorElement = document.createElement('div');
        mockEditorElement.appendChild(inputElement);

        const mockComponent = {
          element: jest.fn().mockReturnValue(mockEditorElement),
        };

        const originalOnInitializedSpy = jest.fn();

        const editingEvent = <any>{
          parentType: 'dataRow',
          dataField: 'netPrice',
          editorOptions: {
            onInitialized: originalOnInitializedSpy,
          },
        };

        const rafSpy = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: any) => {
          callback();
          return 0;
        });

        mepGrid.gridOptions.onEditorPreparing(editingEvent);
        editingEvent.editorOptions.onInitialized({ component: mockComponent });

        expect(originalOnInitializedSpy).toHaveBeenCalledWith({ component: mockComponent });
        rafSpy.mockRestore();
      });

      [
        {
          scenario: 'missing input element',
          setupMock: () => {
            const mockEditorElement = document.createElement('div');
            return {
              element: jest.fn().mockReturnValue(mockEditorElement),
            };
          },
        },
        {
          scenario: 'null component',
          setupMock: () => null,
        },
        {
          scenario: 'null element from component',
          setupMock: () => ({
            element: jest.fn().mockReturnValue(null),
          }),
        },
      ].forEach(({ scenario, setupMock }) => {
        it(`should handle ${scenario} gracefully`, () => {
          const editingEvent = <any>{
            parentType: 'dataRow',
            dataField: 'netPrice',
            editorOptions: {},
          };

          const rafSpy = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: any) => {
            callback();
            return 0;
          });

          mepGrid.gridOptions.onEditorPreparing(editingEvent);

          const mockComponent = setupMock();

          expect(() => {
            editingEvent.editorOptions.onInitialized({ component: mockComponent });
          }).not.toThrow();

          rafSpy.mockRestore();
        });
      });
    });
  });

  describe('delete audit trail item button', () => {
    it('should provide a translated tooltip of delete item(s) button if button is disabled', () => {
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
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.disabledMultipleDeleteButtonTooltip');
      expect(buttonIsDisabled).toBeTruthy();
    });

    [
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies }],
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [
          { id: '1', catalog: Catalog.Typical },
          { id: '2', catalog: Catalog.Assemblies },
        ],
      },
      {
        tooltip: 'estimateTakeoffFeature.deleteMultipleButtonTooltip',
        selectedRowsData: [
          { id: '1', catalog: Catalog.ItemLibrary },
          { id: '2', catalog: Catalog.Typical },
        ],
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of delete item(s) button if button is enabled `, () => {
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
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'allowDuplicate')
          .mockReturnValueOnce(DISABLE_DUPLICATE_BUTTON) // empty selection (default)
          .mockReturnValueOnce(VALID_SELECTION_FOR_DUPLICATE) // multiple rows without typical
          .mockReturnValueOnce(INVALID_SELECTION_FOR_DUPLICATE) // multiple rows with typical
          .mockReturnValueOnce(VALID_SELECTION_FOR_DUPLICATE) // single row
          .mockReturnValueOnce(INVALID_SELECTION_FOR_DUPLICATE); // single row, typical item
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
        selectedRowsData: [{ id: '1', catalog: Catalog.Assemblies } as EstimateLineItem],
      },
      {
        selectedRowsData: [
          { id: '1', catalog: Catalog.Assemblies } as EstimateLineItem,
          { id: '2', catalog: Catalog.ItemLibrary } as EstimateLineItem,
        ],
      },
    ].forEach((testcase) => {
      it('should enable duplicate button and provide specific translated tooltip when selected rows are valid for duplicate', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'allowDuplicate')
          .mockReturnValue(VALID_SELECTION_FOR_DUPLICATE);
        initComponent();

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
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'allowDuplicate')
          .mockReturnValue(INVALID_SELECTION_FOR_DUPLICATE);
        initComponent();

        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
        item.tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.duplicateButtonTooltipInvalidSelection');
      });
    });

    it('should disable duplicate button and provide specific translated tooltip when no rows are selected', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      jest.spyOn(takeoffAuditTrailGridToolbarHelperService, 'allowDuplicate').mockReturnValue(DISABLE_DUPLICATE_BUTTON);
      initComponent();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.disabledDuplicateButtonTooltip');
    });

    it(`should have the icon-duplicate.svg image`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');

      expect(item.imageSrc).toEqual('assets/estimation/images/icon-duplicate.svg');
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

    it('should assign typicalDropDownComponent as html template ref', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Typicals') {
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

    it('should be visible while isTypicalsEnabled is true', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Typicals') {
          return signal(true);
        }
        return signal(false);
      });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(true);
    });

    it('should NOT be visible while isTypicalsEnabled is false', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return signal(false);
      });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(false);
    });
  });

  describe('openCreateTypicalsDialog', () => {
    it('should call estimateTakeoffFacade.loadTypicalItemsDialog with selected items', () => {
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
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'getReplaceButtonTooltip')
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
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'isReplaceButtonDisabled')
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

      component.replaceItemClicked.emit = jest.fn();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      item.itemClicked('test');
      fixture.detectChanges();

      expect(component.replaceItemClicked.emit).toHaveBeenCalledWith({ id: '1', quantity: 10 } as any);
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
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        const buttonTooltipText = item.tooltip();
        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonTooltipText).toEqual(testcase.tooltip);
      });
    });

    [
      {
        message: 'multiple items are selected but not include typical items',
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1' },
          { id: '2', annotationGroupId: 'groupId2' },
        ],
      },
    ].forEach((testcase) => {
      it(`should be disabled if ${testcase.message}`, () => {
        jest.spyOn(takeoffAuditTrailGridToolbarHelperService, 'isUnlinkButtonDisabled').mockReturnValue(true);
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        const buttonIsDisabled = item.isDisabled();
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
        jest.spyOn(takeoffAuditTrailGridToolbarHelperService, 'isUnlinkButtonDisabled').mockReturnValue(false);
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: testcase.selectedRowsData,
        });
        fixture.detectChanges();

        const buttonIsDisabled = item.isDisabled();
        expect(buttonIsDisabled).toEqual(false);
      });
    });

    it('should be disabled if row has origin Automatic', () => {
      jest.spyOn(takeoffAuditTrailGridToolbarHelperService, 'isUnlinkButtonDisabled').mockReturnValue(true);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');

      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ isAutomaticFitting: true, id: '1', annotationGroupId: 'groupId1' }],
      });
      fixture.detectChanges();

      const buttonIsDisabled = item.isDisabled();
      expect(buttonIsDisabled).toEqual(true);
    });

    [
      {
        hasGraphicalTakeoff: false,
        selectedRowsData: [{ id: '1', annotationGroupId: 'groupId1' }],
        state: 'invisible when hasGraphicalTakeoff is false',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [],
        state: 'invisible when no rows selected',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: null }],
        state: 'invisible when selected row is unlinked',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: 'groupId1', catalog: Catalog.Typical }],
        state: 'invisible when selected row is a typical',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1' },
          { id: '2', annotationGroupId: null },
        ],
        state: 'invisible when selection has mixed linked/unlinked items',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1' },
          { id: '2', annotationGroupId: 'groupId2', catalog: Catalog.Typical },
        ],
        state: 'invisible when selection includes typical items',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [],
        state: 'invisible when no items are selected',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: 'groupId1' }],
        state: 'visible when single linked non-typical item selected',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1', catalog: Catalog.Custom },
          { id: '2', annotationGroupId: 'groupId2', catalog: Catalog.Assemblies },
        ],
        state: 'visible when multiple linked non-typical items selected',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: 'groupId1', catalog: Catalog.Custom }],
        state: 'visible when linked non-typical item selected',
        visible: true,
      },
    ].forEach((testcase) => {
      it(`should be ${testcase.state}`, () => {
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'isUnlinkButtonVisible')
          .mockReturnValue(testcase.visible);
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.hasGraphicalTakeoff = testcase.hasGraphicalTakeoff;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'unlink');

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        const isVisible = item.isVisible();
        expect(isVisible).toEqual(testcase.visible);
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

      component.unlinkAnnotation();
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
          measurementId: 'measurementId',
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
          measurementId: 'measurementId',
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
          measurementId: 'measurementId',
          itemDescription: '',
        },
      },
      {
        isUnlinkedSuccessfully: false,
        linkSuccessResult: { success: true, estimateLineItemId: '', measurementId: null, itemDescription: '' },
      },
      {
        isUnlinkedSuccessfully: false,
        linkSuccessResult: { success: true, estimateLineItemId: '', measurementId: undefined, itemDescription: '' },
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
      jest.spyOn(takeoffOrchestratorApi, 'unlinkErrorInformation$', 'get').mockReturnValue(of(undefined));

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(false);
    });

    it('unlink button should not be visible if unlink succeeded', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchestratorApi, 'isUnlinkedSuccessfully$', 'get').mockReturnValue(of(true));

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: '1', annotationGroupId: 'groupId1', catalog: Catalog.Custom }],
      });
      fixture.detectChanges();

      const unlinkButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'unlink');
      expect(unlinkButton.isVisible()).toBeFalsy();
    });
  });

  describe('refreshGridWithoutDataReload', () => {
    it('should do nothing when mepGrid is undefined', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = undefined;

      expect(() => component.refreshGridWithoutDataReload()).not.toThrow();
    });

    it('should do nothing when dxGrid is undefined', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = { dxGrid: undefined } as any;

      expect(() => component.refreshGridWithoutDataReload()).not.toThrow();
    });

    it('should call updateDimensions when grid instance exists', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      jest.useFakeTimers();
      const component = fixture.componentInstance;
      const updateDimensionsSpy = jest.fn();
      component.mepGrid = {
        dxGrid: {
          instance: {
            updateDimensions: updateDimensionsSpy,
          },
        },
      } as any;

      component.refreshGridWithoutDataReload();

      expect(updateDimensionsSpy).not.toHaveBeenCalled();

      jest.runAllTimers();

      expect(updateDimensionsSpy).toHaveBeenCalledTimes(1);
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
        tooltip: 'estimateTakeoffFeature.typicalsDisabledLinkButtonTooltip',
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
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        const buttonTooltipText = item.tooltip();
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
        jest.spyOn(takeoffAuditTrailGridToolbarHelperService, 'isLinkButtonDisabled').mockReturnValue(true);
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        const buttonIsDisabled = item.isDisabled();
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
        jest.spyOn(takeoffAuditTrailGridToolbarHelperService, 'isLinkButtonDisabled').mockReturnValue(false);
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: testcase.selectedRowsData,
        });
        fixture.detectChanges();

        const buttonIsDisabled = item.isDisabled();
        expect(buttonIsDisabled).toEqual(false);
      });
    });

    [
      {
        hasGraphicalTakeoff: false,
        selectedRowsData: [{ id: '1', annotationGroupId: null }],
        state: 'invisible when hasGraphicalTakeoff is false',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [],
        state: 'visible when no rows selected',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: null }],
        state: 'visible when selected row is unlinked',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: null, catalog: Catalog.Typical }],
        state: 'visible when selected row is a typical (unlinked)',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: 'groupId1' }],
        state: 'invisible when selected row is linked',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [
          { id: '1', annotationGroupId: null },
          { id: '2', annotationGroupId: null },
        ],
        state: 'visible when all selected rows are unlinked non-typical',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1' },
          { id: '2', annotationGroupId: null },
        ],
        state: 'visible when selection has mixed linked/unlinked items',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [
          { id: '1', annotationGroupId: 'groupId1' },
          { id: '2', annotationGroupId: 'groupId2' },
        ],
        state: 'invisible when all selected rows are linked',
        visible: false,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [
          { id: '1', annotationGroupId: null, catalog: Catalog.Custom },
          { id: '2', annotationGroupId: null, catalog: Catalog.Typical },
        ],
        state: 'visible when selection includes typical items',
        visible: true,
      },
      {
        hasGraphicalTakeoff: true,
        selectedRowsData: [{ id: '1', annotationGroupId: null, catalog: Catalog.Custom }],
        state: 'visible when unlinked custom catalog item selected',
        visible: true,
      },
    ].forEach((testcase) => {
      it(`should be ${testcase.state}`, () => {
        jest.spyOn(takeoffAuditTrailGridToolbarHelperService, 'isLinkButtonVisible').mockReturnValue(testcase.visible);
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.hasGraphicalTakeoff = testcase.hasGraphicalTakeoff;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'link');

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        const isVisible = item.isVisible();
        expect(isVisible).toEqual(testcase.visible);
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
        const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);

        const linkSuccessResult = {
          success: true,
          estimateLineItemId: '',
          measurementId: 'annotationGroupId',
          itemDescription: '',
        };
        jest.spyOn(takeoffOrchestratorApi, 'linkSuccessResult$', 'get').mockReturnValue(of(linkSuccessResult));

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;

        mepGrid.gridOptions.onSelectionChanged(<any>{
          selectedRowsData: [{ id: '1', catalog: Catalog.Custom }],
        });
        fixture.detectChanges();

        const linkButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'link');
        expect(linkButton.isVisible()).toBeFalsy();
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

      component.deleteSelectedItems();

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

      component.deleteSelectedItems();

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

      component.deleteSelectedItems();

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
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'isEditButtonDisabled')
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
        translationText: `${featureScopeName}.disabledEditAssemblyDesignationOrTypicalButtonTooltip`,
      },
      {
        selectedRows: [{ catalog: Catalog.Typical }, { isAssembly: true }],
        nonGraphicalTypicalEnabled: true,
        graphicalTypicalEnabled: true,
        designationEnabled: false,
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
        translationText: `${featureScopeName}.disabledEditAssemblyDesignationOrTypicalButtonTooltip`,
      },
      {
        selectedRows: [{ catalog: Catalog.TopazComponent }],
        nonGraphicalTypicalEnabled: false,
        graphicalTypicalEnabled: false,
        designationEnabled: false,
        translationText: `${featureScopeName}.disabledEditAssemblyButtonTooltip`,
      },
    ].forEach((testcase) => {
      it('should show disabled tooltip text for different type of invalid edit of assembly, designation or typical', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === FeatureFlags.TruEst_Typicals) {
            return signal(testcase.nonGraphicalTypicalEnabled);
          }
          if (flag === FeatureFlags.TruEst_Designations) {
            return signal(testcase.designationEnabled);
          }
          return signal(true);
        });
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'getEditButtonTooltip')
          .mockImplementation((selectedRows, isTypicalsEnabled, isDesignationsEnabled) => {
            if (
              selectedRows === testcase.selectedRows &&
              isTypicalsEnabled === testcase.nonGraphicalTypicalEnabled &&
              isDesignationsEnabled === testcase.designationEnabled
            ) {
              return testcase.translationText;
            }

            return '';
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

  it('should open delete dialog and call deleteSelectedRows when dialog result is true', () => {
    let dialogService = TestBed.inject(MepDialogService);
    const dialogSpy = jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const toolbarItem = component.gridOptions.toolbarOptions.items.find((item) => item.template === 'deleteAction');
    jest.spyOn(component, 'deleteSelectedItems').mockImplementation();

    toolbarItem.itemClicked({});
    expect(dialogSpy).toHaveBeenCalled();
    const dialogOptions = (dialogSpy as jest.Mock).mock.calls[0][0];
    expect(dialogOptions.title).toEqual('estimateTakeoffFeature.deleteMultipleItemsConfirmationTitle');
    expect(dialogOptions.message).toEqual('estimateTakeoffFeature.deleteMultipleItemsConfirmationMessage');
    expect(dialogOptions.primaryButtonText).toEqual('estimateTakeoffFeature.deleteMultipleItemsConfirmationButton');
    expect(dialogOptions.secondaryButtonText).toEqual('estimateTakeoffFeature.deleteMultipleItemsCancelButton');
    expect(dialogOptions.dialogWidth).toEqual('380px');
    expect(dialogOptions.useInnerHTML).toEqual(true);
    expect(dialogOptions.wrapperClass).toEqual('delete-items-dialog');
    expect(component.deleteSelectedItems).toHaveBeenCalled();
  });

  it('should not call deleteSelectedItems when dialog result is false', () => {
    let dialogService = TestBed.inject(MepDialogService);
    jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const toolbarItem = component.gridOptions.toolbarOptions.items.find((item) => item.template === 'deleteAction');
    jest.spyOn(component, 'deleteSelectedItems').mockImplementation();

    toolbarItem.itemClicked({});

    expect(component.deleteSelectedItems).not.toHaveBeenCalled();
  });

  describe('updateTakeoffSuccess', () => {
    it('should call reloadGrid and auditTrailRowUpdated when updateTakeoffSuccess$ emits with matching lineItemId or lineItems.id and FF isUpdateFaultToleranceEnabled is true', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
          return signal(true);
        }
        return signal(false);
      });

      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const updateResult = {
        estimateLineItemIds: ['line-1', 'line-3', 'item-2'],
      };
      takeoffOrchestratorApi.updateTakeoffSuccess$ = new BehaviorSubject(updateResult);

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const expandedRowDetails = [
        {
          parentLineItemId: 'line-1',
          lineItems: [{ id: 'item-1', annotationGroupId: 'group-1' } as any],
          rowUpdated: false,
          selectedWbsCategoryName: 'category1',
        },
        {
          parentLineItemId: 'line-2',
          lineItems: [{ id: 'item-2', annotationGroupId: 'group-3' } as any],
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

    it('should not call reloadGrid when updateTakeoffSuccess$ emits with matching lineItemId or lineItems.id and FF isUpdateFaultToleranceEnabled is false', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
          return signal(false);
        }
        return signal(true);
      });

      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const updateResult = {
        estimateLineItemIds: ['line-1', 'item-1'],
      };
      takeoffOrchestratorApi.updateTakeoffSuccess$ = new BehaviorSubject(updateResult);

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

    it('should not call auditTrailRowUpdated for rows without matching lineItemId or lineItems.id in estimateLineItemIds', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
          return signal(true);
        }
        return signal(false);
      });

      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const updateResult = {
        estimateLineItemIds: ['line-3', 'line-5', 'item-4'],
      };
      takeoffOrchestratorApi.updateTakeoffSuccess$ = new BehaviorSubject(updateResult);

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const expandedRowDetails = [
        {
          parentLineItemId: 'line-1',
          lineItems: [
            { id: 'item-1', annotationGroupId: 'group-4' } as any,
            { id: 'item-2', annotationGroupId: 'group-5' } as any,
          ],
          rowUpdated: false,
          selectedWbsCategoryName: 'category1',
        },
        {
          parentLineItemId: 'line-2',
          lineItems: [{ id: 'item-3', annotationGroupId: 'group-6' } as any],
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
  });

  describe('change Work Breakdowns toolbar button', () => {
    [
      {
        selection: [],
        toolbarHelperReturn: DISABLE_CHANGE_WORK_BREAKDOWN_BUTTON,
        expectedDisabled: true,
        state: 'it contains no selection',
      },
      {
        selection: [{ catalog: Catalog.Assemblies }],
        toolbarHelperReturn: VALID_SELECTION_FOR_CHANGE_WORK_BREAKDOWN,
        expectedDisabled: false,
        state: 'selection contains assemblies',
      },
      {
        selection: [{ catalog: Catalog.Typical }, { catalog: Catalog.Assemblies }],
        toolbarHelperReturn: INVALID_SELECTION_FOR_CHANGE_WORK_BREAKDOWN,
        expectedDisabled: true,
        state: 'selection contains a typical',
      },
    ].forEach((testcase) => {
      it(`should be ${testcase.expectedDisabled ? 'disabled' : 'enabled'} when ${testcase.state}`, () => {
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'allowChangeWorkBreakdown')
          .mockReturnValue(testcase.toolbarHelperReturn);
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
    });

    [
      {
        selectedRowsData: [{ catalog: Catalog.Assemblies }],
        toolbarHelperReturn: VALID_SELECTION_FOR_CHANGE_WORK_BREAKDOWN,
        tooltip: 'estimateTakeoffFeature.changeWorkBreakdowns.enabledTooltip',
        state: 'selection contains assemblies',
      },
      {
        selectedRowsData: [{ catalog: Catalog.Typical }],
        toolbarHelperReturn: INVALID_SELECTION_FOR_CHANGE_WORK_BREAKDOWN,
        tooltip: 'estimateTakeoffFeature.changeWorkBreakdowns.invalidSelectionTooltip',
        state: 'selection contains a typical',
      },
      {
        selectedRowsData: [],
        toolbarHelperReturn: DISABLE_CHANGE_WORK_BREAKDOWN_BUTTON,
        tooltip: 'estimateTakeoffFeature.changeWorkBreakdowns.disabledTooltip',
        state: 'it contains no selection',
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip text when ${testcase.state}`, () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        jest
          .spyOn(takeoffAuditTrailGridToolbarHelperService, 'allowChangeWorkBreakdown')
          .mockReturnValue(testcase.toolbarHelperReturn);
        initComponent();

        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'changeWorkBreakdowns');

        item.tooltipText$.subscribe();

        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });

        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
      });
    });

    it(`should be visible`, () => {
      initComponent();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'changeWorkBreakdowns');
      expect(item.visible).toEqual(true);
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

    it(`should have the icon-wbs-filter-list.svg image`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'changeWorkBreakdowns');

      expect(item.imageSrc).toEqual('assets/estimation/images/icon-wbs-filter-list.svg');
    });
  });

  describe('deleteTakeoffInformation$', () => {
    it('should call auditTrailRowUpdated when a typical is deleted successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);

      const deleteResult = { success: true, annotationGroupIdList: ['group1', 'group2'] };
      const auditTrailExpandedRowDetails = [
        {
          parentLineItemId: 'typical',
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
          parentLineItemId: 'typical',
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
          parentLineItemId: 'typical',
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
          parentLineItemId: 'typical',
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

  describe('updateTakeoffByScaleChangeSuccess$', () => {
    it('should call reloadGrid when updateTakeoffByScaleChangeSuccess$ emits', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of([]);
      takeoffOrchestratorApi.updateTakeoffByScaleChangeSuccess$ = new BehaviorSubject({ drawingId: 'drawingId1' });

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();

      fixture.detectChanges();

      expect(component.reloadGrid).toHaveBeenCalled();
    });

    it('should call auditTrailRowUpdated when an expanded rows associated drawings scale is updated successfully', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);

      const updateResult = { drawingId: 'draw-1' };
      const auditTrailExpandedRowDetails = [
        {
          parentLineItemId: 'typical',
          lineItems: [{ drawingId: 'draw-1' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();

      takeoffOrchestratorApi.updateTakeoffByScaleChangeSuccess$ = new BehaviorSubject(updateResult);

      fixture.detectChanges();

      expect(component.reloadGrid).toHaveBeenCalled();
      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('typical');
    });

    it('should not call auditTrailRowUpdated when there are no expanded rows with matching drawingId', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);

      const updateResult = { drawingId: 'draw-2' };
      const auditTrailExpandedRowDetails = [
        {
          parentLineItemId: 'typical',
          lineItems: [{ drawingId: 'draw-1' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();

      takeoffOrchestratorApi.updateTakeoffByScaleChangeSuccess$ = new BehaviorSubject(updateResult);

      fixture.detectChanges();

      expect(component.reloadGrid).toHaveBeenCalled();
      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalled();
    });

    it('should call auditTrailRowUpdated for all expanded rows that match the drawingId', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);

      const updateResult = { drawingId: 'draw-1' };
      const auditTrailExpandedRowDetails = [
        {
          parentLineItemId: 'typical1',
          lineItems: [{ drawingId: 'draw-1' }],
        },
        {
          parentLineItemId: 'typical2',
          lineItems: [{ drawingId: 'draw-1' }],
        },
        {
          parentLineItemId: 'typical3',
          lineItems: [{ drawingId: 'draw-2' }],
        },
      ];

      estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(<any>auditTrailExpandedRowDetails);
      jest.spyOn(estimateTakeoffFacade, 'auditTrailRowUpdated');

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.reloadGrid = jest.fn();

      takeoffOrchestratorApi.updateTakeoffByScaleChangeSuccess$ = new BehaviorSubject(updateResult);

      fixture.detectChanges();

      expect(component.reloadGrid).toHaveBeenCalled();
      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('typical1');
      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledWith('typical2');
      expect(estimateTakeoffFacade.auditTrailRowUpdated).not.toHaveBeenCalledWith('typical3');
      expect(estimateTakeoffFacade.auditTrailRowUpdated).toHaveBeenCalledTimes(2);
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

  describe('EstimateItemUpdateNotificationsService getEstimateItemUpdates', () => {
    it('should call refreshGrid and clearAuditTrailExpandedRowDetails when emits', () => {
      // Arrange
      const itemUpdates = new Subject<void>();
      estimateItemUpdateNotificationsService.getEstimateItemUpdates$ = () => itemUpdates.asObservable();

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component, 'refreshGrid');
      fixture.detectChanges();
      expect(component.refreshGrid).not.toHaveBeenCalled();
      // this is already called once in the constructor
      expect(estimateTakeoffFacade.clearAuditTrailExpandedRowDetails).toHaveBeenCalledTimes(1);

      // Act
      itemUpdates.next();

      // Assert
      expect(component.refreshGrid).toHaveBeenCalled();
      expect(estimateTakeoffFacade.clearAuditTrailExpandedRowDetails).toHaveBeenCalledTimes(2);
    });
  });

  describe('Drawings changes', () => {
    it('should repaint the grid when active drawings change', () => {
      // Arrange
      const repaintMock = jest.fn();
      const drawings = [{ id: 'drawing1' }, { id: 'drawing2' }] as Drawing[];
      const drawingsApi = TestBed.inject(DrawingsApi);
      jest.spyOn(drawingsApi, 'allActiveDrawings').mockReturnValue(drawings);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{ dxGrid: <any>{ instance: { repaint: repaintMock } } };

      // Act
      fixture.detectChanges();

      // Assert
      expect(repaintMock).toHaveBeenCalledTimes(1);
    });

    it('should not repaint the grid when there are no active drawings', () => {
      // Arrange
      const repaintMock = jest.fn();
      const drawings: any[] = [];
      const drawingsApi = TestBed.inject(DrawingsApi);
      jest.spyOn(drawingsApi, 'allActiveDrawings').mockReturnValue(drawings);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ repaintMock } } };

      // Act
      fixture.detectChanges();

      // Assert
      expect(repaintMock).not.toHaveBeenCalled();
    });

    it('should gracefully handle undefined mepGrid during initialization', () => {
      // Arrange
      const drawings = [{ id: 'drawing1' }] as Drawing[];
      const drawingsApi = TestBed.inject(DrawingsApi);
      jest.spyOn(drawingsApi, 'allActiveDrawings').mockReturnValue(drawings);

      // Create component but don't set mepGrid (simulating component lifecycle where mepGrid isn't ready yet)
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = undefined;

      // Act - should not throw error
      const renderFn = () => fixture.detectChanges();

      // Assert
      expect(renderFn).not.toThrow();
    });
  });

  describe('onContextMenuPreparing', () => {
    it('should return early if row type is not data', () => {
      initComponent();
      const event = {
        row: {
          rowType: 'header',
          data: { id: '1' },
        },
        items: [],
      } as any;

      component.onContextMenuPreparing(event);

      expect(event.items.length).toBe(0);
    });

    it('should select the row when context menu is opened', () => {
      initComponent();
      const rowData = { id: 'row-123', catalog: 'test' };
      const selectRowsSpy = jest.fn();

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue([]),
            selectRows: selectRowsSpy,
          },
        },
      };

      const event = {
        row: {
          rowType: 'data',
          data: rowData,
        },
        items: [],
      } as any;

      component.onContextMenuPreparing(event);

      expect(selectRowsSpy).toHaveBeenCalledWith([rowData.id], false);
    });

    it('should not select the row if it is already selected', () => {
      initComponent();
      const rowData = { id: 'row-123', catalog: 'test' };
      const selectRowsSpy = jest.fn();

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue([rowData]),
            selectRows: selectRowsSpy,
          },
        },
      };

      const event = {
        row: {
          rowType: 'data',
          data: rowData,
        },
        items: [],
      } as any;

      component.onContextMenuPreparing(event);

      expect(selectRowsSpy).not.toHaveBeenCalled();
    });

    it('should create context menu component with correct inputs', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Typicals') {
          return signal(true);
        }
        return signal(false);
      });
      initComponent();
      component.hasGraphicalTakeoff = true;

      const rowData = { id: 'row-123', catalog: 'test' };
      const mockMenuOptions = [
        { id: 'menuDelete', text: 'Delete', action: 'delete', items: [] },
      ] as MepGridContextMenu<TakeoffContextMenuAction>[];

      const contextMenuDefinition = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
      jest.spyOn(contextMenuDefinition, 'getContextMenuDefinition').mockReturnValue(mockMenuOptions);

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue([rowData]),
            selectRows: jest.fn(),
          },
        },
      };

      const event = {
        row: {
          rowType: 'data',
          data: rowData,
        },
        items: [],
      } as any;

      component.onContextMenuPreparing(event);

      expect(contextMenuDefinition.getContextMenuDefinition).toHaveBeenCalledWith([rowData], true, true);
      expect(event.items.length).toBe(1);
      expect(event.items[0].template).toBeDefined();
    });

    it('should set up context menu items array with a template function', () => {
      initComponent();
      const rowData = { id: 'row-123', catalog: 'test' };
      const mockMenuOptions = [
        { id: 'menuDelete', text: 'Delete', action: 'delete', items: [] },
      ] as MepGridContextMenu<TakeoffContextMenuAction>[];

      const contextMenuDefinition = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
      jest.spyOn(contextMenuDefinition, 'getContextMenuDefinition').mockReturnValue(mockMenuOptions);

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue([rowData]),
            selectRows: jest.fn(),
          },
        },
      };

      const event = {
        row: {
          rowType: 'data',
          data: rowData,
        },
        items: [],
      } as any;

      component.onContextMenuPreparing(event);

      expect(event.items.length).toBe(1);
      expect(typeof event.items[0].template).toBe('function');
    });

    it('should use runInInjectionContext to create the context menu component', () => {
      initComponent();
      const rowData = { id: 'row-123', catalog: 'test' };
      const mockMenuOptions = [
        { id: 'menuDelete', text: 'Delete', action: 'delete', items: [] },
      ] as MepGridContextMenu<TakeoffContextMenuAction>[];

      const contextMenuDefinition = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
      jest.spyOn(contextMenuDefinition, 'getContextMenuDefinition').mockReturnValue(mockMenuOptions);

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue([]),
            selectRows: jest.fn(),
          },
        },
      };

      const event = {
        row: {
          rowType: 'data',
          data: rowData,
        },
        items: [],
      } as any;

      expect(() => component.onContextMenuPreparing(event)).not.toThrow();
      expect(event.items.length).toBe(1);
    });
  });

  describe('handleContextMenuAction', () => {
    it('should open delete confirmation dialog when action is "delete"', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const dialogService = TestBed.inject(MepDialogService);
      const deleteConfirmationSpy = jest
        .spyOn(dialogService, 'deleteConfirmation')
        .mockReturnValue({ afterClosed$: of(false) });

      component['handleContextMenuAction']('delete');

      expect(deleteConfirmationSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.any(String),
          message: expect.any(String),
          primaryButtonText: expect.any(String),
          secondaryButtonText: expect.any(String),
          dialogWidth: '380px',
          useInnerHTML: true,
          wrapperClass: 'delete-items-dialog',
        })
      );
    });

    it('should get selected row and open edit dialog for typical when action is "edit"', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const typicalItem = { id: '1', catalog: Catalog.Typical, itemDescription: 'Typical Name' };
      component.mepGrid.dxGrid = {
        instance: {
          getSelectedRowsData: jest.fn().mockReturnValue([typicalItem]),
        },
      } as any;

      const openEditTypicalsDialogSpy = jest.spyOn(component, 'openEditTypicalsDialog');

      component['handleContextMenuAction']('edit');

      expect(component.mepGrid.dxGrid.instance.getSelectedRowsData).toHaveBeenCalled();
      expect(openEditTypicalsDialogSpy).toHaveBeenCalledWith(typicalItem);
    });

    it('should emit isMultipleDuplicateItemsPopUpVisible when action is "duplicate"', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const selectedRows = [
        { id: '1', catalog: Catalog.Assemblies },
        { id: '2', catalog: Catalog.ItemLibrary },
      ];
      component.mepGrid.dxGrid = {
        instance: {
          getSelectedRowsData: jest.fn().mockReturnValue(selectedRows),
        },
      } as any;

      const emitSpy = jest.spyOn(component.isMultipleDuplicateItemsPopUpVisible, 'emit');

      component['handleContextMenuAction']('duplicate');

      expect(emitSpy).toHaveBeenCalledWith(true);
      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith(selectedRows);
    });

    it('should emit replaceItemClicked when action is "replace"', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const selectedRows = [
        { id: '1', catalog: Catalog.Assemblies },
        { id: '2', catalog: Catalog.Topaz },
      ];
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: selectedRows });

      const emitSpy = jest.spyOn(component.replaceItemClicked, 'emit');

      component['handleContextMenuAction']('replace');

      expect(emitSpy).toHaveBeenCalledWith(selectedRows[0]);
    });

    it('should emit replaceAssemblyClicked when action is "replace" and selected item is an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const selectedAssembly = { id: '1', isAssembly: true, catalog: Catalog.Assemblies };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedAssembly] });

      const emitSpy = jest.spyOn(component.replaceAssemblyClicked, 'emit');

      component.replaceSelectedRow();

      expect(emitSpy).toHaveBeenCalledWith(selectedAssembly);
    });

    it('should emit replaceItemClicked when action is "replace" and selected item is not an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const selectedItem = { id: '1', isAssembly: false, catalog: Catalog.Topaz };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedItem] });

      const emitSpy = jest.spyOn(component.replaceItemClicked, 'emit');

      component.replaceSelectedRow();

      expect(emitSpy).toHaveBeenCalledWith(selectedItem);
    });

    it('should emit isChangeWorkBreakdownsPopUpVisible when action is "changeBreakdowns"', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const selectedRows = [{ id: '1', catalog: Catalog.Assemblies }];
      component.mepGrid.dxGrid = {
        instance: {
          getSelectedRowsData: jest.fn().mockReturnValue(selectedRows),
        },
      } as any;

      const emitSpy = jest.spyOn(component.isChangeWorkBreakdownsPopUpVisible, 'emit');

      component['handleContextMenuAction']('changeBreakdowns');

      expect(emitSpy).toHaveBeenCalledWith(true);
      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith(selectedRows);
    });

    it('should log error to console for unknown actions in default case', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      component['handleContextMenuAction']('unknownAction' as any);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Unhandled context menu action: unknownAction');
      consoleErrorSpy.mockRestore();
    });

    it('should handle all valid actions without errors', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mepGridApi = { isRowEditing: signal(false) };
      component.onGridApiReady(mepGridApi);
      fixture.detectChanges();

      jest.spyOn(component as any, 'confirmDeleteSelectedItems').mockImplementation();
      jest.spyOn(component as any, 'editSelectedItem').mockImplementation();
      jest.spyOn(component as any, 'duplicateMultipleItems').mockImplementation();
      jest.spyOn(component as any, 'replaceSelectedRow').mockImplementation();
      jest.spyOn(component as any, 'changeWorkBreakdowns').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const validActions: TakeoffContextMenuAction[] = ['delete', 'edit', 'duplicate', 'replace', 'changeBreakdowns'];
      validActions.forEach((action) => {
        component['handleContextMenuAction'](action);
      });

      expect(consoleErrorSpy).not.toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('context menu link', () => {
    it('should call estimateTakeoffFacade.linkAnnotation when link action is triggered from context menu', () => {
      initComponent();
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const linkAnnotationSpy = jest.spyOn(estimateTakeoffFacade, 'linkAnnotation');

      const selectedRows = [
        {
          id: '1',
          catalog: Catalog.Custom,
          annotationGroupId: null,
          itemDescription: 'Test Item',
          measureType: ItemMeasureType.Count,
        },
      ];
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue(selectedRows),
            selectRows: jest.fn(),
          },
        },
      };

      // Populate the selectedRows BehaviorSubject by calling onSelectionChanged
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: selectedRows });

      const mockMenuOptions = [
        { id: 'menuLink', text: 'Link', action: 'link', items: [] },
      ] as MepGridContextMenu<TakeoffContextMenuAction>[];

      const contextMenuDefinition = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
      jest.spyOn(contextMenuDefinition, 'getContextMenuDefinition').mockReturnValue(mockMenuOptions);

      const event = {
        row: {
          rowType: 'data',
          data: selectedRows[0],
        },
        items: [],
      } as any;

      // Call onContextMenuPreparing which creates the context menu component via runInInjectionContext
      component.onContextMenuPreparing(event);

      // Verify the context menu was created
      expect(event.items.length).toBe(1);
      expect(event.items[0].template).toBeDefined();

      // Get the rendered context menu element
      const contextMenuElement = event.items[0].template();
      expect(contextMenuElement).toBeDefined();

      // Find the link menu item in the DOM and simulate a click
      const linkMenuItem = contextMenuElement.querySelector('#menuLink');
      expect(linkMenuItem).toBeTruthy();

      // Trigger click event which will call onMenuItemClicked -> menuItemClicked.emit -> handleContextMenuAction -> linkAnnotation
      linkMenuItem.click();

      // Verify linkAnnotation was called with the correct parameters
      expect(linkAnnotationSpy).toHaveBeenCalledWith('1', 'Test Item', AnnotationGroupType.manualCountTakeoff);
    });
  });

  describe('context menu unlink', () => {
    it('should call takeoffOrchestratorApi.unlinkLineItemAnnotation when unlink action is triggered from context menu', () => {
      initComponent();
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const unlinkLineItemAnnotationSpy = jest.spyOn(takeoffOrchestratorApi, 'unlinkLineItemAnnotation');

      const selectedRows = [
        {
          id: '1',
          estimateId: 'est-123',
          catalog: Catalog.Custom,
          annotationGroupId: 'group-456',
          itemDescription: 'Test Linked Item',
        },
      ];
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue(selectedRows),
            selectRows: jest.fn(),
          },
        },
      };

      // Populate the selectedRows BehaviorSubject by calling onSelectionChanged
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: selectedRows });

      const mockMenuOptions = [
        { id: 'menuUnlink', text: 'Unlink', action: 'unlink', items: [] },
      ] as MepGridContextMenu<TakeoffContextMenuAction>[];

      const contextMenuDefinition = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
      jest.spyOn(contextMenuDefinition, 'getContextMenuDefinition').mockReturnValue(mockMenuOptions);

      const event = {
        row: {
          rowType: 'data',
          data: selectedRows[0],
        },
        items: [],
      } as any;

      // Call onContextMenuPreparing which creates the context menu component via runInInjectionContext
      component.onContextMenuPreparing(event);

      // Verify the context menu was created
      expect(event.items.length).toBe(1);
      expect(event.items[0].template).toBeDefined();

      // Get the rendered context menu element
      const contextMenuElement = event.items[0].template();
      expect(contextMenuElement).toBeDefined();

      // Find the unlink menu item in the DOM and simulate a click
      const unlinkMenuItem = contextMenuElement.querySelector('#menuUnlink');
      expect(unlinkMenuItem).toBeTruthy();

      // Trigger click event which will call onMenuItemClicked -> menuItemClicked.emit -> handleContextMenuAction -> unlinkLineItemAnnotation
      unlinkMenuItem.click();

      // Verify unlinkLineItemAnnotation was called with the correct parameters
      expect(unlinkLineItemAnnotationSpy).toHaveBeenCalledWith({
        estimateLineItemId: '1',
        estimateId: 'est-123',
        annotationGroupId: 'group-456',
      });
    });
  });

  describe('context menu add to typical', () => {
    it('should call typicalsApi.addItemsToTypical when typicalSelected callback is invoked', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Typicals') {
          return signal(true);
        }
        return signal(false);
      });

      initComponent();

      const selectedRows = [
        { id: 'item1', estimateId: 'est1', catalog: Catalog.Custom },
        { id: 'item2', estimateId: 'est1', catalog: Catalog.Custom },
      ];
      
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue(selectedRows),
            selectRows: jest.fn(),
          },
        },
      };

      // Mock the menu structure with nested addToTypical item
      const mockMenuOptions = [
        {
          id: 'menuTypicals',
          text: 'Typicals',
          action: null,
          items: [
            {
              id: 'addToTypical',
              text: 'Add to Typical',
              action: 'addToTypical',
              customComponentOutputs: {},
            },
          ],
        },
      ] as MepGridContextMenu<TakeoffContextMenuAction>[];

      const contextMenuDefinition = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
      jest.spyOn(contextMenuDefinition, 'getContextMenuDefinition').mockReturnValue(mockMenuOptions);

      const contextMenuEvent = {
        row: {
          rowType: 'data',
          data: selectedRows[0],
        },
        items: [],
      } as any;

      // Call onContextMenuPreparing which wires up the customComponentOutputs
      component.onContextMenuPreparing(contextMenuEvent);

      // Verify the context menu was created
      expect(contextMenuDefinition.getContextMenuDefinition).toHaveBeenCalledWith(
        selectedRows,
        component.hasGraphicalTakeoff,
        true
      );
      expect(contextMenuEvent.items.length).toBe(1);

      // After onContextMenuPreparing, the customComponentOutputs should be wired up
      // Find the typicalSelected callback that was set
      let typicalSelectedCallback: ((event: any) => void) | undefined;
      mockMenuOptions.forEach((menuItem) => {
        if (menuItem.items && menuItem.items.length > 0) {
          menuItem.items.forEach((subMenuItem) => {
            if (subMenuItem.action === 'addToTypical' && subMenuItem.customComponentOutputs) {
              typicalSelectedCallback = subMenuItem.customComponentOutputs['typicalSelected'];
            }
          });
        }
      });

      // Verify the callback was set and invoke it
      expect(typicalSelectedCallback).toBeDefined();

      const mockEvent = {
        typicalId: 'typical123',
        itemIds: ['item1', 'item2'],
      };
      typicalSelectedCallback(mockEvent);

      // Verify the API was called with correct parameters
      expect(typicalsApi.addItemsToTypical).toHaveBeenCalledWith(mockEvent.typicalId, mockEvent.itemIds);
    });

    it('should call openCreateTypicalsDialog when createNewTypical callback is invoked', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Typicals') {
          return signal(true);
        }
        return signal(false);
      });

      initComponent();
      jest.spyOn(component, 'openCreateTypicalsDialog');

      const selectedRows = [
        { id: 'item1', estimateId: 'est1', catalog: Catalog.Custom },
        { id: 'item2', estimateId: 'est1', catalog: Catalog.Custom },
      ];

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue(selectedRows),
            selectRows: jest.fn(),
          },
        },
      };

      // Mock the menu structure with nested addToTypical item
      const mockMenuOptions = [
        {
          id: 'menuTypicals',
          text: 'Typicals',
          action: null,
          items: [
            {
              id: 'addToTypical',
              text: 'Add to Typical',
              action: 'addToTypical',
              customComponentOutputs: {},
            },
          ],
        },
      ] as MepGridContextMenu<TakeoffContextMenuAction>[];

      const contextMenuDefinition = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
      jest.spyOn(contextMenuDefinition, 'getContextMenuDefinition').mockReturnValue(mockMenuOptions);

      const contextMenuEvent = {
        row: {
          rowType: 'data',
          data: selectedRows[0],
        },
        items: [],
      } as any;

      // Call onContextMenuPreparing which wires up the customComponentOutputs
      component.onContextMenuPreparing(contextMenuEvent);

      // Verify the context menu was created
      expect(contextMenuDefinition.getContextMenuDefinition).toHaveBeenCalledWith(
        selectedRows,
        component.hasGraphicalTakeoff,
        true
      );
      expect(contextMenuEvent.items.length).toBe(1);

      // After onContextMenuPreparing, the customComponentOutputs should be wired up
      // Find the createNewTypical callback that was set
      let createNewTypicalCallback: (() => void) | undefined;
      mockMenuOptions.forEach((menuItem) => {
        if (menuItem.items && menuItem.items.length > 0) {
          menuItem.items.forEach((subMenuItem) => {
            if (subMenuItem.action === 'addToTypical' && subMenuItem.customComponentOutputs) {
              createNewTypicalCallback = subMenuItem.customComponentOutputs['createNewTypical'] as () => void;
            }
          });
        }
      });

      // Verify the callback was set and invoke it
      expect(createNewTypicalCallback).toBeDefined();
      createNewTypicalCallback();

      // Verify openCreateTypicalsDialog was called
      expect(component.openCreateTypicalsDialog).toHaveBeenCalled();
    });
  });

  describe('confirmDeleteSelectedItems', () => {
    it('should open delete confirmation dialog', () => {
      initComponent();
      const dialogService = TestBed.inject(MepDialogService);
      const mockDialog = {
        afterClosed$: of(false),
      };
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue(mockDialog as any);

      (component as any).confirmDeleteSelectedItems();

      expect(dialogService.deleteConfirmation).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.any(String),
          message: expect.any(String),
          primaryButtonText: expect.any(String),
          secondaryButtonText: expect.any(String),
          dialogWidth: '380px',
          useInnerHTML: true,
          wrapperClass: 'delete-items-dialog',
        })
      );
    });

    it('should call deleteSelectedRows when dialog result is true', () => {
      initComponent();
      const dialogService = TestBed.inject(MepDialogService);
      const mockDialog = {
        afterClosed$: of(true),
      };
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue(mockDialog as any);
      const deleteSelectedItemsSpy = jest.spyOn(component, 'deleteSelectedItems');

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', estimateId: 'est1', annotationGroupId: null }]),
          },
        },
      };

      (component as any).confirmDeleteSelectedItems();

      expect(deleteSelectedItemsSpy).toHaveBeenCalled();
    });

    it('should not call deleteSelectedRows when dialog result is false', () => {
      initComponent();
      const dialogService = TestBed.inject(MepDialogService);
      const mockDialog = {
        afterClosed$: of(false),
      };
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue(mockDialog as any);
      const deleteSelectedItemsSpy = jest.spyOn(component, 'deleteSelectedItems');

      (component as any).confirmDeleteSelectedItems();

      expect(deleteSelectedItemsSpy).not.toHaveBeenCalled();
    });
  });
});
