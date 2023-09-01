import { createReducer, on, Action } from '@ngrx/store';

import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

export const DISTRIBUTOR_PRICING_FEATURE_KEY = 'distributorPricing';

export interface DistributorPricingState {
  pricingRequestId: string;
  selectedDistributors: Distributor[];
  isApplyingPrices: boolean;
  dispalyAlternatesItems: boolean;
}

export interface DistributorPricingPartialState {
  readonly [DISTRIBUTOR_PRICING_FEATURE_KEY]: DistributorPricingState;
}

export const initialState: DistributorPricingState = {
  pricingRequestId: undefined,
  selectedDistributors: [],
  isApplyingPrices: false,
  dispalyAlternatesItems: false
};

const reducer = createReducer(
  initialState,
  on(DistributorPricingActions.publishPricingItems, (state, action) => ({
    ...state,
    pricingRequestId: undefined,
  })),
  on(DistributorPricingActions.publishPricingItemsSuccess, (state, action) => ({
    ...state,
    pricingRequestId: action.payload,
  })),
  on(DistributorPricingActions.publishDistributors, (state, action) => ({
    ...state,
    selectedDistributors: action.distributors,
  })),
  on(DistributorPricingActions.pricingRequestCompleted, DistributorPricingActions.pricingRequestCancelled, () => ({
    ...initialState,
  })),
  on(DistributorPricingActions.applyPricingSelections, (state, _) => ({
    ...state,
    isApplyingPrices: true,
  })),
  on(DistributorPricingActions.displatAlternatesItems, (state, action) => ({
    ...state,
    dispalyAlternatesItems: action.dispalyItems
  }))
);

export function distributorPricingReducer(state: DistributorPricingState | undefined, action: Action) {
  return reducer(state, action);
}
