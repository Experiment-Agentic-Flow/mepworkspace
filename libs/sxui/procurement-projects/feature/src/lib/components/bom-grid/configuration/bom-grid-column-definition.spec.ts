import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BomGridColumnDefinition } from './bom-grid-column-definition';

describe('BomGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BomGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure bom grid columns', () => {
    const cases = [
      {
        propertyName: 'itemId',
        expected: {
          dataField: 'itemId'
        }
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
        },
      },
      {
        propertyName: 'commodity',
        expected: {
          dataField: 'itemType',
        },
      },
      {
        propertyName: 'sourcePrice',
        expected: {
          dataField: 'sourcePrice',
        },
      },
      {
        propertyName: 'priceQuantity',
        expected: {
          dataField: 'priceQuantity',
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplier',
          allowEditing: true,
        },
      },
      {
        propertyName: 'supplierPrice',
        expected: {
          dataField: 'supplierPrice',
          alignment: 'right',
          allowEditing: true,
        },
      },
      {
        propertyName: 'lastUpdated',
        expected: {
          dataField: 'lastUpdatedDate',
        },
      },
      {
        propertyName: 'requiredQuantity',
        expected: {
          dataField: 'requiredQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'orderedQuantity',
        expected: {
          dataField: 'orderedQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'outstandingQuantity',
        expected: {
          dataField: 'outstandingQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'order',
        expected: {
          dataField: 'order',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(BomGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
