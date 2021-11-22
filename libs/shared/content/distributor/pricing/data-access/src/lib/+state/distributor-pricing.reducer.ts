import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_PRICING_FEATURE_KEY = 'distributorPricing';

export interface DistributorPricingState {
  selectedDistributors: Distributor[];
  correlationId: string;
}

export interface DistributorPricingPartialState {
  readonly [DISTRIBUTOR_PRICING_FEATURE_KEY]: DistributorPricingState;
}

export const initialState: DistributorPricingState = {
  selectedDistributors: [],
  correlationId: undefined,
};

const reducer = createReducer(
  initialState,
  on(DistributorPricingActions.selectDistributors, (state, action) => ({
    ...initialState,
    selectedDistributors: [...action.payload],
  })),
  on(DistributorPricingActions.publishPricingItems, (state, action) => ({
    ...initialState,
    correlationId: undefined,
  })),
  on(DistributorPricingActions.publishPricingItemsSuccess, (state, action) => ({
    ...initialState,
    correlationId: action.payload,
  }))
);

export function distributorPricingReducer(state: DistributorPricingState | undefined, action: Action) {
  return reducer(state, action);
}
