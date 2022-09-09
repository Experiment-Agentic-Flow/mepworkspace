import { TestBed } from '@angular/core/testing';
import { OrderListGridColumnDefinition } from './order-list-grid-column-definition';
import { MockService } from 'ng-mocks';
import { OrderListGridConfig } from './order-list-grid-config';
describe('OrderListGridConfig', () => {
  beforeEach(() => {
    const orderListGridColumnDefinition = MockService(OrderListGridColumnDefinition, {
      po: {
        dataField: 'po'
      },
      supplier: {
        dataField: 'supplier'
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
      status: {
        dataField: 'status'
      }
    });

    TestBed.configureTestingModule({
      providers: [
        OrderListGridConfig,
        { provide: OrderListGridColumnDefinition, useFactory: () => orderListGridColumnDefinition }
      ]
    });
  });

  it('should provide right columns to the order list grid and right setup for pagination', () => {
    const dataFields = [
      'po',
      'supplier',
      'projectName',
      'bomName',
      'needByDate',
      'lastModified',
      'totalOrderAmount',
      'totalOfItems',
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
  });
});
