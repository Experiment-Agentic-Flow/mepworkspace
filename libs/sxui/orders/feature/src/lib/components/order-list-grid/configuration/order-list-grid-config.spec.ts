import { TestBed } from '@angular/core/testing';
import { OrderListGridColumnDefinition } from './order-list-grid-column-definition';
import { MockService } from 'ng-mocks';
import { OrderListGridConfig } from './order-list-grid-config';
import { TranslocoTestingModule } from '@ngneat/transloco';
describe('OrderListGridConfig', () => {
  beforeEach(() => {
    const orderListGridColumnDefinition = MockService(OrderListGridColumnDefinition, {
      id: {
        dataField: 'id'
      },
      supplier: {
        dataField: 'supplier'
      },
      type: {
        dataField: 'phaseType'
      },
      projectName: {
        dataField: 'projectName'
      },
      bomName: {
        dataField: 'bomName'
      },
      needByDate: {
        dataField: 'needByDate'
      },
      lastModified: {
        dataField: 'lastModified'
      },
      totalOrderAmount: {
        dataField: 'totalOrderAmount'
      },
      totalOfItems: {
        dataField: 'totalOfItems'
      },
      erpSyncStatus: {
        dataField: 'erpSyncStatus'
      },
      status: {
        dataField: 'status'
      }
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        OrderListGridConfig,
        { provide: OrderListGridColumnDefinition, useFactory: () => orderListGridColumnDefinition },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    });
  });

  it('should provide right columns to the order list grid and right setup for pagination and searchPanel', () => {
    const dataFields = [
      'id',
      'supplier',
      'phaseType',
      'projectName',
      'bomName',
      'needByDate',
      'lastModified',
      'totalOrderAmount',
      'totalOfItems',
      'erpSyncStatus',
      'status'
    ];
    const allowedPageSizes: number[] = [25, 50, 100];

    const config = TestBed.inject(OrderListGridConfig);
    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });

    expect(options.paging.enabled).toEqual(true);
    expect(options.paging.pageIndex).toEqual(0);
    expect(options.paging.pageSize).toEqual(allowedPageSizes[0]);

    expect(options.pager.allowedPageSizes).toEqual(allowedPageSizes);
    expect(options.pager.showPageSizeSelector).toEqual(true);
    expect(options.pager.visible).toEqual(true);

    expect(options.searchPanel.visible).toEqual(true);
    expect(options.searchPanel.width).toEqual(265);
    expect(options.searchPanel.placeholder).toEqual('en.orders.search');
  });
});
