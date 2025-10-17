import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './takeoff-audit-trail-typical-detail-grid-column-definition';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { EMPTY, of } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { CountLengthCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';

describe('TakeoffAuditTrailTypicalDetailGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate(value) {
        return value;
      },
    };

    const drawingsApiStub = {
      allActiveDrawings$: EMPTY,
    };

    const hcuiEstimatesApiStub = {
      estimateWbsTreeList$: EMPTY,
      selectedEstimatePhysicalDrawings$: EMPTY,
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
      ],
      providers: [
        TakeoffAuditTrailTypicalDetailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
        { provide: DrawingsApi, useFactory: () => drawingsApiStub },
      ],
    });
  });

  describe('configure Takeoff Audit Trail columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: false,
          width: 150,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: false,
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
          allowFiltering: false,
          width: 135,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          allowSorting: false,
          allowFiltering: false,
          width: 150,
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
          allowFiltering: false,
          width: 125,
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
          allowFiltering: false,
          width: 100,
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
          allowFiltering: false,
          width: 75,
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
          allowFiltering: false,
          width: 75,
        },
      },
      {
        propertyName: 'drawing',
        expected: {
          dataField: 'drawingId',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
          width: 150,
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
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('countCalculateDisplayValue', () => {
    it('should return the assembly count if the assembly type is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.countCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'Length',
        assemblyCount: 10,
        assemblyType: AssemblyType.Count,
        quantity: 5,
      });

      expect(result).toEqual(10);
    });

    it('should return the assembly count if the assembly type is lengthandcount', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.countCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'Length',
        assemblyCount: 10,
        assemblyType: AssemblyType.LengthAndCount,
        quantity: 5,
      });

      expect(result).toEqual(10);
    });

    it('should return the quantity if the measureType is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.countCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: ItemMeasureType.Count,
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toEqual(10);
    });

    it('should return null if the measuretype and assemblyType are not count or length and count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.countCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Length },
        measureType: 'length',
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toBeNull();
    });
  });

  describe('length/count custom validation', () => {
    it('should return false when quantity is zero', () => {
      const eventArg = <any>{
        value: 0,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should return true when quantity is not zero', () => {
      const eventArg = <any>{
        value: 45,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeTruthy();
    });
  });

  describe('lengthCalculateDisplayValue', () => {
    it('should return the assembly length if the assembly type is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.lengthCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'count',
        assemblyLength: 10,
        assemblyType: AssemblyType.Length,
        quantity: 5,
      });

      expect(result).toEqual(10);
    });

    it('should return the assembly length if the assembly type is length and count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.lengthCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'count',
        assemblyLength: 10,
        assemblyType: AssemblyType.LengthAndCount,
        quantity: 5,
      });

      expect(result).toEqual(10);
    });

    it('should return the quantity if the measureType is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.lengthCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: ItemMeasureType.Length,
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toEqual(10);
    });

    it('should return null if the measuretype and assemblyType are not length or length and count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      const result = definitions.lengthCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Length },
        measureType: ItemMeasureType.Count,
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toBeNull();
    });
  });

  describe('formatWbsField', () => {
    it('should return workBreakdown1 if the default tree name is Work Breakdown', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      const result = definitions.formatWbsField('Work Breakdown');
      expect(result).toEqual('workBreakdown1');
    });

    it('formatWbsField should return workBreakdown[x] with lowercase first letter if the default tree name is not Work Breakdown', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      const result = definitions.formatWbsField('WorkBreakdown2');
      expect(result).toEqual('workBreakdown2');
    });
  });

  describe('workBreakdown columns', () => {
    it('workBreakdownExtendedColumns should contain workBreakdown columns based on estimateWbsTrees$', () => {
      const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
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
      hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

      const expectedColumns = [
        {
          dataField: 'workBreakdown2',
          allowEditing: false,
          width: 100,
          name: 'workBreakdown2',
          caption: 'workBreakdownStructure.treeNames.WorkBreakdown2',
        },
        {
          dataField: 'workBreakdown3',
          allowEditing: false,
          width: 100,
          name: 'workBreakdown3',
          caption: 'workBreakdownStructure.treeNames.WorkBreakdown3',
        },
      ];

      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      expect(definitions.wbsColumns).toBeDefined();
      expect(definitions.wbsColumns.length).toEqual(wbsTreeList.length);

      expectedColumns.forEach((column, index) => {
        Object.keys(column).forEach((key) => {
          expect(definitions.wbsColumns[index][key]).toEqual(expectedColumns[index][key]);
        });
      });
    });

    it('workBreakdownExtendedColumns should be empty when estimateWbsTrees$ is empty', () => {
      const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
      hcuiEstimatesApi.estimateWbsTreeList$ = of([]);

      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      expect(definitions.wbsColumns).toBeDefined();
      expect(definitions.wbsColumns.length).toEqual(0);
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
      const drawingApi = TestBed.inject(DrawingsApi);
      const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
      drawingApi.allActiveDrawings$ = of([]);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings$ = of(selectedEstimatePhysicalDrawings);

      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual(selectedEstimatePhysicalDrawings[1].name);
    });

    it('should display the drawingName from drawings state if it exists', () => {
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
      const drawingApi = TestBed.inject(DrawingsApi);
      const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
      drawingApi.allActiveDrawings$ = of(drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings$ = of(<any>{});

      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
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
      const drawingApi = TestBed.inject(DrawingsApi);
      const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
      drawingApi.allActiveDrawings$ = of(drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings$ = of(<any>{});
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('No drawing');

      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual('No drawing');
    });
  });

  it('should set the physicalDrawings', () => {
    const physicalDrawings: PhysicalDrawing[] = [
      {
        id: '10',
        name: 'Physical Drawing 1',
      },
      {
        id: '20',
        name: 'Physical Drawing 2',
      },
    ];
    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.selectedEstimatePhysicalDrawings$ = of(physicalDrawings);

    const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

    expect(definitions.physicalDrawings).toEqual(physicalDrawings);
  });
});
