import { Observable } from 'rxjs';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

export abstract class StateService {
  abstract license$: Observable<any>;
  abstract userId$: Observable<string>;
  abstract myDistributors$: Observable<MyDistributor[]>;
  abstract isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  abstract isPublishItemsForDistributorPricingFailure$: Observable<any>;

  abstract loadMyDistributors();
  abstract publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItem: PricingItem[]);
}
