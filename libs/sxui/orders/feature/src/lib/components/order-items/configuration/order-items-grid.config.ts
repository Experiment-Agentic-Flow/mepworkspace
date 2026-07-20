import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definition';

@Injectable()
export class OrderItemsGridConfig {
  constructor(public columnDefinitions: OrderItemsGridColumnDefinitions) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.id,
      this.columnDefinitions.componentName,
      this.columnDefinitions.size,
      this.columnDefinitions.costCode,
      this.columnDefinitions.quantity,
      this.columnDefinitions.uomQuantity,
      this.columnDefinitions.unitPrice,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.supplierPrice,
      this.columnDefinitions.supplierQuantity,
      this.columnDefinitions.resolution,
    ];
  }
}
