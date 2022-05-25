import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { OrderItemGridConfig } from './order-item-grid.config';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definitions';

describe('OrderItemGridConfig', () => {
  beforeEach(() => {
    const orderGridColumnDefinitions = MockService(OrderItemsGridColumnDefinitions, {
      id: {
        dataField: 'id',
      },
      itemDescription: {
        dataField: 'itemDescription',
      },
      price: {
        dataField: 'price',
      },
      size: {
        dataField: 'size',
      },
      quantity: {
        dataField: 'quantity',
      },
    });

    TestBed.configureTestingModule({
      providers: [
        OrderItemGridConfig,
        { provide: OrderItemsGridColumnDefinitions, useFactory: () => orderGridColumnDefinitions },
      ],
    });
  });

  it('should provide right columns to the bom grid', () => {
    const dataFields = ['id', 'itemDescription', 'size', 'price', 'quantity'];
    const config = TestBed.inject(OrderItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
