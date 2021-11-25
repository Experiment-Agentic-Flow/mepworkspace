import { createAction, props } from '@ngrx/store';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

export enum DistributorPricingActionTypes {
  SelectDistributors = '[DistributorPricing] Select Distributors'
}

export const selectDistributors = createAction(
  DistributorPricingActionTypes.SelectDistributors,
  props<{ payload: Distributor[] }>()
);