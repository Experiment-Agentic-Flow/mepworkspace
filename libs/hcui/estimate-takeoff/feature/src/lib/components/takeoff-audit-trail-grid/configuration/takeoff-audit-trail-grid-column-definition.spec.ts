import { TestBed } from '@angular/core/testing';
import {
  DiscountMultiplierCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
  QuantityCellTemplateComponent,
  SourceCellTemplateComponent,
  WorkBreakdownCellTemplateComponent,
  WorkBreakdownEditCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoService } from '@ngneat/transloco';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';

describe('TakeoffAuditTrailGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoService },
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
          customCellTemplate: {
            templateName: 'sourceTemplate',
            component: SourceCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,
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
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
        },
      },
      {
        propertyName: 'workBreakdown',
        expected: {
          dataField: 'workBreakdown1',
          alignment: 'left',
          customCellTemplate: {
            templateName: 'workBreakdownTemplate',
            component: WorkBreakdownCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'workBreakdownEditTemplate',
            component: WorkBreakdownEditCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizeString',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'quantityTemplate',
            component: QuantityCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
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
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          cssClass: 'read-only-cell'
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
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
        },
      },
      {
        propertyName: 'pricePerUnit',
        expected: {
          dataField: 'priceLaborUnit',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'priceLaborUnitTemplate',
            component: PriceLaborUnitCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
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
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('custom validation', () => {
    it('should return false when lineitem is an assembly and quantity is zero', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: true },
        value: 0
      }
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should return true when lineitem is an assembly and quantity is non-zero', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: true },
        value: 1
      }
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeTruthy();
    });

    it('should return true when lineitem is not an assembly', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: false },
        value: 0
      }
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeTruthy();
    });
  });
});
