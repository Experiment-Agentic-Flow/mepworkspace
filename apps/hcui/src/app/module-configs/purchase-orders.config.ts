import { environment } from '../../environments/environment';
import { PurchaseOrdersConfig } from '@hcworkspace/hcui/purchase-orders/data-access'

export const purchaseOrdersConfig: PurchaseOrdersConfig = {
  purchaseOrdersURI: environment.purchaseOrderURI
};
