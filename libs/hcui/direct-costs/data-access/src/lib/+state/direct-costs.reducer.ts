import { Action, createReducer, on } from '@ngrx/store';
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

export const directCostsReducer = createReducer(
  initialState,
  on(DirectCostsActions.togglePanel, (state, action) => ({
    ...state,
    isPanelOpened: action.opened,
  }))
);

export function reducer(state: DirectCostsState | undefined, action: Action) {
  return directCostsReducer(state, action);
}
