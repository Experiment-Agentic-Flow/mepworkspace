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
  PricingRequestCancelled = '[DistributorPricing] Pricing Request Cancelled',
  PricingRequestCompleted = '[DistributorPricing] Pricing Request Completed',
  ApplyPricingSelections = '[DistributorPricing] Apply Pricing Selections',
  ApplyPricingSelectionsSuccess = '[DistributorPricing] Apply Pricing Selections Success',
  SelectLowestPrice = '[DistributorPricing] Select Lowest Price',
  SelectLowestPriceSuccess = '[DistributorPricing] Select Lowest Price Success',
  DisplayAlternatesItems = '[DistributorPricing] Display Alternates Items'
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
  props<{ distributors: Distributor[]; acceptMockAlternates: boolean }>()
);

export const publishDistributorsSuccess = createAction(DistributorPricingActionTypes.PublishDistributorsSuccess);

export const publishDistributorsFailure = createAction(DistributorPricingActionTypes.PublishDistributorsFailure);

export const pricingRequestCompleted = createAction(DistributorPricingActionTypes.PricingRequestCompleted);

export const pricingRequestCancelled = createAction(DistributorPricingActionTypes.PricingRequestCancelled);

export const applyPricingSelections = createAction(DistributorPricingActionTypes.ApplyPricingSelections);

export const applyPricingSelectionsSuccess = createAction(DistributorPricingActionTypes.ApplyPricingSelectionsSuccess);

export const selectLowestPrice = createAction(DistributorPricingActionTypes.SelectLowestPrice);

export const selectLowestPriceSuccess = createAction(
  DistributorPricingActionTypes.SelectLowestPriceSuccess,
  props<{ payload: number }>()
);

export const displayAlternatesItems = createAction(
  DistributorPricingActionTypes.DisplayAlternatesItems,
  props<{ displayItems: boolean }>()
);
