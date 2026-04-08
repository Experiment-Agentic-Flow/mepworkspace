import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TypicalItemsGridColumnDefinition } from './typical-items-grid-column-definition';
import { EMPTY, of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Column } from 'devextreme/ui/data_grid';
import { CountLengthCellTemplateComponent, DiscountMultiplierCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';
import { SourceCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';
import { MockService } from 'ng-mocks';
import { WbsColumnFactory } from '@hcworkspace/hcui/wbs/feature';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityColumnFactory } from '@hcworkspace/hcui/takeoff/shared/util';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('TypicalItemsGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };

    const hcuiEstimatesApiStub = {
      estimateWbsTreeList$: EMPTY,
      selectedEstimatePhysicalDrawings$: EMPTY,
    };

    const drawingsApiStub = {
      allActiveDrawings$: EMPTY,
    };
    const featureFlagsApiStub = {
      isUkLicense: signal(false),
    };

    const wbsColumnFactory = MockService(WbsColumnFactory);
    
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
        TypicalItemsGridColumnDefinition,
        QuantityColumnFactory,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
        { provide: DrawingsApi, useFactory: () => drawingsApiStub },
        { provide: WbsColumnFactory, useFactory: () => wbsColumnFactory },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
      ],
    });
  });

  describe('configure Typical Items columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          allowSorting: false,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          allowSorting: false,
          width: 300,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizeString',
          allowSorting: false,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          allowSorting: false,
        },
      },
      {
        propertyName: 'installationType',
        expected: {
          dataField: 'componentProperties.installationType',
          allowSorting: false,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'componentProperties.material',
          allowSorting: false,
        },
      },
      {
        propertyName: 'color',
        expected: {
          dataField: 'componentProperties.color',
          allowSorting: false,
        },
      },
      {
        propertyName: 'finish',
        expected: {
          dataField: 'componentProperties.finish',
          allowSorting: false,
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
          customCellTemplate: {
            templateName: 'countLengthTemplate',
            component: CountLengthCellTemplateComponent,
          },
          allowSorting: false,
          allowEditing: false,
        },
      },
      {
        propertyName: 'quantityCountLength',
        expected: {
          alignment: 'center',
          dataField: undefined,
          name: 'countlength',
          isBand: true,
          allowEditing: true,
          allowSorting: false,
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
          allowSorting: false,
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
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          allowSorting: false,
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
        },
      },
      {
        propertyName: 'totalLabor',
        expected: {
          dataField: 'laborTotal',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          allowSorting: false,
        },
      },
      {
        propertyName: 'drawing',
        expected: {
          dataField: 'drawingId',
          allowSorting: true,
        },
      },
      {
        propertyName: 'origin',
        expected: {
          dataField: 'origin',
          allowSorting: true,
        },
      },
      {
        propertyName: 'source',
        expected: {
          dataField: 'catalog',
          customCellTemplate: {
            templateName: 'sourceTemplate',
            component: SourceCellTemplateComponent,
          },
          allowSorting: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  it('ngOnDestroy set isAlive false', () => {
    const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);
    expect(definitions.isAlive).toBeTruthy();
    definitions.ngOnDestroy();

    expect(definitions.isAlive).toBeFalsy();
  });

  describe('quantity', () => {
    it('should add count and length columns on the quantityCountLength column', () => {
      const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);

      expect(definitions.quantityCountLength.columns.length).toEqual(2);
      const columns = definitions.quantityCountLength.columns as Column[];
      expect(columns[0].dataField).toEqual('length');
      expect(columns[1].dataField).toEqual('count');
    });
  });

  describe('workBreakdown columns', () => {
    let wbsColumnFactory;
    const mockWbsColumns = [
      { dataField: 'wbs1', caption: 'WBS 1', setCellValue: undefined },
      { dataField: 'wbs2', caption: 'WBS 2', setCellValue: undefined },
    ];
    beforeEach(() => {
      wbsColumnFactory = TestBed.inject(WbsColumnFactory);
      jest.spyOn(wbsColumnFactory, 'createColumns').mockReturnValue(mockWbsColumns);
    });

    it('should initialize wbsColumns with filtering and editing disabled', () => {
      const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);

      expect(wbsColumnFactory.createColumns).toHaveBeenCalledWith({
        allowFiltering: false,
        allowEditing: false,
      });
      expect(definitions.wbsColumns).toEqual(mockWbsColumns);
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

      const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);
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

      const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);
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

      const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);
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

    const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);

    expect(definitions.physicalDrawings).toEqual(physicalDrawings);
  });

  describe('source calculateCellValue', () => {
    type SourceLineItem = Pick<EstimateLineItem, 'catalog' | 'isAssembly' | 'assemblyCategory'>;

    function getCalculateCellValue(
      definitions: TypicalItemsGridColumnDefinition
    ): (lineItem: SourceLineItem) => string {
      return definitions.source.calculateCellValue as (lineItem: SourceLineItem) => string;
    }

    it('should delegate to getSourceKey passing isUkLicense=false when UK license is not active', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(false);
      const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      const lineItem: SourceLineItem = { catalog: Catalog.TopazComponent, isAssembly: false };

      expect(getCalculateCellValue(definitions)(lineItem)).toBe(Catalog.TopazComponent);
    });

    it('should delegate to getSourceKey passing isUkLicense=true when UK license is active', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(true);
      const definitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      const lineItem: SourceLineItem = { catalog: Catalog.TopazComponent, isAssembly: false };

      expect(getCalculateCellValue(definitions)(lineItem)).toBe(Catalog.Luckins);
    });
  });
});
