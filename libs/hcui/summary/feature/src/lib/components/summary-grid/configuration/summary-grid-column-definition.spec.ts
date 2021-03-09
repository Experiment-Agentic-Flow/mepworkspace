import { TestBed } from '@angular/core/testing';
import { SummaryDiscountMultiplierCellTemplateComponent } from '../templates/summary-discount-multiplier-cell-template.component';
import { SummaryPricePerUnitCellTemplateComponent } from '../templates/summary-price-per-unit-cell-template.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { SummaryPricingUpdateCellTemplateComponent } from '../templates/summary-notification-cell-template/summary-pricing-update-cell-template.component';
import { SummaryMissingPriceLaborCellTemplateComponent } from '../templates/summary-notification-cell-template/summary-missing-pricelabor-cell-template.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('SummaryGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [SummaryGridColumnDefinition],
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
          customCellTemplate: {
            templateName: 'summaryPricingUpdateCellTemplate',
            component: SummaryPricingUpdateCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
          minWidth: 100,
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
          customCellTemplate: {
            templateName: 'summaryMissingPriceLaborCellTemplate',
            component: SummaryMissingPriceLaborCellTemplateComponent,
          },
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
          customCellTemplate: {
            templateName: 'summaryMissingPriceLaborCellTemplate',
            component: SummaryMissingPriceLaborCellTemplateComponent,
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

  describe('Column customize text', () => {
    it('should only have 2 decimal places for netPrice column cell value', () => {
      const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);

      expect(columnDefinitions.netPrice.customizeText({ value: 1.123 })).toEqual('1.12');
    });

    it('should only have 2 decimal places for unitPrice column cell value', () => {
      const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);

      expect(columnDefinitions.unitPrice.customizeText({ value: 1.354 })).toEqual('1.35');
    });

    it('should only have 3 decimal places for labor column cell value', () => {
      const columnDefinitions = TestBed.inject(SummaryGridColumnDefinition);

      expect(columnDefinitions.labor.customizeText({ value: 1 })).toEqual('1.000');
    });
  });
});
