import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TypicalItemsGridComponent } from './typical-items-grid.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TypicalItemsGridColumnDefinition } from './configuration/typical-items-grid-column-definition';
import { TypicalItemsGridConfig } from './configuration/typical-items-grid-config';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EMPTY, of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';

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
      toolbarOptions: {},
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
      estimateWbsTreeList$: EMPTY
    };

    const estimateTakeoffApiStub = {
      selectedItems$: of([])
    };

    TestBed.configureTestingModule({
      imports: [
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
        { provide: TypicalItemsGridConfig, useFactory: () => gridConfigStub },
        { provide: TypicalItemsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimateApiStub },
        { provide: EstimateTakeoffApi, useValue: estimateTakeoffApiStub },
      ],
    })
      .overrideComponent(TypicalItemsGridComponent, {
        set: {
          providers: [
            { provide: TypicalItemsGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: TypicalItemsGridConfig, useValue: gridConfigStub },
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TypicalItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('lengthAndCountCellLookupData() ', () => {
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

      const fixture = TestBed.createComponent(TypicalItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyCount });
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

      const fixture = TestBed.createComponent(TypicalItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyLength });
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

        const fixture = TestBed.createComponent(TypicalItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: testcase.data.quantity });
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

        const fixture = TestBed.createComponent(TypicalItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: null });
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
  
        const fixture = TestBed.createComponent(TypicalItemsGridComponent);
        const component = fixture.componentInstance;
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
  
      const fixture = TestBed.createComponent(TypicalItemsGridComponent);
      const component = fixture.componentInstance;
      component.wbsTreeActiveNodesDictionary[treeName] = null;
      fixture.detectChanges();
  
      const result = component.loadWbsLookUpData({ column: { dataField: dataField } });
  
      expect(result).toEqual({ wbsNodes: [], color: color });
    });
  });
});
