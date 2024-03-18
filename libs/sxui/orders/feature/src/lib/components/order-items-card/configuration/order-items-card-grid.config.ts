import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsCardGridColumnDefinitions } from './order-items-card-grid-column-definition';

@Injectable()
export class OrderItemsCardGridConfig {
  constructor(public columnDefinitions: OrderItemsCardGridColumnDefinitions) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.manufacturerName,
      this.columnDefinitions.partNumber,
      this.columnDefinitions.componentName,
      this.columnDefinitions.size,
      this.columnDefinitions.costCode,
      this.columnDefinitions.quantity,
      this.columnDefinitions.uomQuantity,
      this.columnDefinitions.unitPrice,
      this.columnDefinitions.totalPrice,
    ];
  }
}
