import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract purchaseOrders$: Observable<PurchaseOrder[]>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract currencySymbol$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
}
