import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { OrderItemsGridConfig } from './order-items-grid.config';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definitions';

describe('OrderItemsGridConfig', () => {
  beforeEach(() => {
    const orderGridColumnDefinitions = MockService(OrderItemsGridColumnDefinitions, {
      orderItemId: {
        dataField: 'orderItemId',
      },
      orderItemDescription: {
        dataField: 'orderItemDescription',
      },
      orderItemPrice: {
        dataField: 'orderItemPrice',
      },
      orderItemSize: {
        dataField: 'orderItemSize',
      },
      orderItemQty: {
        dataField: 'orderItemQty',
      },
    });

    TestBed.configureTestingModule({
      providers: [
        OrderItemsGridConfig,
        { provide: OrderItemsGridColumnDefinitions, useFactory: () => orderGridColumnDefinitions },
      ],
    });
  });

  it('should provide right columns to the bom grid', () => {
    const dataFields = ['orderItemId', 'orderItemDescription', 'orderItemSize', 'orderItemPrice', 'orderItemQty'];
    const config = TestBed.inject(OrderItemsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
