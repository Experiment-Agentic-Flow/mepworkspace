import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailTypicalDetailGridComponent } from './takeoff-audit-trail-typical-detail-grid.component';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MEPGridComponent, MEPGridHelperService } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './configuration/takeoff-audit-trail-typical-detail-grid.config';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-typical-detail-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { signal, ViewContainerRef } from '@angular/core';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('TakeoffAuditTrailTypicalDetailGridComponent ', () => {
  let component: TakeoffAuditTrailTypicalDetailGridComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailTypicalDetailGridComponent>;
  const estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
    auditTrailExpandedRowDetails$: of([]),
  });

  const takeoffAuditTrailTypicalDetailGridConfig = {
    options: {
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
      onOptionChanged: undefined,
      onSelectionChanged: undefined,
      columns: [
        {
          dataField: 'catalogNumber',
        },
        {
          dataField: 'itemDescription',
        },
        {
          dataField: 'catalog',
        },
      ],
      stateStoring: { storageKey: '' },
      toolbarOptions: { reorderItems: { isVisible: signal(true), isDisabled: signal(false) } },
      dataSource: [],
      width: 10,
      height: 10,
    },
  };

  const columnDefinitionsStub = {
    wbsColumns: [
      { dataField: 'wbs1', name: 'wbs1' },
      { dataField: 'wbs2', name: 'wbs2' },
    ],
  };

  const hcuiEstimateApiStub = {
    estimateWbsTreeList$: EMPTY,
  };

  const mepGridHelperServiceStub = MockService(MEPGridHelperService, {
    replaceNoDataElement: jest.fn(),
  });

  const estimateItemUpdateNotificationsServiceStub = MockService(EstimateItemUpdateNotificationsService);

  beforeEach(async () => {
    Object.defineProperty(window, 'structuredClone', {
      writable: true,
      configurable: true,
      value: jest.fn((val) => JSON.parse(JSON.stringify(val))),
    });

    await TestBed.configureTestingModule({
      imports: [
        TakeoffAuditTrailTypicalDetailGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [MockComponent(MEPGridComponent)],
      providers: [
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: TakeoffAuditTrailTypicalDetailGridConfig, useValue: takeoffAuditTrailTypicalDetailGridConfig },
        { provide: TakeoffAuditTrailTypicalDetailGridColumnDefinition, useValue: columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimateApiStub },
        { provide: MEPGridHelperService, useValue: mepGridHelperServiceStub },
        { provide: EstimateItemUpdateNotificationsService, useValue: estimateItemUpdateNotificationsServiceStub },
      ],
    })
      .overrideComponent(TakeoffAuditTrailTypicalDetailGridComponent, {
        set: {
          providers: [
            { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
            { provide: TakeoffAuditTrailTypicalDetailGridConfig, useValue: takeoffAuditTrailTypicalDetailGridConfig },
            { provide: TakeoffAuditTrailTypicalDetailGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: MEPGridHelperService, useValue: mepGridHelperServiceStub },
            { provide: EstimateItemUpdateNotificationsService, useValue: estimateItemUpdateNotificationsServiceStub },
          ],
        },
      })

      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TakeoffAuditTrailTypicalDetailGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('auditTrailExpandedRowDetails$', () => {
      it(`should set the datasource to the value emited from auditTrailExpandedRowDetails$ and call refreshGrid,
        if the rowUpdated flag is set to false and the assembly line item is in the list,
        and the dataLoaded flag is false and gridoptions is not null`, () => {
        const auditTrailExpandedRowDetails = <any>[
          {
            lineItemId: '123456',
            lineItems: [{ id: '2' }],
            rowUpdated: false,
          },
        ];

        initComponent();
        component.refreshGrid = jest.fn();
        component.dataLoaded = false;
        component.hasItems = false;
        component.typicalLineItemId = '123456';
        jest.spyOn(component, 'refreshGrid');
        jest.spyOn(estimateTakeoffFacade, 'getTypicalLineItemsDetails');
        estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(auditTrailExpandedRowDetails);
        fixture.detectChanges();

        component.ngOnInit();

        expect(component.gridOptions.dataSource).toEqual([{ id: '2' }]);
        expect(component.refreshGrid).toHaveBeenCalled();
        expect(estimateTakeoffFacade.getTypicalLineItemsDetails).not.toHaveBeenCalled();
        expect(component.dataLoaded).toEqual(true);
        expect(component.hasItems).toEqual(true);
      });

      it(`should not set the datasource to the value emited from auditTrailExpandedRowDetails$
        observable and reload the data if from the service if the rowUpdated flag is true `, () => {
        const auditTrailExpandedRowDetails = <any>[
          {
            lineItemId: '123456',
            lineItems: [{ id: '2' }],
            rowUpdated: true,
          },
        ];

        initComponent();
        component.refreshGrid = jest.fn();
        component.dataLoaded = false;
        component.typicalLineItemId = '123456';
        jest.spyOn(component, 'refreshGrid');
        jest.spyOn(estimateTakeoffFacade, 'getTypicalLineItemsDetails');
        estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(auditTrailExpandedRowDetails);
        fixture.detectChanges();

        component.ngOnInit();

        expect(component.gridOptions.dataSource).toEqual([]);
        expect(component.refreshGrid).not.toHaveBeenCalled();
        expect(estimateTakeoffFacade.getTypicalLineItemsDetails).toHaveBeenCalled();
      });

      it(`should not set the datasource to the value emited from auditTrailExpandedRowDetails$
        observable but instead load the data from the service if the data is not already loaded but the auditTrailExpandedRowDetails is null `, () => {
        const auditTrailExpandedRowDetails = null;

        initComponent();
        component.refreshGrid = jest.fn();
        component.dataLoaded = false;
        component.typicalLineItemId = '123456';
        jest.spyOn(component, 'refreshGrid');
        jest.spyOn(estimateTakeoffFacade, 'getTypicalLineItemsDetails');
        estimateTakeoffFacade.auditTrailExpandedRowDetails$ = of(auditTrailExpandedRowDetails);
        fixture.detectChanges();

        component.ngOnInit();

        expect(component.dataLoaded).toEqual(false);
        expect(component.gridOptions.dataSource).toEqual([]);
        expect(component.refreshGrid).not.toHaveBeenCalled();
        expect(estimateTakeoffFacade.getTypicalLineItemsDetails).toHaveBeenCalled();
      });
    });

    describe('grid options', () => {
      it(`should set the gridoptions and call createGridOptions `, () => {
        initComponent();
        component.gridOptions = null;
        component.ngOnInit();

        expect(component.gridOptions.editing.mode).toEqual('cell');
        expect(component.gridOptions.selection.showRowSelector).toEqual(false);
      });
    });
  });

  describe('refresh grid', () => {
    it('should refresh the grid when refreshGrid is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailTypicalDetailGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.typicalDetailGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component, 'refreshGrid');
      component.refreshGrid();

      fixture.detectChanges();
      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      initComponent();
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('loadWbsLookUpData ()', () => {
    [
      { dataField: 'workBreakdown1', treeId: 'id1', name: 'Work Breakdown', color: 'red' },
      { dataField: 'workBreakdown2', treeId: 'id2', name: 'WorkBreakdown2', color: 'yellow' },
      { dataField: 'workBreakdown3', treeId: 'id3', name: 'WorkBreakdown3', color: 'blue' },
      { dataField: 'workBreakdown4', treeId: 'id4', name: 'WorkBreakdown4', color: 'green' },
    ].forEach((testCase) =>
      it('should return category nodes and color for any wbs datafield', () => {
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

        const columnDefinitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
        columnDefinitions.wbsColumns = [{ dataField: testCase.dataField }];
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        const hcuiEstimateApi = TestBed.inject(HcuiEstimatesApi);
        hcuiEstimateApi.estimateWbsTreeList$ = of(estimateWbsTrees);

        initComponent();
        component.selectedWbsCategoryName = '';
        component.wbsTreeActiveNodesDictionary[testCase.name] = wbsNodes;

        fixture.detectChanges();

        const result = component.loadWbsLookUpData({ column: { dataField: testCase.dataField } });

        expect(result).toEqual({ wbsNodes: wbsNodes, color: testCase.color });
      })
    );

    it('should return an empty list for wbsNodes if there are no active nodes for specified category', () => {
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

      const columnDefinitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      columnDefinitions.wbsColumns = [{ dataField: dataField }];
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const hcuiEstimateApi = TestBed.inject(HcuiEstimatesApi);
      hcuiEstimateApi.estimateWbsTreeList$ = of(estimateWbsTrees);

      initComponent();
      component.selectedWbsCategoryName = '';
      component.wbsTreeActiveNodesDictionary[treeName] = null;

      fixture.detectChanges();

      const result = component.loadWbsLookUpData({ column: { dataField: dataField } });

      expect(result).toEqual({ wbsNodes: [], color: color });
    });

    it('should set isHidden property to true and return it when a wbsCategory is selected', () => {
      const wbsNodes: WbsNode[] = [
        <WbsNode>{
          forestId: 'testForestId',
          treeId: 'id3',
          nodeName: 'Area 7',
        },
      ];

      const estimateWbsTrees: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: 'id3',
          name: 'WorkBreakdown3',
          color: 'blue',
        },
      ];

      const columnDefinitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      columnDefinitions.wbsColumns = [{ dataField: 'workBreakdown3' }];
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const hcuiEstimateApi = TestBed.inject(HcuiEstimatesApi);
      hcuiEstimateApi.estimateWbsTreeList$ = of(estimateWbsTrees);

      initComponent();

      component.wbsTreeActiveNodesDictionary['WorkBreakdown3'] = wbsNodes;
      component.selectedWbsCategoryName = 'WorkBreakdown3';

      fixture.detectChanges();

      const result = component.loadWbsLookUpData({ column: { name: 'workBreakdown3', dataField: 'WorkBreakdown3' } });

      expect(result).toEqual({ isHidden: true });
    });
  });

  describe('onContentReady', () => {
    it('should set grid height and call replaceNoDataElement when there are no items', () => {
      initComponent();
      component.hasItems = false;
      component.typicalDetailGrid = { dxGrid: { instance: {} } } as any;

      component.onContentReady({});

      expect(component.gridOptions.height).toBe(300);
      expect(mepGridHelperServiceStub.replaceNoDataElement).toHaveBeenCalledWith(
        component.typicalDetailGrid.dxGrid.instance,
        expect.any(ViewContainerRef),
        component.noItemsTemplate
      );
    });
  });

  describe('onRowUpdating', () => {
    it('should NOT call updateLineItemsQuantities when neither count nor length are updating', () => {
      initComponent();

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest.spyOn(estimateTakeoffFacade, 'updateLineItemsQuantities');
      const event = {
        newData: { catalogNumber: 'ABC123' },
        key: { id: '1' },
      };
      component.onRowUpdating(event);

      expect(estimateTakeoffFacade.updateLineItemsQuantities).not.toHaveBeenCalled();
    });

    it('should call updateLineItemsQuantities when a new count is set', () => {
      initComponent();

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest.spyOn(estimateTakeoffFacade, 'updateLineItemsQuantities');
      const event = {
        newData: { count: 20 },
        key: { id: '1' },
      };

      component.onRowUpdating(event);

      expect(estimateTakeoffFacade.updateLineItemsQuantities).toHaveBeenCalledWith([{ itemId: '1', count: 20 }]);
    });

    it('should call updateLineItemsQuantities when a new length is set', () => {
      initComponent();

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      jest.spyOn(estimateTakeoffFacade, 'updateLineItemsQuantities');
      const event = {
        newData: { length: 30 },
        key: { id: '1' },
      };

      component.onRowUpdating(event);

      expect(estimateTakeoffFacade.updateLineItemsQuantities).toHaveBeenCalledWith([{ itemId: '1', length: 30 }]);
    });
  });

  describe('onRowUpdated', () => {
    it('should call notifyEstimateItemUpdate when a row is updated', () => {
      initComponent();

      const estimateItemUpdateNotificationsService = TestBed.inject(EstimateItemUpdateNotificationsService);
      jest.spyOn(estimateItemUpdateNotificationsService, 'notifyEstimateItemUpdate');

      component.onRowUpdated({});

      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).toHaveBeenCalled();
    });
  });
});
