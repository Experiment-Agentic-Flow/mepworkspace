import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_PRICING_FEATURE_KEY = 'distributorPricing';

export interface DistributorPricingState {
  correlationId: string;
  selectedDistributors: Distributor[];
  isApplyingPrices: boolean;
}

export interface DistributorPricingPartialState {
  readonly [DISTRIBUTOR_PRICING_FEATURE_KEY]: DistributorPricingState;
}

export const initialState: DistributorPricingState = {
  correlationId: undefined,
  selectedDistributors: [],
  isApplyingPrices: false
};

const reducer = createReducer(
  initialState,
  on(DistributorPricingActions.publishPricingItems, (state, action) => ({
    ...state,
    correlationId: undefined,
  })),
  on(DistributorPricingActions.publishPricingItemsSuccess, (state, action) => ({
    ...state,
    correlationId: action.payload,
  })),
  on(DistributorPricingActions.publishDistributors, (state, action) => ({
    ...state,
    selectedDistributors: action.payload,
  })),
  on(DistributorPricingActions.pricingRequestCompleted, DistributorPricingActions.pricingRequestCancelled, (state, _) => ({
    ...initialState
  })),
  on(DistributorPricingActions.applyPricingSelections, (state, _) => ({
    ...state,
    isApplyingPrices: true,
  })),
  on(DistributorPricingActions.applyPricingSelectionsSuccess, (state, _) => ({
    ...state,
    isApplyingPrices: false,
  })),
);

export function distributorPricingReducer(state: DistributorPricingState | undefined, action: Action) {
  return reducer(state, action);
}
