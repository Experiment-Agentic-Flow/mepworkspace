import { TranslocoService } from '@ngneat/transloco';
import { OrderListGridColumnDefinition } from './order-list-grid-column-definition';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';

describe('OrderListGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers:[
        OrderListGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    });
  });

  describe('configure order list grid columns', () => {
    const cases = [
      {
        propertyName: 'po',
        expectec: {
          dataField: 'purchaseOrderNo',
          name: 'po',
          sortOrder: 'asc',
          allowResizing: true,
          minWidth: 50,
          allowSearch: true
        }
      },
      {
        propertyName: 'supplier',
        expectec: {
          dataField: 'supplierName',
          name: 'supplier',
          allowResizing: true,
          allowSearch: true
        }
      },
      {
        propertyName: 'projectName',
        expectec: {
          dataField: 'projectName',
          name: 'projectName',
          allowResizing: true,
          allowSearch: true
        }
      },
      {
        propertyName: 'bomName',
        expectec: {
          dataField: 'bomName',
          name: 'bomName',
          allowResizing: true,
          allowSearch: true
        }
      },
      {
        propertyName: 'needByDate',
        expectec: {
          dataField: 'requiredByDate',
          name: 'needByDate',
          allowResizing: true,
          dataType: 'date'
        }
      },
      {
        propertyName: 'lastModified',
        expectec: {
          dataField: 'lastModified',
          name: 'lastModified',
          allowResizing: true,
          dataType: 'date'
        }
      },
      {
        propertyName: 'totalOrderAmount',
        expectec: {
          dataField: 'totalOrderCost',
          name: 'totalOrderAmount',
          allowResizing: true
        }
      },
      {
        propertyName: 'totalOfItems',
        expectec: {
          dataField: 'totalOrderQuantity',
          name: 'totalOfItems',
          allowResizing: true
        }
      },
      {
        propertyName: 'status',
        expectec: {
          dataField: 'status',
          name: 'status',
          allowResizing: true,
          allowSearch: true
        }
      }
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(OrderListGridColumnDefinition);

        Object.keys(testData.expectec).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expectec[key]);
        });
      })
    });
  });
});
