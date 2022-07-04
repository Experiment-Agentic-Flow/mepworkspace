import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definitions';

@Injectable()
export class OrderItemsGridConfig {
  constructor(private columnDefinitions: OrderItemsGridColumnDefinitions) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.id,
      this.columnDefinitions.description,
      this.columnDefinitions.size,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.quantity,
    ];
  }
}
