import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';
import { CalculationBaseType, Catalog } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('TakeoffAuditTrailAssemblyDetailGridColumnDefinition', () => {
  beforeEach(() => {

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
        TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
        { provide: FeatureFlagsApi, useFactory: () => ({ isUkLicense: signal(false) }) },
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
          width: 150,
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
          width: 125,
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
          width: 125,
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
      {
        propertyName: 'source',
        expected: {
          dataField: 'catalog',
          allowSorting: false,
          allowFiltering: false,
          width: 150,
        },
      },
      {
        propertyName: 'quotedItem',
        expected: {
          dataType: 'boolean',
          dataField: 'priceOrigin',
          allowSorting: false,
          allowFiltering: false,
          width: 60,
          showEditorAlways: true,
          alignment: 'center',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('countCalculateDisplayValue', () => {
    it('should return the quantity if the measure type is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
      const result = definitions.count.calculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Length },
        measureType: 'count',
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toEqual(10);
    });

    it('should return null if the measure type is not count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

      const result = definitions.count.calculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'length',
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toBeNull();
    });
  });

  describe('lengthCalculateDisplayValue', () => {
    it('should return the quantity if the measure type is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

      const result = definitions.length.calculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'length',
        assemblyCount: 5,
        quantity: 20,
      });

      expect(result).toEqual(20);
    });

    it('should return null if the measure type is not length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

      const result = definitions.length.calculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'count',
        assemblyCount: 5,
        quantity: 20,
      });

      expect(result).toBeNull();
    });
  });

  describe('source calculateCellValue', () => {
    type SourceLineItem = { catalog: Catalog; isAssembly: boolean; assemblyCategory?: string };

    function getCalculateCellValue(
      definitions: TakeoffAuditTrailAssemblyDetailGridColumnDefinition
    ): (lineItem: SourceLineItem) => string {
      return definitions.source.calculateCellValue as (lineItem: SourceLineItem) => string;
    }

    it('should return the TopazComponent key for a NA license item', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(false);
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
      const lineItem: SourceLineItem = { catalog: Catalog.TopazComponent, isAssembly: false };

      expect(getCalculateCellValue(definitions)(lineItem)).toBe(Catalog.TopazComponent);
    });

    it('should return the Luckins key for a UK license TopazComponent item', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(true);
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
      const lineItem: SourceLineItem = { catalog: Catalog.TopazComponent, isAssembly: false };

      expect(getCalculateCellValue(definitions)(lineItem)).toBe(Catalog.Luckins);
    });
  });
});
