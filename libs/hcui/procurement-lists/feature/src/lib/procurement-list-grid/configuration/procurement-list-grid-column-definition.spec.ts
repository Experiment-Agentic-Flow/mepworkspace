import { TestBed } from '@angular/core/testing';
import { DiscountMultiplierCellTemplateComponent, PriceLaborUnitCellTemplateComponent } from '@hcworkspace/hcui/procurement-lists/ui';
import { TranslocoService } from '@ngneat/transloco';
import { ProcurementListGridColumnDefinition } from './procurement-list-grid-column-definition';
describe('ProcurementListGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [
        ProcurementListGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoService },
      ],
    });
  });

  describe('configure Procurement List Grid columns', () => {
    const cases = [
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          alignment: 'left',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cssClass: 'read-only-cell',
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
          alignment: 'left',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizeString',
          alignment: 'left',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'remainingQuantity',
        expected: {
          dataField: 'remainingQuantity',
          alignment: 'right',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'pricePerUnit',
        expected: {
          dataField: 'priceLaborUnit',
          alignment: 'left',
          cssClass: 'read-only-cell',
          customCellTemplate: {
            templateName: 'priceLaborUnitTemplate',
            component: PriceLaborUnitCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'estimatedPrice',
        expected: {
          dataField: 'estimatedPrice',
          alignment: 'right',
          cssClass: 'read-only-cell',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'price',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          cssClass: 'read-only-cell',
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
          cssClass: 'read-only-cell',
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
          cssClass: 'read-only-cell',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'estimatedQuantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'procureQuantity',
        expected: {
          dataField: 'procureQuantity',
          alignment: 'right',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'orderedQuantity',
        expected: {
          dataField: 'orderedQuantity',
          alignment: 'right',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplier',
          alignment: 'left',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          alignment: 'left',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'notes',
        expected: {
          dataField: 'notes',
          alignment: 'left',
          cssClass: 'read-only-cell',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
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

        const definitions = TestBed.inject(ProcurementListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
