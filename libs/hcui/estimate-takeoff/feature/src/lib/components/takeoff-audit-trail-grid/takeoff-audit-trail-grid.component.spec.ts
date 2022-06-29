import DataSource from 'devextreme/data/data_source';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridComponent } from './takeoff-audit-trail-grid.component';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AssemblyType, ItemMeasureType, WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffAuditTrailGridColumnDefinition } from './configuration/takeoff-audit-trail-grid-column-definition';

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
      onEditorPreparing: undefined,
      onToolbarPreparing: undefined,
      onOptionChanged: undefined,
      onSelectionChanged: undefined,
      onRowRemoved: undefined,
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

  beforeEach(() => {
    const stateServiceStub = {
      contentViewType$: of(ContentViewType.NAMechanical),
      userId$: EMPTY,
      customerWbsNodes$: of(),
      deletedWbsNodes$: of(),
      isDuplicateRowAuditTrailEnabled$: of(),
      featureLineItemAttachments$: of(),
      isQuantityColumnEnabled$: of(),
      isDevAutomaticFittings$: of(),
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
      getWorkBreakdownTreeIdColors() {
        return of([]);
      },
    };

    const toastServiceStub = MockService(ToastService);

    const gridConfigFactoryStub = {
      getGridOptions() {
        return getMockGridOptions();
      },
      getSourceFilterValues() {},
      getOriginValues: () => {},
    };

    const estimateTakeoffFacadeStub = <any>{
      isAuditTrailLoaded$: EMPTY,
    };

    const columnDefinitionsStub = {
      workBreakdownExtendedColumns: [],
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffAuditTrailGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffAuditTrailGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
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

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.isAlive).toBeFalsy();
  });

  it('should set isDuplicateRowAuditTrailEnabled to true when DuplicateRowAuditTrail feature enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);
    stateService.isDuplicateRowAuditTrailEnabled$ = of(true);

    component.ngOnInit();

    expect(component.isDuplicateRowAuditTrail).toBeTruthy();
  });

  it('should set isDuplicateRowAuditTrailEnabled to false when DuplicateRowAuditTrail feature enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);
    stateService.isDuplicateRowAuditTrailEnabled$ = of(false);

    component.ngOnInit();

    expect(component.isDuplicateRowAuditTrail).toBeFalsy();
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

  it('should set isDevAutomaticFittings to true when DevAutomaticFittings feature enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);
    stateService.isDevAutomaticFittings$ = of(true);

    component.ngOnInit();

    expect(component.isDevAutomaticFittings).toBeTruthy();
  });

  it('should set isDevAutomaticFittings to false when DevAutomaticFittings feature enabled', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(StateService);
    stateService.isDevAutomaticFittings$ = of(false);

    component.ngOnInit();

    expect(component.isDevAutomaticFittings).toBeFalsy();
  });

  [
    { dataField: 'workBreakdown1', treeId: 'id1', name: 'Work Breakdown', color: 'red' },
    { dataField: 'workBreakdown2', treeId: 'id2', name: 'WorkBreakdown2', color: 'yellow' },
    { dataField: 'workBreakdown3', treeId: 'id3', name: 'WorkBreakdown3', color: 'blue' },
    { dataField: 'workBreakdown4', treeId: 'id4', name: 'WorkBreakdown4', color: 'green' },
  ].forEach((testCase) =>
    it('loadCellLookupData() should return category nodes and color for any wbs datafield', () => {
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
      const treeIdColors = [
        {
          treeId: testCase.treeId,
          color: testCase.color,
        },
      ];

      const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      columnDefinitions.workBreakdownExtendedColumns = [{ dataField: testCase.dataField }];
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of(estimateWbsTrees));
      spyOn(stateService, 'getWorkBreakdownTreeIdColors').and.returnValue(of(treeIdColors));

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.wbsTreeActiveNodesDictionary[testCase.name] = wbsNodes;
      fixture.detectChanges();

      const result = component.loadCellLookupData({ column: { dataField: testCase.dataField } });

      expect(result).toEqual({ wbsNodes: wbsNodes, color: testCase.color });
    })
  );

  it('loadCellLookupData() should return an empty list for wbsNodes if there are no active nodes for specified category', () => {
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
    const treeIdColors = [
      {
        treeId: treeId,
        color: color,
      },
    ];

    const dataField = 'workBreakdown1';

    const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    columnDefinitions.workBreakdownExtendedColumns = [{ dataField: dataField }];
    columnDefinitions.length = { dataField: 'length' };
    columnDefinitions.count = { dataField: 'count' };

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of(estimateWbsTrees));
    spyOn(stateService, 'getWorkBreakdownTreeIdColors').and.returnValue(of(treeIdColors));

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.wbsTreeActiveNodesDictionary[treeName] = [];
    fixture.detectChanges();

    const result = component.loadCellLookupData({ column: { dataField: dataField } });

    expect(result).toEqual({ wbsNodes: [], color: color });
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
    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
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
      const refreshGridSpy = spyOn(component, 'refreshGrid');
      component.refreshGrid();

      fixture.detectChanges();
      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });

    it('should call refreshGrid when isAuditTrailLoaded$ is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isAuditTrailLoaded$ = of(false);

      const component = fixture.componentInstance;
      component.refreshGrid = jasmine.createSpy('refreshGrid');

      fixture.detectChanges();

      expect(component.refreshGrid).toHaveBeenCalledTimes(1);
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
      expect(mepGrid.gridOptions.onToolbarPreparing).toBeDefined();
      expect(mepGrid.gridOptions.onRowRemoved).toBeDefined();
      expect(mepGrid.gridOptions.onSelectionChanged).toBeDefined();
      expect(mepGrid.gridOptions.onEditorPreparing).toBeDefined();
      expect(mepGrid.gridOptions.filterRow).toBeDefined();
      expect(mepGrid.gridOptions.filterRow.visible).toBeTruthy();
      expect(mepGrid.gridOptions.filterRow.showOperationChooser).toEqual(true);
      expect(mepGrid.gridOptions.allowColumnReordering).toBeTruthy();
      expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(true);
      expect(mepGrid.gridOptions.toolbarOptions.showColumnPicker).toEqual(true);
      expect(mepGrid.gridOptions.stateStoring.type).toEqual('localStorage');
    });
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const translocoService = TestBed.inject<TranslocoService>(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('estimateTakeoff.grid.noDataText').and.returnValue('noDataText');
      translateSpy.and.callThrough();

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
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

      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText');
    }));

    it('should not show the no data text when grid have items', () => {
      const grid = document.createElement('div');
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

      expect(grid.innerHTML).toEqual('');
    });
  });

  describe('onToolbarPreparing', () => {
    it('should add id for grid toolbar', () => {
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

      const args = <any>{ toolbarOptions: {}, filterRow: {} };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();

      expect(args.toolbarOptions.elementAttr.id).toEqual('auditTrailGridToolbar');
    });
  });

  describe('onRowRemoved()', () => {
    it('should create the success toast and hide the delete button if hasGraphicalTakeoff is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);

      const e = <any>{
        data: <any>{
          itemDescription: 'Item Description',
        },
      };
      const toastServiceStub = TestBed.inject<ToastService>(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'createToast');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onRowRemoved(e);

      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteSelectedRow()', () => {
    it('should get selected Rows Data and emit a removeRow event if hasGraphicalTakeoff is true', () => {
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
          getRowIndexByKey: () => 1,
          deleteRow: jasmine.createSpy('deleteRow'),
          deselectAll: jasmine.createSpy('deselectAll'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };

      component.hasGraphicalTakeoff = true;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      const removeRowSpy = spyOn(component.removeRow, 'emit');
      fixture.detectChanges();

      component.deleteSelectedRow();

      expect(component.mepGrid.dxGrid.instance.getSelectedRowsData).toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.deleteRow).not.toHaveBeenCalledWith(1);
      expect(removeRowSpy).toHaveBeenCalledWith({ id: '123456' });
    });

    it('should not get selected Rows Data and emit a removeRow event if hasGraphicalTakeoff is false', () => {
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
          getRowIndexByKey: () => 1,
          deleteRow: jasmine.createSpy('deleteRow'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      component.hasGraphicalTakeoff = false;
      const removeRowSpy = spyOn(component.removeRow, 'emit');
      fixture.detectChanges();

      component.deleteSelectedRow();

      expect(component.mepGrid.dxGrid.instance.getSelectedRowsData).not.toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
      expect(removeRowSpy).not.toHaveBeenCalled();
    });
  });

  describe('Window Resize', () => {
    it('should prepare no data text on window resize', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('estimateTakeoff.grid.noDataText').and.returnValue('noDataText');
      translateSpy.and.callThrough();

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);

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
      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText');
    }));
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
      spyOn(editingEvent.component, 'cancelEditData');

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
      spyOn(editingEvent.component, 'cancelEditData');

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
      spyOn(editingEvent.component, 'cancelEditData');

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
      it('should not allow quantity to be edited when isLengthCountAssemblies feature is enabled and there are no values', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isQuantityColumnEnabled$ = of(true);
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
        spyOn(editingEvent.component, 'cancelEditData');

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
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });
  });

  it('should hide `attachments` column when featureLineItemAttachments$ is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureLineItemAttachments$ = of(false);

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    const dataGridStub = { dxGrid: { instance: { columnOption: jasmine.createSpy('columnOption') } } };
    Object.defineProperty(component, 'mepGrid', { get: () => dataGridStub, set: () => {} });

    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('attachments', 'visible', false);
  });

  it('should provide a storage key for saving grid state that is unique for the user and the audit trail grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    stateservice.userId$ = of('user-id-1');

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

    fixture.detectChanges();

    const expectedStorageKey = 'audit-trail-grid-user-state-user-id-1';
    expect(component.gridOptions.stateStoring.storageKey).toEqual(expectedStorageKey);
  });

  it('should disable the delete button if row has NOT been selected', async () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    let disableDeleteButton = false;
    const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
    item.disableItem$.subscribe((disabled) => (disableDeleteButton = disabled));

    component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });

    expect(disableDeleteButton).toEqual(true);
  });

  describe('delete audit trail item button', () => {
    it('should be disabled if no rows are selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      let buttonIsDisabled = false;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeTruthy();
    });

    it('should enable if grid row selected', () => {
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

      let buttonIsDisabled = true;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeFalsy();
    });

    it('should provide a translated tooltip of delete button while list has more than one item and one is selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.deleteButtonTooltip');
    });

    it('should provide a translated tooltip of delete button while list has more than one item and one is selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.selectItemToDeleteAuditTrailButtonTooltip');
    });

    it('should call deleteRow() on the delete audit trail item button click if it is a non-graphical takeoff', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }],
        },
      });
      component.isAlive = false;
      component.hasGraphicalTakeoff = false;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getRowIndexByKey: () => 1,
          deleteRow: jasmine.createSpy('deleteRow'),
        },
      };
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
    });

    it('should call removeRow on the delete audit trail item button click if it is a non-graphical takeoff', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [<any>{ id: '1', quantity: 10 }, <any>{ id: '2', quantity: 10 }],
        },
      });
      component.isAlive = false;
      component.hasGraphicalTakeoff = true;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getRowIndexByKey: () => 1,
          deleteRow: jasmine.createSpy('deleteRow'),
          deselectAll: jasmine.createSpy('deselectAll'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };
      const removeRowSpy = spyOn(component.removeRow, 'emit');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(removeRowSpy).toHaveBeenCalledWith({ id: '123456' });
    });
  });

  describe('duplicate audit trail item button', () => {
    it('should ONLY be enabled when a single rows is selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const disabledStates = [];
      const duplicateButton = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      duplicateButton.disableItem$.subscribe((disabled) => disabledStates.push(disabled));

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }, { id: '2' }] });
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(disabledStates).toEqual([
        true, // empty selection (default)
        true, // multiple rows
        false, // single row
      ]);
    });

    it('should provide a translated tooltip of duplicate button while items selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.duplicateButtonTooltip');
    });

    it('should provide a translated tooltip of delete button while no items selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.DisabledDuplicateButtonTooltip');
    });

    it('should be visible while isDuplicateRowAuditTrailEnabled is enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      const stateService = TestBed.inject(StateService);
      stateService.isDuplicateRowAuditTrailEnabled$ = of(true);
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      const isVisible = item.visible;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
      fixture.detectChanges();

      expect(isVisible).toBeTruthy();
    });

    it('should NOT be visible while isDuplicateRowAuditTrailEnabled is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      const stateService = TestBed.inject(StateService);
      stateService.isDuplicateRowAuditTrailEnabled$ = of(false);
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      const isVisible = item.visible;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
      fixture.detectChanges();

      expect(isVisible).toBeFalsy();
    });

    it('should emit the selected rows when clicked', () => {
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
      stateService.isDuplicateRowAuditTrailEnabled$ = of(true);
      fixture.detectChanges();

      component.duplicateSelectedRowClicked.emit = jasmine.createSpy('emit');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'duplicate');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(component.duplicateSelectedRowClicked.emit).toHaveBeenCalledWith({ id: '1', quantity: 10 });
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
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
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
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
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
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.attachmentsButtonTooltip');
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
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoff.disabledAttachmentsButtonTooltip');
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
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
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
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };
      const stateService = TestBed.inject(StateService);
      stateService.featureLineItemAttachments$ = of(false);
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      const isVisible = item.visible;
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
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
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };
      component.hasGraphicalTakeoff = false;
      const stateService = TestBed.inject(StateService);
      stateService.featureLineItemAttachments$ = of(true);
      fixture.detectChanges();

      const attachmentsSpy = spyOn(component, 'openAttachmentsPanel');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'attachments');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(attachmentsSpy).toHaveBeenCalled();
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
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ id: '123456' }]),
        },
      };

      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '123456' }] });
      const openAttachmentsSpy = spyOn(component.showAttachments, 'emit');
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
          deselectRows: () => {},
        },
      };
      spyOn(optionChangeArgs.component, 'deselectRows');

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

    stateService.customerWbsNodes$ = of(wbsNodes);

    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of(estimateReferenceTrees));

    fixture.detectChanges();

    expect(component.wbsTreeActiveNodesDictionary).toEqual(expectedResult);
  });

  describe('replace audit trail item button', () => {
    [
      {
        tooltip: 'estimateTakeoff.disabledReplaceAssemblyTooltip',
        state: 'disabled',
        selectedRowsData: [{ id: '1', isAssembly: true }],
      },
      {
        tooltip: 'estimateTakeoff.enabledReplaceButtonTooltip',
        state: 'enabled',
        selectedRowsData: [{ id: '1', isAssembly: false }],
      },
      { tooltip: 'estimateTakeoff.disabledReplaceButtonTooltip', state: 'disabled', selectedRowsData: [] },
    ].forEach((testcase) => {
      it(`should provide a translated tooltip of replace button if button is ${testcase.state} `, () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
        fixture.detectChanges();
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate').and.callThrough();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
          .componentInstance as MEPGridComponent;
        const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
        let buttonTooltipText = '';
        item.tooltipText$.subscribe((tooltipText) => (buttonTooltipText = tooltipText));
        mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: testcase.selectedRowsData });
        fixture.detectChanges();

        expect(translateSpy).toHaveBeenCalledWith(testcase.tooltip);
        expect(buttonTooltipText).toEqual('en.' + testcase.tooltip);
      });
    });

    it('should be disabled if row has NOT been selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      let buttonIsDisabled = false;
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toEqual(true);
    });

    it('should be enabled if row has been selected', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      let buttonIsDisabled = false;
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', isAssembly: false }] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toEqual(false);
    });

    it('should not be enabled if selected row has been assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      let buttonIsDisabled = false;
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));

      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', isAssembly: true }] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toEqual(true);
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

      component.replaceSelectedRowClicked.emit = jasmine.createSpy('emit');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1', quantity: 10 }] });
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'replace');
      item.itemClicked('test');
      fixture.detectChanges();

      expect(component.replaceSelectedRowClicked.emit).toHaveBeenCalledWith({ id: '1', quantity: 10 });
    });
  });

  describe('isQuantityColumnEnabled$', () => {
    it('should set isQuantityColumnEnabled to true when isLengthCountAssemblies feature enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      stateService.isQuantityColumnEnabled$ = of(true);

      fixture.detectChanges();

      expect(component.isQuantityColumnEnabled).toBeTruthy();
    });

    it('should set isQuantityColumnEnabled to false when isLengthCountAssemblies feature is not enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      stateService.isQuantityColumnEnabled$ = of(false);

      fixture.detectChanges();

      expect(component.isQuantityColumnEnabled).toBeFalsy();
    });

    it('should hide `countlength` and display `quantity` column when isQuantityColumnEnabled$ is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isQuantityColumnEnabled$ = of(false);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      const dataGridStub = { dxGrid: { instance: { columnOption: jasmine.createSpy('columnOption') } } };
      Object.defineProperty(component, 'mepGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith(
        'countlength',
        'showInColumnChooser',
        false
      );
      expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith(
        'quantity',
        'showInColumnChooser',
        true
      );
    });

    it('should display the `count` and `length` and hide `quantity` column when isQuantityColumnEnabled$ is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isQuantityColumnEnabled$ = of(true);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      const dataGridStub = { dxGrid: { instance: { columnOption: jasmine.createSpy('columnOption') } } };
      Object.defineProperty(component, 'mepGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith(
        'quantity',
        'showInColumnChooser',
        false
      );
    });

    it('should hide `quantity` field in column chooser when isQuantityColumnEnabled$ is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isQuantityColumnEnabled$ = of(true);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;

      const dataGridStub = { dxGrid: { instance: { columnOption: jasmine.createSpy('columnOption') } } };
      Object.defineProperty(component, 'mepGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith(
        'quantity',
        'showInColumnChooser',
        false
      );
    });
  });

  it('should set estimateWbsTrees when ngOnInit is called', () => {
    const estimateReferenceTrees: WorkBreakdownTree[] = <any>[
      {
        id: 'testTreeId',
        name: 'Work Breakdown',
      },
      {
        id: 'testTreeId2',
        name: 'Work Breakdown2',
      },
    ];

    const treeIdColors = [
      {
        treeId: 'testTreeId',
        color: 'blue',
      },
      {
        treeId: 'testTreeId2',
        color: 'red',
      },
    ];

    const expectedWbsTrees: WorkBreakdownTree[] = [
      {
        id: 'testTreeId',
        name: 'Work Breakdown',
        color: 'blue',
      },
      {
        id: 'testTreeId2',
        name: 'Work Breakdown2',
        color: 'red',
      },
    ];

    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'getWorkBreakdownTreeIdColors').and.returnValue(of(treeIdColors));
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of(estimateReferenceTrees));

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.estimateWbsTrees).toEqual(expectedWbsTrees);
  });

  it('loadCellLookupData() should set showAnnotation on true if there is annotationGroupId for count column', () => {
    const cellData = {
      column: {
        dataField: 'count',
        name: 'count',
      },
      data: { assemblyType: AssemblyType.Count, assemblyLength: 3, assemblyCount: 2, annotationGroupId: 2 },
    };

    const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    columnDefinitions.length = { dataField: 'length' };
    columnDefinitions.count = { dataField: 'count' };

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.loadCellLookupData(cellData);

    expect(result).toEqual({ cellText: cellData.data.assemblyCount, isReadOnly: true, showAnnotationIcon: true });
  });

  it('loadCellLookupData() should set showAnnotation on true if there is annotationGroupId for length column', () => {
    const cellData = {
      column: {
        dataField: 'length',
        name: 'length',
      },
      data: { assemblyType: AssemblyType.Count, assemblyLength: 3, assemblyCount: 2, annotationGroupId: 2 },
    };

    const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    columnDefinitions.length = { dataField: 'length' };
    columnDefinitions.count = { dataField: 'count' };

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.loadCellLookupData(cellData);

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
    it('loadCellLookupData() should set cellText with quantity for non assembly items', () => {
      const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.loadCellLookupData(testcase);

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
    it('loadCellLookupData() should set cellText with null when ItemMeasureType is different from column name', () => {
      const columnDefinitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.loadCellLookupData(testcase);

      expect(result).toEqual({ cellText: null, isReadOnly: true, showAnnotationIcon: false });
    });
  });

  describe('onSelectionChanged', () => {
    it('should emit selected line item id when isDevAutomaticFittings enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [{ annotationGroupId: '1234', id: '1', quantity: 10 }, <any>{ annotationGroupId: '1234', id: '2', quantity: 10 }];
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });
      const stateService = TestBed.inject(StateService);
      stateService.isDevAutomaticFittings$ = of(true);
      fixture.detectChanges();

      const selectedItemIdSpy = spyOn(component.selectedItemId, 'emit');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ annotationGroupId: '1235', id: '3', quantity: 10 }] });
      fixture.detectChanges();

      expect(selectedItemIdSpy).toHaveBeenCalledWith('3');
    });

    it('should not emit selected line item id when isDevAutomaticFittings is not enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      const mockData = [{ annotationGroupId: '1234', id: '1', quantity: 10 }, <any>{ annotationGroupId: '1234', id: '2', quantity: 10 }];
      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: mockData,
        },
      });
      const stateService = TestBed.inject(StateService);
      stateService.isDevAutomaticFittings$ = of(false);
      fixture.detectChanges();

      const selectedItemIdSpy = spyOn(component.selectedItemId, 'emit');
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ annotationGroupId: '1235', id: '3', quantity: 10 }] });
      fixture.detectChanges();

      expect(selectedItemIdSpy).not.toHaveBeenCalled();
    });
  });
});
