import { createAction, props } from '@ngrx/store';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

export enum DistributorPricingActionTypes {
  SelectDistributors = '[DistributorPricing] Select Distributors',
  PublishPricingItems = '[DistributorPricing] Publish Pricing Items',
  PublishPricingItemsSuccess = '[DistributorPricing] Publish Pricing Items Success',
  PublishPricingItemsFailure = '[DistributorPricing] Publish Pricing Items Failure',
  SubmitPriceSearchRequest = '[DistributorManagement] Submit Price Search Request',
  SubmitPriceSearchRequestSuccess = '[DistributorManagement] Submit Price Search Request Success',
  SubmitPriceSearchRequestFailure = '[DistributorManagement] Submit Price Search Request Failure',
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

export const submitPriceSearchRequest = createAction(
  DistributorPricingActionTypes.SubmitPriceSearchRequest,
  props<{ payload: { correlationId: string, distributors: Distributor[] } }>()
);

export const submitPriceSearchRequestSuccess = createAction(
  DistributorPricingActionTypes.SubmitPriceSearchRequestSuccess
);

export const submitPriceSearchRequestFailure = createAction(
  DistributorPricingActionTypes.SubmitPriceSearchRequestFailure
);
