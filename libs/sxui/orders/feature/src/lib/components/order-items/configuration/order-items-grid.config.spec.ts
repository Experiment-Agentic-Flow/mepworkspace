import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { OrderItemsGridConfig } from './order-items-grid.config';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definition';

describe('OrderItemsGridConfig', () => {
  beforeEach(() => {
    const orderGridColumnDefinitions = MockService(OrderItemsGridColumnDefinitions, {
      id: {
        dataField: 'id',
      },
      componentName: {
        dataField: 'componentName',
      },
      totalPrice: {
        dataField: 'totalPrice',
      },
      supplierPrice: {
        dataField: 'supplierPrice',
      },
      size: {
        dataField: 'size',
      },
      costCode: {
        dataField: 'costCode',
      },
      quantity: {
        dataField: 'quantity',
      },
      supplierQuantity: {
        dataField: 'supplierQuantity',
      },
      resolution: {
        dataField: 'resolution',
      },
      uomQuantity: {
        dataField: 'uomQuantity',
      },
      unitPrice: {
        dataField: 'unitPrice',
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
    const dataFields = [
      'id',
      'componentName',
      'size',
      'costCode',
      'quantity',
      'uomQuantity',
      'unitPrice',
      'totalPrice',
      'supplierPrice',
      'supplierQuantity',
      'resolution',
    ];
    const config = TestBed.inject(OrderItemsGridConfig);
    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });
  });
});
