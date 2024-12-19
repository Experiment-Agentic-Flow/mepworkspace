import { Directive, Input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { AssemblyTakeoffFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { UnableToEditAssemblyPopup } from '../unable-to-edit-assembly-pop-up/unable-to-edit-assembly-pop-up.component';
import { TakeoffAuditTrailGridColumnDefinition } from './configuration/takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridComponent } from './takeoff-audit-trail-grid.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

describe('TakeoffAuditTrailGridComponent', () => {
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
    };
  };

  @Directive({ selector: '[mepSpinner]' })
  class MepSpinnerDirectiveStub {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
    @Input() mepSpinnerPosition;
  }

  let component: TakeoffAuditTrailGridComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailGridComponent>;

  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    const stateServiceStub = {
      contentViewType$: of(ContentViewType.NAMechanical),
      userId$: EMPTY,
      selectedEstimateId$: EMPTY,
      wbsNodes$: of(),
      deletedWbsNodes$: of(),
      featureLineItemAttachments$: of(),
      isAnnotationGroupDeleted$: EMPTY,
      get currencySymbol$() {
        return of('US');
      },
      get estimateWbsTrees$() {
        return of(<any>[]);
      },
      get isAutomaticFittingsEnabled$() {
        return of(false);
      },
      get selectedEstimate$() {
        return of();
      },
      get isUnlinkedSuccessfully$() {
        return of(false);
      },
      unlinkLineItemAnnotation() {},
      startDeleteTakeoff() {},
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      get linkSuccessResult$() {
        return of();
      },
      get unlinkErrorInformation$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      },
      updateScaleInformation$: of({ success: false }),
      isAnnotationGroupUpdated$: of(false),
      deleteLineItem() {},
      isTypicalsEnabled$: of(false),
      isTypicalsGraphicalTakeoffEnabled$: of(false),
    };

    const assemblyTakeoffFacadeStub = MockService(AssemblyTakeoffFacade);
    const assemblyTakeoffService = MockService(AssemblyTakeoffService);
    const typicalsApiStub: TypicalsApi = {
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
    };

    const gridConfigFactoryStub = {
      getGridOptions() {
        return getMockGridOptions();
      },
      getSourceFilterValues() {},
      getOriginValues: () => {},
    };

    estimateTakeoffFacade = MockService(EstimateTakeoffFacade);
    spyOnAllFunctions(estimateTakeoffFacade);
    estimateTakeoffFacade.isAuditTrailLoaded$ = EMPTY;
    estimateTakeoffFacade.editAssemblySuccess$ = EMPTY;
    estimateTakeoffFacade.broadcastRefreshAuditTrailGrid$ = EMPTY;

    const columnDefinitionsStub = {
      laborUnit: {},
      pricePerUnit: {},
      priceUnit: {},
      workBreakdownExtendedColumns: [],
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
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacadeStub },
        { provide: TakeoffAuditTrailGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: TypicalsApi, useFactory: () => typicalsApiStub },
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
        { provide: Router, useFactory: () => router },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: MepDialogService, useValue: MockService(MepDialogService) },
      ],
    })
      .overrideComponent(TakeoffAuditTrailGridComponent, {
        set: {
          providers: [
            { provide: TakeoffAuditTrailGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: TakeoffAuditTrailGridConfigFactory, useValue: gridConfigFactoryStub },
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.isAlive).toBeFalsy();
  });

  it('should set isTypicalsEnabled to true when Typicals feature enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isTypicalsEnabled$ = of(true);

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isTypicalsEnabled).toBeTruthy();
  });

  it('should set isTypicalsEnabled to false when typicals feature is not enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);
    stateService.isTypicalsEnabled$ = of(false);

    component.ngOnInit();

    expect(component.isTypicalsEnabled).toBeFalsy();
  });

  it('should set isTypicalsGraphicalTakeoffEnabled to true when TypicalsGraphicalTakeoff feature enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_DEV_TypicalsGraphicalTakeoff') {
        return signal(true);
      }
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isTypicalsGraphicalTakeoffEnabled()).toBeTruthy();
  });

  it('should set isTypicalsGraphicalTakeoffEnabled to false when TypicalsGraphicalTakeoff feature is not enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_DEV_TypicalsGraphicalTakeoff') {
        return signal(false);
      }
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isTypicalsGraphicalTakeoffEnabled()).toBeFalsy();
  });

  it('should set isDuplicateRowAuditTrailEnabled to true when DuplicateRowAuditTrail feature enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }
    });
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);

    component.ngOnInit();

    expect(component.isDuplicateRowAuditTrail()).toBeTruthy();
  });

  it('should set isDuplicateRowAuditTrailEnabled to false when DuplicateRowAuditTrail feature enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(false);
      }
    });
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
   
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);

    component.ngOnInit();

    expect(component.isDuplicateRowAuditTrail()).toBeFalsy();
  });

  it('should set isLineItemAttachmentsEnabled to true when LineItemAttachments feature enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);
    stateService.featureLineItemAttachments$ = of(true);

    component.ngOnInit();

    expect(component.isLineItemAttachmentsEnabled).toBeTruthy();
  });

  it('should set isLineItemAttachmentsEnabled to false when LineItemAttachments feature is not enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);
    stateService.featureLineItemAttachments$ = of(false);

    component.ngOnInit();

    expect(component.isLineItemAttachmentsEnabled).toBeFalsy();
  });

  it('should set isMultipleDeleteEnabled to true when multiple delete feature are enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_MultipleDeleteAuditTrail') {
        return signal(true);
      }
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }
    });

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    expect(component.isMultipleDeleteEnabled()).toBeTruthy();
  });

  it('should set isMultipleDeleteEnabled to false when multiple delete feature are not enabled', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_MultipleDeleteAuditTrail') {
        return signal(false);
      }
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }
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

      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of(estimateWbsTrees));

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

    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of(estimateWbsTrees));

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

    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of(estimateWbsTrees));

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

    [
      { updateScaleSuccess: true, isAnnotationGroupUpdated: false, isAnnotationGroupDeleted: false },
      { updateScaleSuccess: false, isAnnotationGroupUpdated: true, isAnnotationGroupDeleted: false },
      { updateScaleSuccess: false, isAnnotationGroupUpdated: false, isAnnotationGroupDeleted: true },
      { updateScaleSuccess: true, isAnnotationGroupUpdated: true, isAnnotationGroupDeleted: false },
      { updateScaleSuccess: false, isAnnotationGroupUpdated: true, isAnnotationGroupDeleted: true },
      { updateScaleSuccess: true, isAnnotationGroupUpdated: false, isAnnotationGroupDeleted: true },
      { updateScaleSuccess: true, isAnnotationGroupUpdated: true, isAnnotationGroupDeleted: true },
    ].forEach((testCase) => {
      it(`should refresh grid when ${testCase.updateScaleSuccess} or ${testCase.isAnnotationGroupUpdated} or ${testCase.isAnnotationGroupDeleted}`, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const stateService = TestBed.inject(StateService);
        stateService.updateScaleInformation$ = of({ success: testCase.updateScaleSuccess });
        stateService.isAnnotationGroupUpdated$ = of(testCase.isAnnotationGroupUpdated);
        stateService.isAnnotationGroupDeleted$ = of(testCase.isAnnotationGroupDeleted);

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
      const stateService = TestBed.inject(StateService);
      stateService.updateScaleInformation$ = of({ success: false });

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).not.toHaveBeenCalled();
    });

    it(`should NOT refresh grid when annotation group was not updated`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const stateService = TestBed.inject(StateService);
      stateService.isAnnotationGroupUpdated$ = of(false);

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).not.toHaveBeenCalled();
    });

    it('should not refresh grid when annotations were not deleted successfully', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const stateService = TestBed.inject(StateService);
      stateService.isAnnotationGroupDeleted$ = of(false);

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
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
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
      expect(mepGrid.gridOptions.toolbarOptions.showColumnPicker).toEqual(true);
      expect(mepGrid.gridOptions.stateStoring.type).toEqual('localStorage');
    });

    [
      { isTypicalsEnabled: true, isMultipleDeleteEnabled: false, isMultipleDuplicateInAuditTrailEnable: false },
      { isTypicalsEnabled: false, isMultipleDeleteEnabled: true, isMultipleDuplicateInAuditTrailEnable: false },
      { isTypicalsEnabled: false, isMultipleDeleteEnabled: false, isMultipleDuplicateInAuditTrailEnable: true },
    ].forEach((testCase) => {
      it(`should allow selection on multiple rows when isTypicalsEnabled is ${testCase.isTypicalsEnabled}
        and isMultipleDeleteEnabled is ${testCase.isMultipleDeleteEnabled}
        and isMultipleDuplicateInAuditTrailEnable is ${testCase.isMultipleDuplicateInAuditTrailEnable}`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.isTypicalsEnabled$ = of(testCase.isTypicalsEnabled);
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_MultipleDeleteAuditTrail') {
            return signal(testCase.isMultipleDeleteEnabled);
          }
          if (arg === 'TruEst_MultipleDuplicateAuditTrail') {
            return signal(testCase.isMultipleDuplicateInAuditTrailEnable);
          }
          if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
            return signal(true);
          }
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
        expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
        expect(mepGrid.gridOptions.selection.selectAllMode).toEqual('page');
        expect(mepGrid.gridOptions.selection.allowSelectAll).toBeTruthy();
        expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('none');
      });
    });

    it('should not allow selection on multiple rows when isTypicalsEnabled and feature flags for multiple delete and multiple duplicate are false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isTypicalsEnabled$ = of(false);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === 'TruEst_MultipleDeleteAuditTrail') {
          return signal(false);
        }
        if (arg === 'TruEst_MultipleDuplicateAuditTrail') {
          return signal(false);
        }
        if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
          return signal(true);
        }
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
      const stateService = TestBed.inject(StateService);
      const startDeleteTakeoffSpy = jest.spyOn(stateService, 'startDeleteTakeoff');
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
        estimateLineItemId: selectedRowData.id,
        annotationGroupIdList: null,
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
        const stateService = TestBed.inject(StateService);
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
  });

  it('should hide `attachments` column when featureLineItemAttachments$ is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureLineItemAttachments$ = of(false);

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    const dataGridStub = { dxGrid: { instance: { columnOption: jest.fn() } } };
    Object.defineProperty(component, 'mepGrid', { get: () => dataGridStub, set: () => {} });

    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenNthCalledWith(1, 'attachments', 'visible', false);
  });

  it('should provide a storage key for saving grid state that is unique for the user, for a specific estimate and the audit trail grid', () => {
    const stateService = TestBed.inject(StateService);
    stateService.contentViewType$ = of(ContentViewType.UK);
    stateService.userId$ = of('user-id-1');
    stateService.selectedEstimateId$ = of('estimate-id-1');

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

    fixture.detectChanges();

    const expectedStorageKey = 'audit-trail-grid-user-state-user-id-1-estimateId-estimate-id-1';
    expect(component.gridOptions.stateStoring.storageKey).toEqual(expectedStorageKey);
  });

  it('should not set storage key for saving grid state if no userId', () => {
    const stateService = TestBed.inject(StateService);
    stateService.contentViewType$ = of(ContentViewType.UK);
    stateService.userId$ = of(null);
    stateService.selectedEstimateId$ = of('estimate-id-1');

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

    fixture.detectChanges();

    expect(component.gridOptions.stateStoring.storageKey).toEqual('');
  });

  it('should not set storage key for saving grid state if no selectedEstimateId', () => {
    const stateService = TestBed.inject(StateService);
    stateService.contentViewType$ = of(ContentViewType.UK);
    stateService.userId$ = of('user-id-1');
    stateService.selectedEstimateId$ = of(null);

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

    fixture.detectChanges();

    expect(component.gridOptions.stateStoring.storageKey).toEqual('');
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
          if (arg === 'TruEst_MultipleDuplicateAuditTrail') {
            return signal(false);
          }
          if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
            return signal(true);
          }
          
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
          if (arg === 'TruEst_MultipleDuplicateAuditTrail') {
            return signal(false);
          }
          if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
            return signal(true);
          }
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
        isMultipleDuplicateInAuditTrailEnable: false,
        emptySelection: true,
        multipleRowsWithoutTypical: true,
        multipleRowsWithTypical: true,
        singleRow: false,
        singleRowTypical: true,
      },
      {
        isMultipleDuplicateInAuditTrailEnable: true,
        emptySelection: true,
        multipleRowsWithoutTypical: false,
        multipleRowsWithTypical: false,
        singleRow: false,
        singleRowTypical: false,
      },
    ].forEach((testcase) => {
      it(`should be enabled when multiple duplicate feature fag is on ${testcase.isMultipleDuplicateInAuditTrailEnable}`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_MultipleDeleteAuditTrail') {
            return signal(false);
          }
          if (arg === 'TruEst_MultipleDuplicateAuditTrail') {
            return signal(testcase.isMultipleDuplicateInAuditTrailEnable);
          }
          if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
            return signal(true);
          }
        });

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.isAlive = true;
        fixture.detectChanges();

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
        isMultipleDuplicateInAuditTrailEnable: false,
      },
      {
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
        isMultipleDuplicateInAuditTrailEnable: false,
      },
      {
        selectedRowsData: [
          { id: '1', catalog: Catalog.Assemblies },
          { id: '2', catalog: Catalog.Typical },
        ],
        isMultipleDuplicateInAuditTrailEnable: true,
      },
      {
        selectedRowsData: [
          { id: '1', catalog: Catalog.Typical },
          { id: '2', catalog: Catalog.Typical },
        ],
        isMultipleDuplicateInAuditTrailEnable: true,
      },
    ].forEach((testcase) => {
      it(`should enable duplicate button and provide specific translated tooltip when
          number of rows are ${testcase.selectedRowsData.length}
          and feature flag TruEst_MultipleDeleteAuditTrail is ${testcase.isMultipleDuplicateInAuditTrailEnable}`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_MultipleDeleteAuditTrail') {
            return signal(false);
          }
          if (arg === 'TruEst_MultipleDuplicateAuditTrail') {
            return signal(testcase.isMultipleDuplicateInAuditTrailEnable);
          }
          if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
            return signal(true);
          }
        });

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.isAlive = true;
        fixture.detectChanges();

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
          { id: '1', catalog: Catalog.ItemLibrary },
          { id: '2', catalog: Catalog.Assemblies },
        ],
        isMultipleDuplicateInAuditTrailEnable: false,
      },
      {
        selectedRowsData: [],
        isMultipleDuplicateInAuditTrailEnable: false,
      },
      {
        selectedRowsData: [],
        isMultipleDuplicateInAuditTrailEnable: true,
      },
    ].forEach((testcase) => {
      it(`should disable duplicate button and provide specific translated tooltip when
          number of rows are ${testcase.selectedRowsData.length}
          and feature flag TruEst_MultipleDeleteAuditTrail is ${testcase.isMultipleDuplicateInAuditTrailEnable}
          or all selected rows are typicals`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === 'TruEst_MultipleDeleteAuditTrail') {
            return signal(false);
          }
          if (arg === 'TruEst_MultipleDuplicateAuditTrail') {
            return signal(testcase.isMultipleDuplicateInAuditTrailEnable);
          }
          if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
            return signal(true);
          }
        });
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.isAlive = true;
        fixture.detectChanges();

        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
        item.tooltipText$.subscribe();
        component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.disabledDuplicateButtonTooltip');
      });
    });

    it('should be visible while isDuplicateRowAuditTrailEnabled is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
          return signal(true);
        }
        return signal(false);
      });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      const stateService = TestBed.inject(StateService);
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      const isVisible = item.visible;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(isVisible).toBeTruthy();
    });

    it('should NOT be visible while isDuplicateRowAuditTrailEnabled is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
          return signal(false);
        }
        return signal(false);
      });
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      const stateService = TestBed.inject(StateService);
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      const isVisible = item.visible;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(isVisible).toBeFalsy();
    });

    it('should emit the selected rows when clicked', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
          return signal(true);
        }
        return signal(false);
      });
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
      const stateService = TestBed.inject(StateService);
      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', quantity: 10 }]),
        },
      };
      fixture.detectChanges();

      component.duplicateSelectedRowClicked.emit = jest.fn();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(component.duplicateSelectedRowClicked.emit).toHaveBeenCalledWith({ id: '1', quantity: 10 } as any);
    });

    describe('TruEst_MultipleDuplicateAuditTrail', () => {
      it('should emit isMultipleDuplicateItemsPopUpVisible', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
          if (arg === FeatureFlags.TruEst_MultipleDuplicateAuditTrail || arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
            return signal(true);
          }
        });
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;

        const stateService = TestBed.inject(StateService);
        fixture.detectChanges();

        component.isMultipleDuplicateItemsPopUpVisible.emit = jest.fn();

        const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
        item.itemClicked(undefined);
        fixture.detectChanges();

        expect(component.isMultipleDuplicateItemsPopUpVisible.emit).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('attachments audit trail item button', () => {
    it('should be disabled if no rows are selected', () => {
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
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '123456' }]),
        },
      };
      fixture.detectChanges();

      let buttonIsDisabled = false;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeTruthy();
    });

    it('should enable if grid row selected while list has more than one item', () => {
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
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '123456' }]),
        },
      };
      fixture.detectChanges();

      let buttonIsDisabled = false;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeFalsy();
    });

    it('should provide a translated tooltip of attachments button while items selected', () => {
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
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '123456' }]),
        },
      };
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.attachmentsButtonTooltip');
    });

    it('should provide a translated tooltip of delete button while no items selected', () => {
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
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '123456' }]),
        },
      };
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.disabledAttachmentsButtonTooltip');
    });

    it('should be visible while isLineItemAttachmentsEnabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      const stateService = TestBed.inject(StateService);
      stateService.featureLineItemAttachments$ = of(true);
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      const isVisible = item.visible;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(isVisible).toBeTruthy();
    });

    it('should NOT be visible while isLineItemAttachmentsEnabled is false', () => {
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
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '123456' }]),
        },
      };
      const stateService = TestBed.inject(StateService);
      stateService.featureLineItemAttachments$ = of(false);
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      const isVisible = item.visible;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(isVisible).toBeFalsy();
    });

    it('should call openAttachmentsPanel() on the audit trail attachments button click', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }],
        },
      });
      component.isAlive = true;
      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '123456' }]),
        },
      };
      const stateService = TestBed.inject(StateService);
      stateService.featureLineItemAttachments$ = of(true);
      fixture.detectChanges();

      const attachmentsSpy = jest.spyOn(component, 'openAttachmentsPanel');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(attachmentsSpy).toHaveBeenCalled();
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
      const stateService = TestBed.inject(StateService);
      stateService.isTypicalsEnabled$ = of(true);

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
        if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
          return signal(true);
        }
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
      const stateService = TestBed.inject(StateService);
      stateService.isTypicalsEnabled$ = of(true);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = true;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(false);
    });

    it('should NOT be visible while isTypicalsGraphicalTakeoffEnabled is false and hasGraphicalTakeoff is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isTypicalsEnabled$ = of(false);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = false;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');
      const isVisible = item.visible;

      expect(isVisible).toEqual(false);
    });

    it('should assign typicalDropDownComponent as html template ref', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isTypicalsEnabled$ = of(true);
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'typicals');

      expect(item.htmlTemplateRef).toEqual(fixture.componentInstance.typicalDropDownComponent);
    });
  });

  describe('openCreateTypicalsDialog', () => {
    it('should call router.navigate', () => {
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

    it('should set selected items from the grid', () => {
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
      const stateService = TestBed.inject(StateService);
      stateService.isTypicalsEnabled$ = of(true);

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.setSelectedItems = jest.fn();

      fixture.detectChanges();
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', quantity: 10 }]),
        },
      };
      fixture.detectChanges();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });

      component.openCreateTypicalsDialog();

      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([{ id: '1', quantity: 10 }] as any);
      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledTimes(1);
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

  describe('openAttachmentsPanel', () => {
    it('should get selected Rows Data and emit a showAttachments event', () => {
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
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([{ id: '123456' }]),
        },
      };

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      const openAttachmentsSpy = jest.spyOn(component.showAttachments, 'emit');
      fixture.detectChanges();

      component.openAttachmentsPanel();

      expect(component.mepGrid.dxGrid.instance.getSelectedRowsData).toHaveBeenCalled();
      expect(openAttachmentsSpy).toHaveBeenCalledWith({ id: '123456' });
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
          deselectRows: (param) => {},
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
    const stateService = TestBed.inject(StateService);

    stateService.wbsNodes$ = of(wbsNodes);

    jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of(estimateReferenceTrees));

    fixture.detectChanges();

    expect(component.wbsTreeActiveNodesDictionary).toEqual(expectedResult);
  });

  describe('replace audit trail item button', () => {
    [
      {
        tooltip: 'estimateTakeoffFeature.disabledReplaceAssemblyTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', isAssembly: true }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledReplaceButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', catalog: Catalog.Typical }],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledReplaceButtonTooltip',
        state: 'disabled',
        selectedRowsData: [
          { id: '1', isAssembly: false },
          { id: '2', catalog: Catalog.Custom },
        ],
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledReplaceButtonTooltip',
        state: 'disabled',
        selectedRowsData: [
          { id: '1', isAssembly: false },
          { id: '2', catalog: Catalog.Typical },
        ],
      },
      {
        tooltip: 'estimateTakeoffFeature.enabledReplaceButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', isAssembly: false }],
      },
      { tooltip: 'estimateTakeoffFeature.disabledReplaceButtonTooltip', state: 'disabled', selectedRowsData: [] },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of replace button if button is ${testcase.state} `, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate').mockReturnValue(testcase.tooltip);

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
        let buttonTooltipText = '';
        item.tooltipText$.subscribe((tooltipText) => (buttonTooltipText = tooltipText));
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonTooltipText).toEqual('' + testcase.tooltip);
      });
    });

    [
      {
        selectedRowsData: [{ id: '1', isAssembly: false }],
      },
      {
        selectedRowsData: [{ id: '1', catalog: Catalog.Custom }],
      },
    ].forEach((testcase) => {
      it('should be enabled if only one row has been selected and is not typical or assembly item', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
        let buttonIsDisabled = false;
        item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(buttonIsDisabled).toEqual(false);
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

    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of(expectedWbsTrees));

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
    it('should emit selected line item id when a single row is selected and not shift key', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [
        { annotationGroupId: '1234', id: '1', quantity: 10 },
        <any>{ annotationGroupId: '1234', id: '2', quantity: 10 },
      ];
      const mockWindowEvent = {
        shiftKey: false,
      };
      (window as any).event = mockWindowEvent;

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
      const mockWindowEvent = {
        shiftKey: true,
      };
      (window as any).event = mockWindowEvent;

      fixture.detectChanges();

      const selectedItemIdSpy = jest.spyOn(component.selectedItemId, 'emit');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(selectedItemIdSpy).not.toHaveBeenCalled();
    });

    it('should not emit selected line item id when a single row is selected and shift key', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [
        { annotationGroupId: '1234', id: '1', quantity: 10 },
        <any>{ annotationGroupId: '1234', id: '2', quantity: 10 },
      ];
      const mockWindowEvent = {
        shiftKey: true,
      };
      (window as any).event = mockWindowEvent;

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
        selectedRowsData: [{ id: '1', catalog: Catalog.Custom }],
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
      const stateService = TestBed.inject(StateService);
      const unlinkLineItemAnnotationSpy = jest.spyOn(stateService, 'unlinkLineItemAnnotation');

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
        const stateService = TestBed.inject(StateService);
        jest.spyOn(stateService, 'isUnlinkedSuccessfully$', 'get').mockReturnValue(of(testcase.isUnlinkedSuccessfully));
        jest.spyOn(stateService, 'linkSuccessResult$', 'get').mockReturnValue(of(testcase.linkSuccessResult));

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
        const stateService = TestBed.inject(StateService);
        jest.spyOn(stateService, 'isUnlinkedSuccessfully$', 'get').mockReturnValue(of(testcase.isUnlinkedSuccessfully));
        jest.spyOn(stateService, 'linkSuccessResult$', 'get').mockReturnValue(of(testcase.linkSuccessResult));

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
        const stateService = TestBed.inject(StateService);
        jest.spyOn(stateService, 'isUnlinkedSuccessfully$', 'get').mockReturnValue(of(testcase.isUnlinkedSuccessfully));
        jest.spyOn(stateService, 'linkSuccessResult$', 'get').mockReturnValue(of(testcase.linkSuccessResult));

        const component = fixture.componentInstance;
        component.refreshGrid = jest.fn();
        component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

        fixture.detectChanges();

        expect(component.refreshGrid).not.toHaveBeenCalled();
      });
    });

    it('should stop the spinner when unlinkErrorInformation$ is not null', () => {
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'unlinkErrorInformation$', 'get').mockReturnValue(of({ errorMessage: 'My error' }));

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
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isUnlinkedSuccessfully$', 'get').mockReturnValue(of(true));

      const component = fixture.componentInstance;
      fixture.detectChanges();

      let disableUnlinkButton: boolean;
      const unlinkButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'unlink');
      unlinkButton.disableItem$.subscribe((disabled) => (disableUnlinkButton = disabled));

      expect(disableUnlinkButton).toEqual(true);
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
        const stateService = TestBed.inject(StateService);

        const linkSuccessResult = {
          success: true,
          estimateLineItemId: '',
          annotationGroupId: 'annotationGroupId',
          itemDescription: '',
        };
        jest.spyOn(stateService, 'linkSuccessResult$', 'get').mockReturnValue(of(linkSuccessResult));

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
    it('should call refreshGrid when isDeleteTakeoffSuccessfully$ is true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();

      fixture.detectChanges();

      expect(component.refreshGrid).toHaveBeenCalledTimes(1);
    });

    it('should stop the spinner when isDeleteTakeoffSuccessfully$ is true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const component = fixture.componentInstance;
      component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call refreshGrid and stop the spinner when isDeleteTakeoffSuccessfully$ is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(false));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      expect(component.refreshGrid).not.toHaveBeenCalled();
      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });

    it('should call startDeleteTakeoff and start the spinner when estimateLineItem.isAutomaticFitting is false on deleteSelectedRows', () => {
      const stateService = TestBed.inject(StateService);
      const startDeleteTakeoffSpy = jest.spyOn(stateService, 'startDeleteTakeoff');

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
            refresh() {},
          },
        },
      };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedRowData] });
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();
      fixture.detectChanges();

      component.deleteSelectedRows();

      const expectedDeleteItem = {
        estimateLineItemId: selectedRowData.id,
        annotationGroupIdList: [selectedRowData.annotationGroupId],
        estimateId: selectedRowData.estimateId,
      };
      expect(startDeleteTakeoffSpy).toHaveBeenCalledWith(expectedDeleteItem);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(true);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    it('should call startDeleteTakeoff and start the spinner when estimateLineItem.isAutomaticFitting is true but has no annotation on deleteSelectedRows', () => {
      const stateService = TestBed.inject(StateService);
      const startDeleteTakeoffSpy = jest.spyOn(stateService, 'startDeleteTakeoff');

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
            refresh() {},
          },
        },
      };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [selectedRowData] });
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();
      fixture.detectChanges();

      component.deleteSelectedRows();

      const expectedDeleteItem = {
        estimateLineItemId: selectedRowData.id,
        annotationGroupIdList: null,
        estimateId: selectedRowData.estimateId,
      };
      expect(startDeleteTakeoffSpy).toHaveBeenCalledWith(expectedDeleteItem);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(true);
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    });

    it(`should call startDeleteTakeoff when estimateLineItem.isAutomaticFitting is true on deleteSelectedRows`, () => {
      const stateService = TestBed.inject(StateService);
      const startDeleteTakeoffSpy = jest.spyOn(stateService, 'startDeleteTakeoff');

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
        estimateLineItemId: selectedRowData.id,
        annotationGroupIdList: null,
        estimateId: selectedRowData.estimateId,
      };

      expect(startDeleteTakeoffSpy).toHaveBeenCalledWith(expectedDeleteItem);
    });
  });

  it('should stop the spinner when deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
    jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of({ errorMessage: 'error on delete' }));

    const component = fixture.componentInstance;
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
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
    it(`should not call refreshGrid and stop the spinner when deleteErrorInformation$ is undefined`, () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(item.deleteErrorInformation));

      const component = fixture.componentInstance;
      component.refreshGrid = jest.fn();
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

      fixture.detectChanges();

      expect(component.refreshGrid).not.toHaveBeenCalled();
      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });
  });

  it('should call refreshGrid and stop the spinner when deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const stateService = TestBed.inject(StateService);

    jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
    jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of({ errorMessage: 'error on delete' }));

    const component = fixture.componentInstance;
    component.refreshGrid = jest.fn();
    const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner').mockImplementation();

    fixture.detectChanges();

    expect(component.refreshGrid).toHaveBeenCalled();
    expect(onToggleSpinnerSpy).toHaveBeenCalled();
  });

  describe('can editAssemblyOrTypical', () => {
    it('should call assemblySelectedForEdit (or not, depending on data) when itemClicked and item selected is an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);

      fixture.detectChanges();

      const toolbarItem = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'editAssemblyOrTypical'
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

      assemblyProperties.itemFrequency = 1;
      toolbarItem.itemClicked({});
      expect(assemblyTakeoffFacade.assemblySelectedForEdit).toHaveBeenCalled();
    });

    it('should enable editAssemblyOrTypical if grid row selected and isAssembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }],
        },
      });
      component.isAlive = true;
      fixture.detectChanges();

      let buttonIsDisabled = false;
      const toolbarItem = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'editAssemblyOrTypical'
      );
      toolbarItem.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();
      expect(buttonIsDisabled).toBeTruthy();

      buttonIsDisabled = false;
      toolbarItem.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ isAssembly: false }] });
      fixture.detectChanges();
      expect(buttonIsDisabled).toBeTruthy();

      buttonIsDisabled = true;
      toolbarItem.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ isAssembly: true }] });
      fixture.detectChanges();
      expect(buttonIsDisabled).toBeFalsy();
    });

    it('should enable editAssemblyOrTypical if grid row selected and is typical and hasGraphicalTakeoff is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isTypicalsEnabled$ = of(true);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }],
        },
      });
      component.isAlive = true;
      component.hasGraphicalTakeoff = false;
      fixture.detectChanges();

      let buttonIsDisabled = false;
      const toolbarItem = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'editAssemblyOrTypical'
      );
      toolbarItem.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();
      expect(buttonIsDisabled).toBeTruthy();

      buttonIsDisabled = false;
      toolbarItem.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ isAssembly: false, catalog: Catalog.Typical }],
      });
      fixture.detectChanges();
      expect(buttonIsDisabled).toBeFalsy();
    });

    it('should call openEditTypicalsDialog when itemClicked and item selected is a typical', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const toolbarItem = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'editAssemblyOrTypical'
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
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', isAssembly: false }],
        isTypicalEnable: false,
        hasGraphicalTakeoff: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', isAssembly: false }],
        isTypicalEnable: false,
        hasGraphicalTakeoff: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', isAssembly: false }],
        isTypicalEnable: true,
        hasGraphicalTakeoff: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
        isTypicalEnable: false,
        hasGraphicalTakeoff: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
        isTypicalEnable: true,
        hasGraphicalTakeoff: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', catalog: Catalog.ItemLibrary }],
        isTypicalEnable: false,
        hasGraphicalTakeoff: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.editAssemblyButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', isAssembly: true }],
        isTypicalEnable: false,
        hasGraphicalTakeoff: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.editAssemblyButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', isAssembly: true }],
        isTypicalEnable: true,
        hasGraphicalTakeoff: true,
      },
      {
        tooltip: 'estimateTakeoffFeature.editAssemblyButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', isAssembly: true }],
        isTypicalEnable: false,
        hasGraphicalTakeoff: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyOrTypicalButtonTooltip',
        state: 'disabled',
        selectedRowsData: [
          { id: '1', catalog: Catalog.Typical },
          { id: '2', isAssembly: true },
        ],
        isTypicalEnable: true,
        hasGraphicalTakeoff: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.editAssemblyOrTypicalButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', isAssembly: false, catalog: Catalog.Typical }],
        isTypicalEnable: true,
        hasGraphicalTakeoff: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyOrTypicalButtonTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', isAssembly: false, catalog: Catalog.TopazComponent }],
        isTypicalEnable: true,
        hasGraphicalTakeoff: false,
      },
      {
        tooltip: 'estimateTakeoffFeature.disabledEditAssemblyOrTypicalButtonTooltip',
        state: 'disabled',
        selectedRowsData: [],
        isTypicalEnable: true,
        hasGraphicalTakeoff: false,
      },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of edit assembly or typical button if button is ${testcase.state}, isTypicalEnable is ${testcase.isTypicalEnable} and hasGraphicalTakeoff is ${testcase.hasGraphicalTakeoff}`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.isTypicalsEnabled$ = of(testcase.isTypicalEnable);

        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        const component = fixture.componentInstance;
        component.hasGraphicalTakeoff = testcase.hasGraphicalTakeoff;
        const mockWindowEvent = {
          shiftKey: false,
        };
        (window as any).event = mockWindowEvent;

        fixture.detectChanges();
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate').mockReturnValue(testcase.tooltip);

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'editAssemblyOrTypical');
        let buttonTooltipText = '';
        item.tooltipText$.subscribe((tooltipText) => (buttonTooltipText = tooltipText));
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonTooltipText).toEqual('' + testcase.tooltip);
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

  it('should select the rows that contain the items that are return by getSelectedItems from typicalsApi', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isTypicalsEnabled$ = of(true);
    initComponent();
    const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
    selectedItemsSignalService.setSelectedItems = jest.fn();
    const mockEstimateLineItemsIds = ['id1', 'id2'];
    const mockSelectedItems = [{ id: 'id1' } as EstimateLineItem, { id: 'id2' } as EstimateLineItem];

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', catalog: Catalog.TopazComponent }]),
        selectRows: jest.fn(),
      },
    };
    jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(mockSelectedItems);
    jest.spyOn(component.mepGrid.dxGrid.instance, 'selectRows');
    component.ngOnInit();

    selectedItemsSignalService.setSelectedItems(mockSelectedItems);
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(mockEstimateLineItemsIds, false);
  });

  it('should deselect all the rows when there are no items selected in selectedItems from typicalsApi', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isTypicalsEnabled$ = of(true);
    initComponent();
    const typicalsApi = TestBed.inject(TypicalsApi);
    typicalsApi.getTypicalDefinition = jest.fn();
    const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', catalog: Catalog.TopazComponent }]),
        deselectAll: jest.fn(),
      },
    };
    jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue([]);
    jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    component.ngOnInit();

    selectedItemsSignalService.setSelectedItems([]);
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
  });

  it('should not save in dxGrid state the selectedRowsKeys when isTypicalsEnabled is true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isTypicalsEnabled$ = of(true);
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    // Simulate the customSave function
    const state = {
      selectedRowKeys: ['id1', 'id2'],
      otherState: 'someValue',
    };
    mepGrid.gridOptions.stateStoring.customSave(state);
    const savedState = JSON.parse(localStorage.getItem('gridState'));

    expect(savedState.selectedRowKeys).toBeUndefined();
    expect(savedState.otherState).toEqual('someValue');
  });

  it('should not deselect or select rows when typicalAlreadySelected is true', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        getSelectedRowsData: jest.fn().mockReturnValue([{ id: '1', catalog: Catalog.Typical }]),
        deselectAll: jest.fn(),
        selectRows: jest.fn(),
      },
    };
    jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    jest.spyOn(component.mepGrid.dxGrid.instance, 'selectRows');
    component.ngOnInit();

    expect(component.mepGrid.dxGrid.instance.deselectAll).not.toHaveBeenCalled();
    expect(component.mepGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
  });

  it('should call deleteSelectedRows when isMultipleDeleteEnabled is false', () => {
    let dialogService = TestBed.inject(MepDialogService); 
    jest.spyOn(dialogService, 'deleteMultipleItemsConfirmation').mockReturnValue({ afterClosed$: of(false) });     
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_MultipleDeleteAuditTrail') {
        return signal(false);
      }
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }
    });    
    
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();    

    const toolbarItem = component.gridOptions.toolbarOptions.items.find(
      (item) => item.template === 'deleteAction'
    );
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
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }
    });    
    
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();    

    const toolbarItem = component.gridOptions.toolbarOptions.items.find(
      (item) => item.template === 'deleteAction'
    );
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
      if (arg === FeatureFlags.TruEst_DuplicateRowAuditTrail) {
        return signal(true);
      }

    });    
    
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();    

    const toolbarItem = component.gridOptions.toolbarOptions.items.find(
      (item) => item.template === 'deleteAction'
    );
    jest.spyOn(component, 'deleteSelectedRows').mockImplementation();

    toolbarItem.itemClicked({});

    expect(component.deleteSelectedRows).not.toHaveBeenCalled();
  });
});
