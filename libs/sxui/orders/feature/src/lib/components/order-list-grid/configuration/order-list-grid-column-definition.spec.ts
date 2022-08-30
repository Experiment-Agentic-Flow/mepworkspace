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
          allowResizing: true,
          minWidth: 50
        }
      },
      {
        propertyName: 'supplier',
        expectec: {
          dataField: 'supplier',
          name: 'supplier',
          allowResizing: true
        }
      },
      {
        propertyName: 'projectName',
        expectec: {
          dataField: 'projectName',
          name: 'projectName',
          allowResizing: true
        }
      },
      {
        propertyName: 'bomName',
        expectec: {
          dataField: 'bomName',
          name: 'bomName',
          allowResizing: true
        }
      },
      {
        propertyName: 'needByDate',
        expectec: {
          dataField: 'needByDate',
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
          dataField: 'totalOrderAmount',
          name: 'totalOrderAmount',
          allowResizing: true
        }
      },
      {
        propertyName: 'totalOfItems',
        expectec: {
          dataField: 'totalOfItems',
          name: 'totalOfItems',
          allowResizing: true
        }
      },
      {
        propertyName: 'status',
        expectec: {
          dataField: 'status',
          name: 'status',
          allowResizing: true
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
