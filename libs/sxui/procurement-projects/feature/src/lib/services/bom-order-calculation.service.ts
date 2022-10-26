import { Injectable } from '@angular/core';
import { BomLineModel } from '@hcworkspace/sxui/procurement-projects/model';

@Injectable()
export class BomOrderCalculationService {
  calculateOrderedQuantity(bomLine: BomLineModel) {
    if (bomLine.orders?.length > 0) {
      return bomLine.orders.map((order) => order.quantity).reduce((q1, q2) => q1 + q2);
    }

    return 0;
  }

  calculateOutstandingQuantity(bomLine: BomLineModel) {
    const outstandingQuantity = bomLine.requiredQuantity - this.calculateOrderedQuantity(bomLine);
    return outstandingQuantity > 0 ? outstandingQuantity : 0;
  }
}
