import { Injectable } from '@angular/core';

@Injectable()
export class BomOrderCalculationService {
  calculateOrderedQuantity(bomLine: any) {
    if (bomLine.orders?.length > 0) {
      return bomLine.orders.map((order) => order.quantity).reduce((q1, q2) => q1 + q2);
    }

    return 0;
  }

  calculateOutstandingQuantity(bomLine: any) {
    const outstandingQuantity = bomLine.requiredQuantity - this.calculateOrderedQuantity(bomLine);
    return outstandingQuantity > 0 ? outstandingQuantity : 0;
  }
}
