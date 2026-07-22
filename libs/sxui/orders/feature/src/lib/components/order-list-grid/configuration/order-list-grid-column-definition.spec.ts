import { TranslocoService } from '@jsverse/transloco';
import { OrderListGridColumnDefinition } from './order-list-grid-column-definition';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TestBed } from '@angular/core/testing';

describe('OrderListGridColumnDefinition', () => {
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
      providers: [OrderListGridColumnDefinition],
    });
  });

  describe('configure order list grid columns', () => {
    const cases = [
      {
        propertyName: 'id',
        expected: {
          dataField: 'number',
          name: 'number',
          allowResizing: true,
          minWidth: 100,
          allowSearch: true,
          allowSorting: true,
          sortOrder: 'desc',
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplier',
          name: 'supplier',
          allowResizing: true,
          allowSearch: true,
          allowSorting: true,
          allowFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'type',
        expected: {
          dataField: 'phaseType',
          name: 'type',
          allowResizing: true,
          allowSearch: true,
          allowSorting: true,
          allowFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'projectName',
        expected: {
          dataField: 'projectName',
          name: 'projectName',
          allowResizing: true,
          allowSearch: true,
          allowSorting: true,
          allowFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'bomName',
        expected: {
          dataField: 'bomName',
          name: 'bomName',
          allowResizing: true,
          allowSearch: true,
          allowSorting: true,
          allowFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'needByDate',
        expected: {
          dataField: 'requiredByDate',
          name: 'needByDate',
          allowResizing: true,
          dataType: 'date',
          allowSorting: true,
        },
      },
      {
        propertyName: 'lastModified',
        expected: {
          dataField: 'lastModifiedDate',
          name: 'lastModifiedDate',
          allowResizing: true,
          dataType: 'date',
          allowSorting: true,
        },
      },
      {
        propertyName: 'totalOrderAmount',
        expected: {
          dataField: 'totalCost',
          name: 'totalOrderAmount',
          allowResizing: true,
          alignment: 'right',
        },
      },
      {
        propertyName: 'totalOfItems',
        expected: {
          dataField: 'totalQuantity',
          name: 'totalOfItems',
          allowResizing: true,
          alignment: 'right',
        },
      },
      {
        propertyName: 'erpSyncStatus',
        expected: {
          dataField: 'erpSyncStatus.value',
          name: 'erpSyncStatus',
          allowResizing: true,
          allowSearch: true,
          allowSorting: true,
          allowFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status.value',
          name: 'status',
          allowResizing: true,
          allowSearch: true,
          allowSorting: true,
          allowFiltering: true,
          filterType: 'exclude',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(OrderListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('onSortingMethod', () => {
    const cases = [
      {
        value1: null,
        value2: 'SX431',
        expected: -1,
      },
      {
        value1: 'SX123',
        value2: null,
        expected: 1,
      },
      {
        value1: null,
        value2: null,
        expected: 0,
      },
      {
        value1: 'SX123',
        value2: 'SX431',
        expected: -308,
      },
      {
        value1: 'SX623',
        value2: 'SX431',
        expected: 192,
      },
      {
        value1: 'SX1234',
        value2: 'SX124',
        expected: 1110,
      },
      {
        value1: 'SX124',
        value2: 'SX1234',
        expected: -1110,
      },
      {
        value1: 'SX124',
        value2: 'SX124',
        expected: 0,
      },
    ];
    cases.forEach((testData) => {
      it(`should sort orders by PurchaseOrderNumber`, () => {
        const component = TestBed.inject(OrderListGridColumnDefinition);

        expect(component.id.sortingMethod(testData.value1, testData.value2)).toEqual(testData.expected);
      });
    });
  });
});
