import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { SourceCellTemplateComponent } from '../../templates/source-cell-template/source-cell-template.component';

describe('TakeoffAuditTrailAssemblyDetailGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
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
        TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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
          customCellTemplate: {
            templateName: 'sourceTemplate',
            component: SourceCellTemplateComponent,
          },
          allowSorting: false,
          allowFiltering: false,
          width: 150,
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
    it('should return the quantity if the calculationBase is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

      const result = definitions.countCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'Length',
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toEqual(10);
    });

    it('should return null if the calculationBase is not count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

      const result = definitions.countCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Length },
        measureType: 'count',
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toBeNull();
    });
  });

  describe('lengthCalculateDisplayValue', () => {
    it('should return the quantity if the calculationBase is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

      const result = definitions.lengthCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Length },
        measureType: 'count',
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toEqual(10);
    });

    it('should return null if the calculationBase is not length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);

      const result = definitions.lengthCalculateDisplayValue({
        assemblyProperties: { calculationBase: CalculationBaseType.Count },
        measureType: 'length',
        assemblyCount: 5,
        quantity: 10,
      });

      expect(result).toBeNull();
    });
  });
});
