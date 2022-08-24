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
          dataField: 'po',
          name: 'po',
          sortOrder: 'asc',
          allowResizing: false,
          minWidth: 50
        }
      },
      {
        propertyName: 'supplier',
        expectec: {
          dataField: 'supplier',
          name: 'supplier',
          allowResizing: false
        }
      },
      {
        propertyName: 'projectName',
        expectec: {
          dataField: 'projectName',
          name: 'projectName',
          allowResizing: false
        }
      },
      {
        propertyName: 'bomName',
        expectec: {
          dataField: 'bomName',
          name: 'bomName',
          allowResizing: false
        }
      },
      {
        propertyName: 'needByDate',
        expectec: {
          dataField: 'needByDate',
          name: 'needByDate',
          allowResizing: false,
          dataType: 'date'
        }
      },
      {
        propertyName: 'lastModified',
        expectec: {
          dataField: 'lastModified',
          name: 'lastModified',
          allowResizing: false,
          dataType: 'date'
        }
      },
      {
        propertyName: 'totalOrderAmount',
        expectec: {
          dataField: 'totalOrderAmount',
          name: 'totalOrderAmount',
          allowResizing: false
        }
      },
      {
        propertyName: 'totalOfItems',
        expectec: {
          dataField: 'totalOfItems',
          name: 'totalOfItems',
          allowResizing: false
        }
      },
      {
        propertyName: 'status',
        expectec: {
          dataField: 'status',
          name: 'status',
          allowResizing: false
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
