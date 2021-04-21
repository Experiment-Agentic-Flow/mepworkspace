import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract purchaseOrders$: Observable<PurchaseOrder[]>;
}
