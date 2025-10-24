import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './takeoff-audit-trail-typical-detail-grid-column-definition';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { EMPTY, of } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { WbsColumnFactory } from '@hcworkspace/hcui/wbs/feature';
import { before } from 'node:test';
import { set } from 'date-fns';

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

    const wbsColumnFactory = {
      createColumns: () => [],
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
        { provide: WbsColumnFactory, useFactory: () => wbsColumnFactory },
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
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,
        },
      },
      {
        propertyName: 'length',
        expected: {
          dataField: 'length',
          alignment: 'right',
          width: 95,
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,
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

  describe('wbsColumns', () => {
    let wbsColumnFactory;
    const mockWbsColumns = [
      { dataField: 'wbs1', caption: 'WBS 1', setCellValue: undefined },
      { dataField: 'wbs2', caption: 'WBS 2', setCellValue: undefined },
    ];
    beforeEach(() => {
      wbsColumnFactory = TestBed.inject(WbsColumnFactory);
      jest.spyOn(wbsColumnFactory, 'createColumns').mockReturnValue(mockWbsColumns);
    });

    it('should initialize wbsColumns with filtering and editing enabled', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      expect(wbsColumnFactory.createColumns).toHaveBeenCalledWith({
        allowFiltering: true,
        allowEditing: true,
      });
      expect(definitions.wbsColumns).toEqual(mockWbsColumns);
    });

    it('should add setCellValue handler to each WBS column', () => {
      TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

      mockWbsColumns.forEach((column) => {
        expect(typeof column.setCellValue).toBe('function');
      });
    });

    describe('setCellValue', () => {
      it('should set tag value and metadata when a WBS tag is selected', () => {
        TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

        const newData = {};
        const wbsNodeWithMetadata = {
          value: 'Selected Tag',
          nodeId: 'node-123',
          forestId: 'forest-456',
          treeId: 'tree-789',
          categoryName: 'Work Breakdown 1',
        };
        const currentData = {
          wbsMetadata: {},
        };

        // Call setCellValue on the first column
        mockWbsColumns[0].setCellValue(newData, wbsNodeWithMetadata, currentData);

        // Verify the tag value is set
        expect(newData['wbs1']).toBe('Selected Tag');

        // Verify metadata is set correctly
        expect(newData['wbsMetadata']).toEqual({
          wbs1: {
            nodeId: 'node-123',
            forestId: 'forest-456',
            treeId: 'tree-789',
            categoryName: 'Work Breakdown 1',
          },
        });
      });

      it('should clear tag value and remove metadata when a WBS tag is cleared', () => {
        TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

        const newData = {};
        const wbsNodeWithMetadata = {
          value: null, // Clearing the tag
        };
        const currentData = {
          wbs1: 'Existing Tag',
          wbsMetadata: {
            wbs1: {
              nodeId: 'node-123',
              forestId: 'forest-456',
              treeId: 'tree-789',
              categoryName: 'Work Breakdown 1',
            },
          },
        };

        // Call setCellValue on the first column
        mockWbsColumns[0].setCellValue(newData, wbsNodeWithMetadata, currentData);

        // Verify the tag value is cleared
        expect(newData['wbs1']).toBeNull();

        // Verify metadata is removed for this field
        expect(newData['wbsMetadata']).toEqual({});
      });

      it('should preserve existing metadata for other WBS fields when updating one field', () => {
        TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

        const newData = {};
        const wbsNodeWithMetadata = {
          value: 'New Tag',
          nodeId: 'node-new',
          forestId: 'forest-new',
          treeId: 'tree-new',
          categoryName: 'Work Breakdown 1',
        };
        const currentData = {
          wbs1: 'Existing Tag 1',
          wbs2: 'Existing Tag 2',
          wbsMetadata: {
            wbs2: {
              nodeId: 'node-existing',
              forestId: 'forest-existing',
              treeId: 'tree-existing',
              categoryName: 'Work Breakdown 2',
            },
          },
        };

        // Call setCellValue on the first column (wbs1)
        mockWbsColumns[0].setCellValue(newData, wbsNodeWithMetadata, currentData);

        // Verify wbs1 is updated
        expect(newData['wbs1']).toBe('New Tag');

        // Verify wbs1 metadata is added
        expect(newData['wbsMetadata']['wbs1']).toEqual({
          nodeId: 'node-new',
          forestId: 'forest-new',
          treeId: 'tree-new',
          categoryName: 'Work Breakdown 1',
        });

        // Verify wbs2 metadata is preserved
        expect(newData['wbsMetadata']['wbs2']).toEqual({
          nodeId: 'node-existing',
          forestId: 'forest-existing',
          treeId: 'tree-existing',
          categoryName: 'Work Breakdown 2',
        });
      });

      it('should handle undefined currentData gracefully', () => {
        TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);

        const newData = {};
        const wbsNodeWithMetadata = {
          value: 'Tag Value',
          nodeId: 'node-123',
          forestId: 'forest-456',
          treeId: 'tree-789',
          categoryName: 'Work Breakdown 1',
        };
        const currentData = {}; // No wbsMetadata

        // Call setCellValue on the first column
        mockWbsColumns[0].setCellValue(newData, wbsNodeWithMetadata, currentData);

        // Verify it works without existing metadata
        expect(newData['wbs1']).toBe('Tag Value');
        expect(newData['wbsMetadata']).toEqual({
          wbs1: {
            nodeId: 'node-123',
            forestId: 'forest-456',
            treeId: 'tree-789',
            categoryName: 'Work Breakdown 1',
          },
        });
      });
    });
  });
});
