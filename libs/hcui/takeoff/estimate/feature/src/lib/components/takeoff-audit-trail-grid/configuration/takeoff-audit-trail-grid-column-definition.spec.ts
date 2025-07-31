import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
  WbsTagSelectCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { DiscountMultiplierCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { FeatureFlags } from '../../../../../../takeoff-flags';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { SourceCellTemplateComponent } from '../../templates/source-cell-template/source-cell-template.component';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

describe('TakeoffAuditTrailGridColumnDefinition', () => {
  let translocoService: TranslocoService;
  let featureFlagsApi: FeatureFlagsApi;
  let hcuiWbsApi: HcuiWbsApi;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let drawingsApi: DrawingsApi;

  beforeEach(() => {
    translocoService = MockService(TranslocoService, {
      translate() {
        return <any>'caption';
      },
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    hcuiWbsApi = MockService(HcuiWbsApi, {
      wbsNodesList: signal([]),
    });

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      estimateWbsTreeList: signal([]),
      selectedEstimatePhysicalDrawings: signal([]),
    });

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
      providers: [
        TakeoffAuditTrailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: HcuiWbsApi, useFactory: () => hcuiWbsApi },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApi },
        { provide: DrawingsApi, useFactory: () => drawingsApi },
      ],
    });
  });

  describe('configure Takeoff Audit Trail columns', () => {
    const cases = [
      {
        propertyName: 'source',
        expected: {
          dataField: 'catalog',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          customCellTemplate: {
            templateName: 'sourceTemplate',
            component: SourceCellTemplateComponent,
          },
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
          width: 300,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizeString',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'installationType',
        expected: {
          dataField: 'componentProperties.installationType',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'componentProperties.material',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'color',
        expected: {
          dataField: 'componentProperties.color',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'finish',
        expected: {
          dataField: 'componentProperties.finish',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'count',
        expected: {
          dataField: 'count',
          alignment: 'right',
          width: 95,
          customCellTemplate: {
            templateName: 'countLengthTemplate',
            component: CountLengthCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: false },
          filterOperations: ['=', '<>', '<', '>', '<=', '>=', 'between'],
        },
      },
      {
        propertyName: 'length',
        expected: {
          dataField: 'length',
          alignment: 'right',
          width: 95,
          customCellTemplate: {
            templateName: 'countLengthTemplate',
            component: CountLengthCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: false },
          filterOperations: ['=', '<>', '<', '>', '<=', '>=', 'between'],
        },
      },
      {
        propertyName: 'price',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'discountMultiplier',
        expected: {
          dataField: 'discountMultiplier',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'discountMultiplierTemplate',
            component: DiscountMultiplierCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'netPrice',
        expected: {
          dataField: 'netPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'precisionThreeCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'totalPrice',
        expected: {
          dataField: 'priceTotal',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'totalLabor',
        expected: {
          dataField: 'laborTotal',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'priceQuantity',
        expected: {
          dataField: 'priceQuantity',
          alignment: 'right',
          allowEditing: false,
          allowSorting: false,
        }
      },
      {
        propertyName: 'laborQuantity',
        expected: {
          dataField: 'laborQuantity',
          alignment: 'right',
          allowEditing: false,
          allowSorting: false,
        }
      },
      {
       propertyName: 'createdDate',
       expected: {
          dataField: 'metadata.createdDate', 
          allowSorting: true,
          visible: false,  
          sortOrder: 'desc',
          sortIndex: 0,
       }
      },
      {
        propertyName: 'origin',
        expected: {
          dataField: 'origin',
          allowSorting: false,
          allowFiltering: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });

    it('should create drawing column options with lookup', () => {
      const mockDrawings: Drawing[] = [
        { id: 'drawing1', name: 'Drawing 1' },
        { id: 'drawing2', name: 'Drawing 2' },
      ] as Drawing[];
      drawingsApi.allActiveDrawings = signal(mockDrawings);

      jest.spyOn(translocoService, 'translate').mockReturnValue('drawing');
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const columnOptions = definitions.drawing;

      expect(columnOptions.lookup.dataSource).toEqual(mockDrawings);
      expect(columnOptions.lookup.valueExpr).toEqual('id');
      expect(typeof columnOptions.lookup.displayExpr).toBe('function');

      const sampleItem = { id: 'test', name: 'Test Drawing' };
      expect(columnOptions.lookup.displayExpr(sampleItem)).toBe('Test Drawing');

      expect(columnOptions.caption).toBe('drawing');
      expect(columnOptions.allowFiltering).toBe(true);
      expect(columnOptions.allowSorting).toBe(false);
      expect(columnOptions.alignment).toBe('left');
      expect(columnOptions.cellTemplate).toBe('defaultCell');
      expect(columnOptions.dataField).toBe('drawingId');
    });
  });

  describe('custom validation', () => {
    it('should return false when lineitem is an assembly and quantity is zero', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: true },
        value: 0,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should return true when lineitem is an assembly and quantity is non-zero', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: true },
        value: 1,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeTruthy();
    });

    it('should return true when lineitem is not an assembly', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: false },
        value: 0,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeTruthy();
    });
  });

  describe('catalog filtering', () => {
    it('should apply with Catalog=Custom and IsAssembly=false on Custom Items filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.Custom);

      expect(result).toEqual([['Catalog', '=', 'Custom'], 'and', ['IsAssembly', '=', false]]);
    });

    it('should apply with Catalog=Custom and IsAssembly=false on Custom Assembly Items filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.CustomAssembly);

      expect(result).toEqual([['Catalog', '=', 'Custom'], 'and', ['IsAssembly', '=', true]]);
    });

    it('should apply with Catalog=Luckins or Catalog=TopazComponent on Luckins Items filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.Luckins);

      expect(result).toEqual([['Catalog', '=', 'Luckins'], 'or', ['Catalog', '=', 'TopazComponent']]);
    });

    it('should apply catalog with same as selected value when not equal to Custom Assembly, Custom Items or Luckins', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.Assemblies);

      expect(result).toEqual(['Catalog', '=', 'Assemblies']);
    });

    it('should apply with Catalog=AssemblyLibrary and AssemblyCategory=Designation on Designation filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(AssemblyCategory.Designation);

      expect(result).toEqual([
        ['Catalog', '=', Catalog.AssemblyLibrary],
        'and',
        ['AssemblyCategory', '=', AssemblyCategory.Designation],
      ]);
    });

     it('should apply with Catalog=AssemblyLibrary and AssemblyCategory<>Designation on AssemblyLibrary filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.AssemblyLibrary);

      expect(result).toEqual([
        ['Catalog', '=', Catalog.AssemblyLibrary],
        'and',
        ['AssemblyCategory', '<>', AssemblyCategory.Designation],
      ]);
    });

     it('should apply with Catalog=TopazNaElectrical or Catalog=TopazComponent on Trade Service filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.TopazNaElectrical);

      expect(result).toEqual([
        ['Catalog', '=', Catalog.TopazNaElectrical],
        'or',
        ['Catalog', '=', Catalog.TopazComponent],
      ]);
    });
  });

  describe('TruEst_DEV_ImproveWBS_TakeoffPanel', () => {
    it('workBreakdownExtendedColumns should contain workBreakdown columns based on estimateWbsTreeList and have correct filter', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel) {
          return signal(true);
        }
        return signal(false);
      });

      const wbsTreeList: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: '1232-1312-3123-4587',
          name: 'WorkBreakdown2',
        },
        <WorkBreakdownTree>{
          id: '4587-1312-3123-',
          name: 'WorkBreakdown3',
        },
      ];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      const tagsList = [
        { id: '1', nodeName: 'tag1', forestId: '485', treeId: '1232-1312-3123-4587', quantity: 0 },
        { id: '5', nodeName: 'tag5', forestId: '485', treeId: '4587-1312-3123-', quantity: 0 },
        { id: '2', nodeName: 'tag2', forestId: '485', treeId: '1232-1312-3123-4587', quantity: 0 },
        { id: '3', nodeName: 'tag3', forestId: '485', treeId: '4587-1312-3123-', quantity: 0 },
      ];
      const expectedWorkBreakdown2Tags = [
        { nodeKey: -1, nodeValue: 'caption' },
        { nodeKey: 'tag1', nodeValue: 'tag1' },
        { nodeKey: 'tag2', nodeValue: 'tag2' },
      ];
      const expectedWorkBreakdown3Tags = [
        { nodeKey: -1, nodeValue: 'caption' },
        { nodeKey: 'tag5', nodeValue: 'tag5' },
        { nodeKey: 'tag3', nodeValue: 'tag3' },
      ];
      hcuiWbsApi.wbsNodesList = signal(tagsList);

      const expectedColumns = [
        {
          dataField: 'workBreakdown2',
          customCellTemplate: {
            templateName: 'wbsAuditTrailExtendedCellTemplate',
            component: WbsAuditTrailExtendedCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'wbsTagSelectCellTemplate',
            component: WbsTagSelectCellTemplateComponent,
          },
          allowEditing: true,
          allowSorting:false,
          minWidth: 100,
          allowFiltering: true,
          lookup: {
            dataSource: expectedWorkBreakdown2Tags,
            valueExpr: 'nodeKey',
            displayExpr: 'nodeValue',
          },
        },
        {
          dataField: 'workBreakdown3',
          customCellTemplate: {
            templateName: 'wbsAuditTrailExtendedCellTemplate',
            component: WbsAuditTrailExtendedCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'wbsTagSelectCellTemplate',
            component: WbsTagSelectCellTemplateComponent,
          },
          allowEditing: true,
          minWidth: 100,
          allowFiltering: true,
          lookup: {
            dataSource: expectedWorkBreakdown3Tags,
            valueExpr: 'nodeKey',
            displayExpr: 'nodeValue',
          },
        },
      ];

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(wbsTreeList.length);

      expectedColumns.forEach((column, index) => {
        Object.keys(column).forEach((key) => {
          expect(definitions.workBreakdownExtendedColumns[index][key]).toEqual(expectedColumns[index][key]);
        });
      });
    });
    describe('WorkBreakdown calculateFilterExpression', () => {
      it('should return filter expression for null when filterValue is -1 (Blank)', () => {
        const wbsTreeList: WorkBreakdownTree[] = [
          <WorkBreakdownTree>{
            id: '1232-1312-3123-4587',
            name: 'WorkBreakdown2',
          },
          <WorkBreakdownTree>{
            id: '4587-1312-3123-',
            name: 'WorkBreakdown3',
          },
        ];
        hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);
        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

        const filterExpression = definitions.workBreakdownExtendedColumns[0].calculateFilterExpression(-1, "=", 'workBreakdown2');
        expect(filterExpression).toEqual(['workBreakdown2', '=', null]);
      });

      it('should return filter expression  with filterValue when filterValue is not -1 (Blank)', () => {
        const wbsTreeList: WorkBreakdownTree[] = [
          <WorkBreakdownTree>{
            id: '1232-1312-3123-4587',
            name: 'WorkBreakdown2',
          },
          <WorkBreakdownTree>{
            id: '4587-1312-3123-',
            name: 'WorkBreakdown3',
          },
        ];
        hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);
        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

        const filterExpression = definitions.workBreakdownExtendedColumns[0].calculateFilterExpression('Tag1', "=", 'workBreakdown2');

        expect(filterExpression).toEqual(['workBreakdown2', '=', 'Tag1']);
      });
    });
  });

  describe('workBreakdown columns', () => {
    it('workBreakdownExtendedColumns should contain workBreakdown columns based on estimateWbsTreeList', () => {
      const wbsTreeList: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: '1232-1312-3123-4587',
          name: 'WorkBreakdown2',
        },
        <WorkBreakdownTree>{
          id: '4587-1312-3123-',
          name: 'WorkBreakdown3',
        },
      ];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      const tagsList = [
        { id: '1', nodeName: 'tag1', forestId: '485', treeId: '1232-1312-3123-4587', quantity: 0 },
        { id: '5', nodeName: 'tag5', forestId: '485', treeId: '4587-1312-3123-', quantity: 0 },
        { id: '2', nodeName: 'tag2', forestId: '485', treeId: '1232-1312-3123-4587', quantity: 0 },
        { id: '3', nodeName: 'tag3', forestId: '485', treeId: '4587-1312-3123-', quantity: 0 },

      ];
      const expectedWorkBreakdown2Tags = [
        { nodeKey: -1, nodeValue: 'caption' },
        { nodeKey: 'tag1', nodeValue: 'tag1' },
        { nodeKey: 'tag2', nodeValue: 'tag2' },

      ];
      const expectedWorkBreakdown3Tags = [
        { nodeKey: -1, nodeValue: 'caption' },
        { nodeKey: 'tag5', nodeValue: 'tag5' },
        { nodeKey: 'tag3', nodeValue: 'tag3' },
      ];
      hcuiWbsApi.wbsNodesList = signal(tagsList);

      const expectedColumns = [
        {
          dataField: 'workBreakdown2',
          customCellTemplate: {
            templateName: 'wbsAuditTrailExtendedCellTemplate',
            component: WbsAuditTrailExtendedCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'wbsExtendedEditCellTemplate',
            component: WbsExtendedEditCellTemplateComponent,
          },
          allowEditing: true,
          minWidth: 100,
          allowFiltering: true,
          lookup: {
            dataSource: expectedWorkBreakdown2Tags,
            valueExpr: 'nodeKey',
            displayExpr: 'nodeValue',
          },
        },
        {
          dataField: 'workBreakdown3',
          customCellTemplate: {
            templateName: 'wbsAuditTrailExtendedCellTemplate',
            component: WbsAuditTrailExtendedCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'wbsExtendedEditCellTemplate',
            component: WbsExtendedEditCellTemplateComponent,
          },
          allowEditing: true,
          minWidth: 100,
          allowFiltering: true,
          lookup: {
            dataSource: expectedWorkBreakdown3Tags,
            valueExpr: 'nodeKey',
            displayExpr: 'nodeValue',
          },
        },
      ];

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(wbsTreeList.length);

      expectedColumns.forEach((column, index) => {
        Object.keys(column).forEach((key) => {
          expect(definitions.workBreakdownExtendedColumns[index][key]).toEqual(expectedColumns[index][key]);
        });
      });
    });

    it('workBreakdownExtendedColumns should be empty when estimateWbsTreeList is empty', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal([]);
      hcuiWbsApi.wbsNodesList = signal([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(0);
    });
  });

  it('formatWbsField should return workBreakdown1 if the default tree name is Work Breakdown', () => {
    const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    const result = definitions.formatWbsField('Work Breakdown');
    expect(result).toEqual('workBreakdown1');
  });

  it('formatWbsField should return workBreakdown[x] with lowercase first letter if the default tree name is not Work Breakdown', () => {
    const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    const result = definitions.formatWbsField('WorkBreakdown2');
    expect(result).toEqual('workBreakdown2');
  });

  describe('quantity', () => {
    it('should show the quantityCountLength columns ', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.quantityCountLength.visible).toBeTruthy();
    });
  });

  describe('origin filtering', () => {
    it('should apply with Origin=Manual on Manual filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.originFilterExpression(Origin.Manual);

      expect(result).toEqual([['Origin', '=', Origin.Manual], 'or', ['Origin', '=', null]]);
    });

    it('should apply origin with same as selected value when not equal to Manual', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.originFilterExpression(Origin.Model3D);

      expect(result).toEqual(['Origin', '=', '3D Model']);
    });
  });

  describe('drawingCalculateDisplayValue', () => {
    it('should display the drawingName from physicalDrawings for a line item with origin = Model3D', () => {
      const selectedEstimatePhysicalDrawings: PhysicalDrawing[] = [
        {
          id: '10',
          name: 'Physical Drawing 1',
        },
        {
          id: '20',
          name: 'Physical Drawing 2',
        },
      ];
      const lineItem = {
        origin: Origin.Model3D,
        drawingId: '20',
      };
      drawingsApi.allActiveDrawings = signal([]);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings = signal(selectedEstimatePhysicalDrawings);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual(selectedEstimatePhysicalDrawings[1].name);
    });

    it('should display the drawingName from drawings api if it exists', () => {
      const drawings: Drawing[] = [
        <any>{
          id: '1',
          name: 'Drawing1',
        },
        {
          id: '2',
          name: 'Drawing2',
        },
        {
          id: '3',
          name: 'Drawing3',
        },
      ];
      const lineItem = {
        origin: Origin.Manual,
        drawingId: '2',
      };
      drawingsApi.allActiveDrawings = signal(drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings = signal([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual(drawings[1].name);
    });

    it('should display No drawing if drawing was deleted', () => {
      const drawings: Drawing[] = [
        <any>{
          id: '1',
          name: 'Drawing1',
        },
      ];
      const lineItem = {
        origin: Origin.Manual,
        drawingId: '20',
      };
      drawingsApi.allActiveDrawings = signal(drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings = signal([]);
      jest.spyOn(translocoService, 'translate').mockReturnValue('No drawing');

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual('No drawing');
    });

    it('should display the drawingName with numberText when the drawing has a numberText property', () => {
      const drawings: Drawing[] = [
        <any>{
          id: '1',
          name: 'Drawing1',
          numberText: 'A-101'
        }
      ];
      const lineItem = {
        origin: Origin.Manual,
        drawingId: '1',
      };
      drawingsApi.allActiveDrawings = signal(drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings = signal([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual('A-101 - Drawing1');
    });

    it('should display just the drawingName when the drawing exists but has no numberText property', () => {
      const drawings: Drawing[] = [
        <any>{
          id: '1',
          name: 'Drawing1',
          numberText: null
        }
      ];
      const lineItem = {
        origin: Origin.Manual,
        drawingId: '1',
      };
      drawingsApi.allActiveDrawings = signal(drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings = signal([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual('Drawing1');
    });

    it('should display just the drawingName when the drawing exists but has empty numberText', () => {
      const drawings: Drawing[] = [
        <any>{
          id: '1',
          name: 'Drawing1',
          numberText: ''
        }
      ];
      const lineItem = {
        origin: Origin.Manual,
        drawingId: '1',
      };
      drawingsApi.allActiveDrawings = signal(drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings = signal([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual('Drawing1');
    });
  });

  describe('length/count custom validation', () => {
    it('should return false when quantity is zero', () => {
      const eventArg = <any>{
        value: 0,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should return true when quantity is not zero', () => {
      const eventArg = <any>{
        value: 45,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeTruthy();
    });
  });

  describe('countFilterExpression', () => {
    [
      {
        filterValue: '10',
        selectedFilterOperation: null,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'count'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyCount', '=', '10'], 'and', [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: '10',
        selectedFilterOperation: undefined,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'count'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyCount', '=', '10'], 'and', [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: ['10', '20'],
        selectedFilterOperation: 'between',
        expectedQuery: [
          [
            ['quantity', '>=', '10'],
            'and',
            ['quantity', '<=', '20'],
            'and',
            ['measureType', '=', 'count'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [
            ['assemblyCount', '>=', '10'],
            'and',
            ['assemblyCount', '<=', '20'],
            'and',
            [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
          ],
        ],
      },
    ].forEach((testCase) => {
      it('should return the correct query', () => {
        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        const result = definitions.countFilterExpression(testCase.filterValue, testCase.selectedFilterOperation);

        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });

  describe('lengthFilterExpression', () => {
    [
      {
        filterValue: '10',
        selectedFilterOperation: null,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'length'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyLength', '=', '10'], 'and', [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: '10',
        selectedFilterOperation: undefined,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'length'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyLength', '=', '10'], 'and', [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: ['10', '20'],
        selectedFilterOperation: 'between',
        expectedQuery: [
          [
            ['quantity', '>=', '10'],
            'and',
            ['quantity', '<=', '20'],
            'and',
            ['measureType', '=', 'length'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [
            ['assemblyLength', '>=', '10'],
            'and',
            ['assemblyLength', '<=', '20'],
            'and',
            [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
          ],
        ],
      },
    ].forEach((testCase) => {
      it('should return the correct query', () => {
        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        const result = definitions.lengthFilterExpression(testCase.filterValue, testCase.selectedFilterOperation);

        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });
  describe('drawing column lookup.displayExpr', () => {
    let definitions: TakeoffAuditTrailGridColumnDefinition;
    beforeEach(() => {
      definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    });

    it('should return "numberText - name" if numberText exists', () => {
      const item = { id: '1', name: 'Test Drawing', numberText: 'A-101' };
      const displayExprFunc = definitions.drawing.lookup.displayExpr as (data: any) => string;
      expect(displayExprFunc(item)).toBe('A-101 - Test Drawing');
    });

    it('should return just name if numberText is empty string', () => {
      const item = { id: '2', name: 'Drawing No Number', numberText: '' };
      const displayExprFunc = definitions.drawing.lookup.displayExpr as (data: any) => string;
      expect(displayExprFunc(item)).toBe('Drawing No Number');
    });

    it('should return just name if numberText is null', () => {
      const item = { id: '3', name: 'Drawing Null', numberText: null };
      const displayExprFunc = definitions.drawing.lookup.displayExpr as (data: any) => string;
      expect(displayExprFunc(item)).toBe('Drawing Null');
    });

    it('should return just name if numberText is undefined', () => {
      const item = { id: '4', name: 'Drawing Undefined' };
      const displayExprFunc = definitions.drawing.lookup.displayExpr as (data: any) => string;
      expect(displayExprFunc(item)).toBe('Drawing Undefined');
    });
  });
  describe('updateWbsFilterDataSource', () => {
    it('should return null when estimateWbsTreeList is empty', () => {
      hcuiEstimatesApi.estimateWbsTreeList = signal([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.updateWbsFilterDataSource('any-tree-id');

      expect(result).toBeNull();
    });

    it('should return null when no matching tree is found', () => {
      const wbsTreeList: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: '1232-1312-3123-4587',
          name: 'WorkBreakdown2',
        }
      ];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.updateWbsFilterDataSource('non-existent-id');

      expect(result).toBeNull();
    });

    it('should return dataField and dataSource when matching tree is found', () => {
      const treeId = '1232-1312-3123-4587';
      const wbsTreeList: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: treeId,
          name: 'WorkBreakdown2',
        }
      ];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      const tagsList = [
        { id: '1', nodeName: 'tag1', forestId: '485', treeId: treeId, quantity: 0 },
        { id: '2', nodeName: 'tag2', forestId: '485', treeId: treeId, quantity: 0 },
        { id: '3', nodeName: 'tag3', forestId: '485', treeId: 'other-tree-id', quantity: 0 },
      ];
      hcuiWbsApi.wbsNodesList = signal(tagsList);

      jest.spyOn(translocoService, 'translate').mockReturnValue('Blank');

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.updateWbsFilterDataSource(treeId);

      expect(result).not.toBeNull();
      expect(result.dataField).toEqual('workBreakdown2');
      expect(result.dataSource).toEqual([
        { nodeKey: -1, nodeValue: 'Blank' },
        { nodeKey: 'tag1', nodeValue: 'tag1' },
        { nodeKey: 'tag2', nodeValue: 'tag2' },
      ]);
    });
  });

  describe('getFilterTagsForTree', () => {
    it('should return only blank tag when no tags exist for the tree', () => {
      const tree = <WorkBreakdownTree>{
        id: 'tree-with-no-tags',
        name: 'EmptyTree'
      };

      hcuiWbsApi.wbsNodesList = signal([
        { id: '1', nodeName: 'tag1', forestId: '485', treeId: 'different-tree-id', quantity: 0 },
      ]);

      jest.spyOn(translocoService, 'translate').mockReturnValue('Blank');

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.getFilterTagsForTree(tree);

      expect(result.length).toBe(1);
      expect(result[0]).toEqual({ nodeKey: -1, nodeValue: 'Blank' });
    });

    it('should return blank tag and all tree tags', () => {
      const treeId = 'test-tree-id';
      const tree = <WorkBreakdownTree>{
        id: treeId,
        name: 'TestTree'
      };

      const tagsList = [
        { id: '1', nodeName: 'tagA', forestId: '485', treeId: treeId, quantity: 0 },
        { id: '2', nodeName: 'tagB', forestId: '485', treeId: treeId, quantity: 0 },
        { id: '3', nodeName: 'tagC', forestId: '485', treeId: treeId, quantity: 0 },
      ];

      hcuiWbsApi.wbsNodesList = signal(tagsList);

      jest.spyOn(translocoService, 'translate').mockReturnValue('Blank');

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.getFilterTagsForTree(tree);

      expect(result.length).toBe(4);
      expect(result[0]).toEqual({ nodeKey: -1, nodeValue: 'Blank' });
      expect(result[1]).toEqual({ nodeKey: 'tagA', nodeValue: 'tagA' });
      expect(result[2]).toEqual({ nodeKey: 'tagB', nodeValue: 'tagB' });
      expect(result[3]).toEqual({ nodeKey: 'tagC', nodeValue: 'tagC' });
    });

    it('should translate the blank tag value correctly', () => {
      const tree = <WorkBreakdownTree>{
        id: 'test-tree-id',
        name: 'TestTree'
      };

      hcuiWbsApi.wbsNodesList = signal([]);

      const blankTranslation = '(Blank)';
      jest.spyOn(translocoService, 'translate')
        .mockReturnValue(blankTranslation);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.getFilterTagsForTree(tree);

      expect(result[0]).toEqual({ nodeKey: -1, nodeValue: blankTranslation });
      expect(translocoService.translate).toHaveBeenCalledWith('estimateTakeoffFeature.grid.blank');
    });
  });

});
