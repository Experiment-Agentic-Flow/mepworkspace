import { createAction, props } from '@ngrx/store';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

export enum DistributorPricingActionTypes {
  SelectDistributors = '[DistributorPricing] Select Distributors',
  PublishPricingItems = '[DistributorPricing] Publish Pricing Items',
  PublishPricingItemsSuccess = '[DistributorPricing] Publish Pricing Items Success',
  PublishPricingItemsFailure = '[DistributorPricing] Publish Pricing Items Failure',
  PublishDistributors = '[DistributorPricing] Publish Distributors',
  PublishDistributorsSuccess = '[DistributorPricing] Publish Distributors Success',
  PublishDistributorsFailure = '[DistributorPricing] Publish Distributors Failure',
  NotifyDistributorPricingStatus = '[DistributorPricing] Notify Distributor Pricing Status',
  NotifyDistributorPricingStatusSuccess = '[DistributorPricing] Notify Distributor Pricing Status Success',
  NotifyDistributorPricingStatusFailure = '[DistributorPricing] Notify Distributor Pricing Status Failure',
}

export const selectDistributors = createAction(
  DistributorPricingActionTypes.SelectDistributors,
  props<{ payload: Distributor[] }>()
);

export const publishPricingItems = createAction(
  DistributorPricingActionTypes.PublishPricingItems,
  props<{ payload: { applicationId: string; aggregateId: string; pricingItems: PricingItem[] } }>()
);

export const publishPricingItemsSuccess = createAction(
  DistributorPricingActionTypes.PublishPricingItemsSuccess,
  props<{ payload: string }>()
);

export const publishPricingItemsFailure = createAction(DistributorPricingActionTypes.PublishPricingItemsFailure);

export const publishDistributors = createAction(
  DistributorPricingActionTypes.PublishDistributors,
  props<{ payload: Distributor[] }>()
);

export const publishDistributorsSuccess = createAction(DistributorPricingActionTypes.PublishDistributorsSuccess);

export const publishDistributorsFailure = createAction(DistributorPricingActionTypes.PublishDistributorsFailure);

export const notifyDistributorPricingStatus = createAction(
  DistributorPricingActionTypes.NotifyDistributorPricingStatus,
  props<{ payload: string }>()
);

export const notifyDistributorPricingStatusSuccess = createAction(
  DistributorPricingActionTypes.NotifyDistributorPricingStatusSuccess
);

export const notifyDistributorPricingStatusFailure = createAction(
  DistributorPricingActionTypes.NotifyDistributorPricingStatusFailure
);
