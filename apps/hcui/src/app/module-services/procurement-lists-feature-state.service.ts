import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/hcui/procurement-lists/feature';
import { PurchaseOrder, PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';

@Injectable({ providedIn: 'root' })
export class ProcurementListsFeatureStateService extends StateService {
  purchaseOrders$: Observable<PurchaseOrder[]>;

  constructor(private purchaseOrdersFacade: PurchaseOrdersFacade) {
    super();
    this.purchaseOrders$ = purchaseOrdersFacade.purchaseOrders$;
  }
}
