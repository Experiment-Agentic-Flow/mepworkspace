import { Injectable } from '@angular/core';
import { OrderLineModel } from '@hcworkspace/sxui/procurement-projects/model';

@Injectable()
export class BomOrderCalculationService {
  calculateOrderedQuantity(orders: OrderLineModel[]) {
    if (orders?.length > 0) {
      return orders.map((order) => order.quantity).reduce((q1, q2) => q1 + q2);
    }

    return 0;
  }

  calculateOutstandingQuantity(requiredQuantity: number, orders: OrderLineModel[]) {
    const outstandingQuantity = requiredQuantity - this.calculateOrderedQuantity(orders);
    return outstandingQuantity > 0 ? outstandingQuantity : 0;
  }
}
