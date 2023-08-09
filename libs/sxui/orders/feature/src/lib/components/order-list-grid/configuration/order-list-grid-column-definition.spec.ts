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
          dataField: 'number',
          name: 'number',
          allowResizing: true,
          minWidth: 100,
          allowSearch: true,
          allowSorting:true
        }
      },
      {
        propertyName: 'supplier',
        expectec: {
          dataField: 'supplier',
          name: 'supplier',
          allowResizing: true,
          allowSearch: true,
          allowSorting:true,
          allowFiltering:true
        }
      },
      {
        propertyName: 'type',
        expectec: {
          dataField: 'phaseType',
          name: 'type',
          allowResizing: true,
          allowSearch: true,
          allowSorting:true,
          allowFiltering:true
        }
      },
      {
        propertyName: 'projectName',
        expectec: {
          dataField: 'projectName',
          name: 'projectName',
          allowResizing: true,
          allowSearch: true,
          allowSorting:true,
          allowFiltering:true
        }
      },
      {
        propertyName: 'bomName',
        expectec: {
          dataField: 'bomName',
          name: 'bomName',
          allowResizing: true,
          allowSearch: true,
          allowSorting:true,
          allowFiltering:true
        }
      },
      {
        propertyName: 'needByDate',
        expectec: {
          dataField: 'requiredByDate',
          name: 'needByDate',
          allowResizing: true,
          dataType: 'date',
          allowSorting:true
        }
      },
      {
        propertyName: 'lastModified',
        expectec: {
          dataField: 'lastModifiedDate',
          name: 'lastModifiedDate',
          allowResizing: true,
          dataType: 'date',
          allowSorting:true
        }
      },
      {
        propertyName: 'totalOrderAmount',
        expectec: {
          dataField: 'totalCost',
          name: 'totalOrderAmount',
          allowResizing: true,
          alignment: 'right'
        }
      },
      {
        propertyName: 'totalOfItems',
        expectec: {
          dataField: 'totalQuantity',
          name: 'totalOfItems',
          allowResizing: true,
          alignment: 'right'
        }
      },
      {
        propertyName: 'erpSyncStatus',
        expectec: {
          dataField: 'erpSyncStatus',
          name: 'erpSyncStatus',
          allowResizing: true,
          allowSearch: true,
          allowSorting:true,
          allowFiltering:true
        }
      },
      {
        propertyName: 'status',
        expectec: {
          dataField: 'status',
          name: 'status',
          allowResizing: true,
          allowSearch: true,
          allowSorting:true,
          allowFiltering:true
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
