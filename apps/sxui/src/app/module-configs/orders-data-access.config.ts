import { OrdersDataAccessConfig } from '@hcworkspace/sxui/orders/data-access';
import { environment } from '../../environments/environment';

export const ordersDataAccessConfig: OrdersDataAccessConfig = {
  procurementOrderURI: environment.procurementOrderURI,
  contractorIntegrationURI: environment.contractorIntegrationURI
};
