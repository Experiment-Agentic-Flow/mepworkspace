import { Observable } from 'rxjs';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';

export abstract class StateService {
  abstract applicationName: string;

  abstract orderIds$: Observable<string[]>;
  abstract license$: Observable<any>;
  abstract userId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract myDistributors$: Observable<MyDistributor[]>;
  abstract isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  abstract isPublishItemsForDistributorPricingFailure$: Observable<any>;
  abstract isCreateOrdersSuccess$: Observable<any>;
  abstract isCreateOrdersFailure$: Observable<any>;
  abstract isDigitalOrdersEnabled$: Observable<boolean>;

  abstract loadMyDistributors();
  abstract publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItem: PricingItem[]);
  abstract createOrders(createOrdersRequest: CreateOrdersRequest);
}
