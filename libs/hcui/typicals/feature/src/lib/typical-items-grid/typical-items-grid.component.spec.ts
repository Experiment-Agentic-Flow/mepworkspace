import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TypicalItemsGridComponent } from './typical-items-grid.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TypicalItemsGridColumnDefinition } from './configuration/typical-items-grid-column-definition';
import { TypicalItemsGridConfig } from './configuration/typical-items-grid-config';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EMPTY, of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import DataSource from 'devextreme/data/data_source';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
validateDevExtremeLicense();

describe('TypicalItemsGridComponent', () => {
  let component: TypicalItemsGridComponent;
  let fixture: ComponentFixture<TypicalItemsGridComponent>;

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
    };
  };

  beforeEach(() => {
    const columnDefinitionsStub = {
      laborUnit: {},
      pricePerUnit: {},
      priceUnit: {},
      workBreakdownExtendedColumns: [],
    };

    const gridConfigStub = {
      getGridOptions() {
        return getMockGridOptions();
      },
      getSourceFilterValues() {},
    };

    const hcuiEstimateApiStub = {
      estimateWbsTreeList$: EMPTY,
    };

    const estimateTakeoffApiStub = {
      getSelectedItems: jest.fn().mockReturnValue([]),
    };

    const activatedRouteStub = {
      snapshot: {
        queryParamMap: {
          get: (param: string) => (param === 'isEditTypicals' ? true : false),
        },
      },
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TypicalItemsGridComponent,
      ],
      providers: [
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        { provide: TypicalItemsGridConfig, useFactory: () => gridConfigStub },
        { provide: TypicalItemsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimateApiStub },
      ],
    })
      .overrideComponent(TypicalItemsGridComponent, {
        set: {
          providers: [
            { provide: TypicalItemsGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: TypicalItemsGridConfig, useValue: gridConfigStub },
            { provide: EstimateTakeoffApi, useFactory: () => estimateTakeoffApiStub },
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TypicalItemsGridComponent);
    component = fixture.componentInstance;
    component.items = [];
    component.configureGrid();
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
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

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      initComponent();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyCount, showAnnotationIcon: true });
    });

    it('should set showAnnotation on true if there is annotationGroupId for length column', () => {
      const cellData = {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { assemblyType: AssemblyType.Length, assemblyLength: 3, annotationGroupId: 2 },
      };

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      initComponent();
      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyLength, showAnnotationIcon: true });
    });

    [
      {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { measureType: ItemMeasureType.Length, quantity: 5, annotationGroupId: null },
      },
      {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { measureType: ItemMeasureType.Count, quantity: 5, annotationGroupId: null },
      },
    ].forEach((testcase) => {
      it('should set showAnnotation on false if annotationGroupId is null', () => {
        const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        initComponent();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: testcase.data.quantity, showAnnotationIcon: false });
      });
    });

    it('should set cellText with value from assemblyCount for count column', () => {
      const cellData = {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { assemblyType: AssemblyType.Count, assemblyCount: 2, annotationGroupId: 2 },
      };

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      initComponent();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyCount, showAnnotationIcon: true });
    });

    it('should set cellText with value from assemblyLength for length column', () => {
      const cellData = {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { assemblyType: AssemblyType.Length, assemblyLength: 3, annotationGroupId: 2 },
      };

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      initComponent();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyLength, showAnnotationIcon: true });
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
        const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        initComponent();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: testcase.data.quantity, showAnnotationIcon: false });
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
        const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        initComponent();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: null, showAnnotationIcon: false });
      });
    });
  });

  describe('loadWbsLookUpData ()', () => {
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

        const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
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

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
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

    it('loadWbsLookUpData() should set isHidden property to true and return it when a wbsCategory is selected', () => {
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

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      columnDefinitions.wbsColumns = [{ dataField: 'workBreakdown3' }];
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const hcuiEstimateApi = TestBed.inject(HcuiEstimatesApi);
      hcuiEstimateApi.estimateWbsTreeList$ = of(estimateWbsTrees);

      initComponent();

      component.ngOnChanges({
        selectedWbsCategory: {
          currentValue: {
            id: '1',
            name: 'WorkBreakdown3',
          },
          isFirstChange: () => true,
          firstChange: true,
          previousValue: null,
        },
      });
      component.wbsTreeActiveNodesDictionary['WorkBreakdown3'] = wbsNodes;

      fixture.detectChanges();

      const result = component.loadWbsLookUpData({ column: { name: 'workBreakdown3', dataField: 'WorkBreakdown3' } });

      expect(result).toEqual({ isHidden: true });
    });
  });

  it('should set specific configuration to the grid', () => {
    initComponent();

    component.items = [
      <any>{ id: '1', catalogNumber: 'test1' },
      <any>{ id: '2', catalogNumber: 'test2' },
      <any>{ id: '3', catalogNumber: 'test3' },
    ];

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid).toBeTruthy();
    expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
    expect(mepGrid.gridOptions.onSelectionChanged).toBeDefined();
    expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(true);
    expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
    expect(mepGrid.gridOptions.selection.selectAllMode).toEqual('page');
    expect(mepGrid.gridOptions.selection.allowSelectAll).toBeTruthy();
    expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('none');
  });

  it('should order the items from datasource descending by createdDate', () => {
    initComponent();
    component.items = [
      <any>{ id: '1', catalogNumber: 'test1', metadata: { createdDate: '2024-01-01T00:00:00Z' } },
      <any>{ id: '2', catalogNumber: 'test2', metadata: { createdDate: '2024-01-03T00:00:00Z' } },
      <any>{ id: '3', catalogNumber: 'test3', metadata: { createdDate: '2024-01-02T00:00:00Z' } },
    ];

    component.configureGrid();

    expect(component.items[0].id).toBe('2');
    expect(component.items[1].id).toBe('3');
    expect(component.items[2].id).toBe('1');
  });

  describe('delete typical items button', () => {
    it('should be disabled if no rows are selected', () => {
      initComponent();

      let buttonIsDisabled = false;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{});
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeTruthy();
    });

    it('should enable if a row is selected', () => {
      initComponent();

      component.items = [<any>{ id: '1', catalogNumber: 'test1' }, <any>{ id: '2', catalogNumber: 'test2' }];

      fixture.detectChanges();

      let buttonIsDisabled = true;
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.disableItem$.subscribe((disabled) => (buttonIsDisabled = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(buttonIsDisabled).toBeFalsy();
    });

    it('should remove the row when delete icon is clicked when in create mode', async () => {
      initComponent();

      component.items = [
        { id: '0', annotationGroupId: 'group1', isAutomaticFitting: true } as EstimateLineItem,
        { id: '1', annotationGroupId: 'group1', isAutomaticFitting: null } as EstimateLineItem,
        { id: '2', annotationGroupId: 'group2', isAutomaticFitting: true } as EstimateLineItem,
      ];

      component.isEditTypical = false;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([component.items[2]]),
          getDataSource: jest.fn().mockImplementation(() => ({
            store: jest.fn().mockReturnValue({
              remove: jest.fn(),
            }),
            reload: jest.fn(),
          })),
        },
      };

      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [component.items[2]],
      });
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.getSelectedRowsData).toHaveBeenCalled();
    });

    it('should remove the row when delete icon is clicked when in edit mode', async () => {
      initComponent();

      component.items = [
        { id: '0', annotationGroupId: 'group1', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: '1', annotationGroupId: 'group1', measureType: ItemMeasureType.Length } as EstimateLineItem,
        { id: '2', annotationGroupId: 'group2', measureType: ItemMeasureType.Count } as EstimateLineItem,
      ];

      component.isEditTypical = true;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getSelectedRowsData: jest.fn().mockReturnValue([component.items[2]]),
          getDataSource: jest.fn().mockImplementation(() => ({
            store: jest.fn().mockReturnValue({
              remove: jest.fn(),
            }),
            reload: jest.fn(),
          })),
        },
      };

      component.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [component.items[2]],
      });
      fixture.detectChanges();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.getSelectedRowsData).toHaveBeenCalled();
    });
  });

  describe('delete items from the grid', () => {
    const mockItems = [
      { id: '0', annotationGroupId: 'group1', measureType: ItemMeasureType.Count } as EstimateLineItem,
      { id: '1', annotationGroupId: 'group1', measureType: ItemMeasureType.Length } as EstimateLineItem,
      { id: '2', annotationGroupId: 'group2', measureType: ItemMeasureType.Count } as EstimateLineItem,
      { id: '3', annotationGroupId: 'group2', measureType: ItemMeasureType.Length } as EstimateLineItem,
      { id: '4', annotationGroupId: null, measureType: ItemMeasureType.Count } as EstimateLineItem,
      { id: '5', annotationGroupId: null, measureType: ItemMeasureType.Length } as EstimateLineItem,
    ];

    const createGridMock = (selectedItems: EstimateLineItem[]) => ({
      getSelectedRowsData: jest.fn().mockReturnValue(selectedItems),
      getDataSource: jest.fn().mockReturnValue({
        store: jest.fn().mockReturnValue({
          remove: jest.fn().mockImplementation(),
        }),
        reload: jest.fn(),
      }),
    });

    const setupTest = (selectedItems: EstimateLineItem[], isEditMode: boolean) => {
      component.items = [...mockItems];
      component.isEditTypical = isEditMode;

      const gridInstanceMock = createGridMock(selectedItems);
      component.mepGrid = { dxGrid: { instance: gridInstanceMock } } as any;

      const emitSpy = jest.spyOn(component.onItemRemoved, 'emit');

      return { gridInstanceMock, emitSpy };
    };

    const verifyDeletion = (
      gridInstanceMock: any,
      expectedRemovedIds: string[],
      emitSpy: jest.SpyInstance,
      selectedItems: EstimateLineItem[]
    ) => {
      expect(gridInstanceMock.getSelectedRowsData).toHaveBeenCalled();
      expect(gridInstanceMock.getDataSource).toHaveBeenCalled();
      expect(gridInstanceMock.getDataSource().store().remove).toHaveBeenCalledTimes(expectedRemovedIds.length);
      expect(gridInstanceMock.getDataSource().store().remove.mock.calls.flat()).toEqual(expectedRemovedIds);
      expect(gridInstanceMock.getDataSource().reload).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(expectedRemovedIds);

      const remainedItemsInDataSource = component.items.filter((item) => !selectedItems.includes(item));
      expect(component.items).toMatchObject(remainedItemsInDataSource);
    };

    it('should, when in create mode, delete selected Automatic Fittings/Non-Automatic Fittings item and all items sharing its annotationGroupId, or just the selected item if no valid annotationGroupId exists', fakeAsync(() => {
      const selectedItems = [mockItems[0], mockItems[3], mockItems[5]];
      const { gridInstanceMock, emitSpy } = setupTest(selectedItems, false);

      component.deleteSelectedRows();
      tick();

      verifyDeletion(gridInstanceMock, ['0', '1', '2', '3', '5'], emitSpy, selectedItems);
    }));

    it('should, when in edit mode, delete selected only Automatic Fittings items and selected items if no valid annotationGroupId exists', fakeAsync(() => {
      const selectedItems = [mockItems[0], mockItems[2], mockItems[4], mockItems[5]];
      const { gridInstanceMock, emitSpy } = setupTest(selectedItems, true);

      component.deleteSelectedRows();
      tick();

      verifyDeletion(gridInstanceMock, ['0', '2', '4', '5'], emitSpy, selectedItems);
    }));

    it('should, when in edit mode, delete selected Non-Automatic Fittings item and all items sharing its annotationGroupId and selected items if no valid annotationGroupId exists', fakeAsync(() => {
      const selectedItems = [mockItems[1], mockItems[4], mockItems[5]];
      const { gridInstanceMock, emitSpy } = setupTest(selectedItems, true);

      component.deleteSelectedRows();
      tick();

      verifyDeletion(gridInstanceMock, ['0', '1', '4', '5'], emitSpy, selectedItems);
    }));
  });

  it('should set hasItems true if there is minimum one item when onContentReady is called', () => {
    initComponent();

    component.dataSource = new DataSource({
      store: {
        type: 'array',
        key: 'id',
        data: [
          <any>{ id: '1', catalogNumber: 'test1' },
          <any>{ id: '2', catalogNumber: 'test2' },
          <any>{ id: '3', catalogNumber: 'test3' },
        ],
      },
    });

    fixture.detectChanges();

    component.gridOptions.onContentReady({} as any);

    expect(component.hasItems).toBeTruthy();
  });

  it('should set hasItems false if there is no items when onContentReady is called', () => {
    initComponent();

    component.dataSource = new DataSource({
      store: {
        type: 'array',
        key: 'id',
        data: [],
      },
    });

    fixture.detectChanges();

    component.gridOptions.onContentReady({} as any);

    expect(component.hasItems).toBeFalsy();
  });

  it('should set isEditTypical to true when route param is true', () => {
    initComponent();
    const activeRoute = TestBed.inject(ActivatedRoute);
    jest.spyOn(activeRoute.snapshot.queryParamMap, 'get').mockReturnValue('true');

    component.ngOnInit();

    expect(component.isEditTypical).toBeTruthy();
  });

  it('should set isEditTypical to false when route param is not true', () => {
    initComponent();
    const activeRoute = TestBed.inject(ActivatedRoute);
    jest.spyOn(activeRoute.snapshot.queryParamMap, 'get').mockReturnValue('false');

    component.ngOnInit();

    expect(component.isEditTypical).toBeFalsy();
  });
});
