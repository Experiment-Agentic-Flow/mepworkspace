import { TestBed } from '@angular/core/testing';
import { SummaryDiscountMultiplierCellTemplateComponent } from '../templates/summary-discount-multiplier-cell-template.component';
import { SummaryPricePerUnitCellTemplateComponent } from '../templates/summary-price-per-unit-cell-template.component';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';

describe('SummaryGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [SummaryGridColumnDefinition, { provide: TranslocoService, useFactory: () => translocoService }],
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
          allowSorting: true,
          sortIndex: 0,
          sortOrder: 'asc',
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
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          sortIndex: 1,
          sortOrder: 'asc',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'sizeString',
        expected: {
          dataField: 'sizeString',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplier',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'unitPrice',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'discountMultiplier',
        expected: {
          dataField: 'discountMultiplier',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryDiscountMultiplierTemplate',
            component: SummaryDiscountMultiplierCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption',
            },
          ],
          allowFiltering: true,
        },
      },
      {
        propertyName: 'netPrice',
        expected: {
          dataField: 'netPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              max: 99999.0,
              message: 'caption',
            },
          ],
          allowFiltering: true,
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption',
            },
          ],
          allowFiltering: true,
        },
      },
      {
        propertyName: 'priceLaborUnit',
        expected: {
          dataField: 'priceLaborUnitDisplayValue',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryPricePerUnitTemplate',
            component: SummaryPricePerUnitCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'priceTotal',
        expected: {
          dataField: 'priceTotal',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'laborTotal',
        expected: {
          dataField: 'laborTotal',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'drawing',
        expected: {
          dataField: 'drawingName',
          visible: false,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'material',
          visible: false,
        },
      },
      {
        propertyName: 'system',
        expected: {
          dataField: 'system',
          visible: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(SummaryGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
