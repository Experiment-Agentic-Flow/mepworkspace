import * as DirectCostsActions from './direct-costs.actions';

export const DIRECT_COSTS_FEATURE_KEY = 'directCosts';

export interface DirectCostsState {
  isPanelOpened: boolean;
}

export interface DirectCostsPartialState {
  readonly [DIRECT_COSTS_FEATURE_KEY]: DirectCostsState;
}

export const initialState: DirectCostsState = {
  isPanelOpened: false,
};

export function estimatesTakeoffReducer(
  state: DirectCostsState = initialState,
  action: DirectCostsActions.DirectCostsActionsUnion
): DirectCostsState {
  switch (action.type) {
    case DirectCostsActions.togglePanel.type: {
      state = {
        ...state,
        isPanelOpened: action.opened,
      };
      break;
    }
  }
  return state;
}
