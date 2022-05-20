import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definitions';

@Injectable()
export class OrderItemGridConfig {
  private options: MEPGridOptions;

  constructor(private columnDefinitions: OrderItemsGridColumnDefinitions) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => this.options;

  private getGridColumns() {
    return [
      this.columnDefinitions.orderItemId,
      this.columnDefinitions.orderItemDescription,
      this.columnDefinitions.orderItemSize,
      this.columnDefinitions.orderItemPrice,
      this.columnDefinitions.orderItemQty,
    ];
  }
}
