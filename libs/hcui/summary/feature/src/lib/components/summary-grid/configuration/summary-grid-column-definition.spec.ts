import { TestBed } from '@angular/core/testing';
import {
  DiscountMultiplierCellTemplateComponent,
  PricePerUnitCellTemplateComponent
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';

describe('SummaryGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [SummaryGridColumnDefinition, { provide: TranslocoService, useFactory: () => translocoService }]
    });
  });

  describe('configure summary columns', () => {
    const cases = [
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          sortIndex: 0,
          sortOrder: 'asc'
        }
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogueNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false
        }
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          sortIndex: 1,
          sortOrder: 'asc'
        }
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'size',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false
        }
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false
        }
      },
      {
        propertyName: 'vendor',
        expected: {
          dataField: 'vendor',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true
        }
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false
        }
      },
      {
        propertyName: 'price',
        expected: {
          dataField: 'price',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false
        }
      },
      {
        propertyName: 'discountMultiplier',
        expected: {
          dataField: 'discountMultiplier',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'discountMultiplierTemplate',
            component: DiscountMultiplierCellTemplateComponent
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption'
            }
          ]
        }
      },
      {
        propertyName: 'netPrice',
        expected: {
          dataField: 'netPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              max: 99999.0,
              message: 'caption'
            }
          ]
        }
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'laborHours',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption'
            }
          ]
        }
      },
      {
        propertyName: 'pricePerUnit',
        expected: {
          dataField: 'pricePerUnit',
          alignment: 'right',
          customCellTemplate: { templateName: 'pricePerUnitTemplate', component: PricePerUnitCellTemplateComponent },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false
        }
      },
      {
        propertyName: 'totalPrice',
        expected: {
          dataField: 'totalPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false
        }
      },
      {
        propertyName: 'totalLabor',
        expected: {
          dataField: 'totalLabor',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false
        }
      }
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(SummaryGridColumnDefinition);

        Object.keys(testData.expected).forEach(key => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
