import { DirectCost } from './../models/direct-cost';
import { Action, createReducer, on } from '@ngrx/store';
import * as DirectCostsActions from './direct-costs.actions';
import { TotalCost } from '../models/total-cost';

export const DIRECT_COSTS_FEATURE_KEY = 'directCosts';

export interface DirectCostsState {
  isPanelOpened: boolean;
  directCostsList: DirectCost[];
  hasLoadedDirectCosts: boolean;
  totalCost: TotalCost;
}

export interface DirectCostsPartialState {
  readonly [DIRECT_COSTS_FEATURE_KEY]: DirectCostsState;
}

export const initialState: DirectCostsState = {
  isPanelOpened: false,
  directCostsList: [],
  hasLoadedDirectCosts: false,
  totalCost: { total: null },
};

export const directCostsReducer = createReducer(
  initialState,
  on(DirectCostsActions.togglePanel, (state, action) => ({
    ...state,
    isPanelOpened: action.opened,
  })),
  on(DirectCostsActions.loadDirectCostsSuccess, (state, action) => ({
    ...state,
    directCostsList: action.payload,
    hasLoadedDirectCosts: true,
  })),
  on(DirectCostsActions.loadDirectCostsFailure, (state, action) => ({
    ...state,
    directCosts: [],
    hasLoadedDirectCosts: false,
  })),
  on(DirectCostsActions.saveDirectCostSuccess, (state, action) => {
    let updatedDirectCosts: DirectCost[];
    updatedDirectCosts = [action.payload, ...state.directCostsList];
    return {
      ...state,
      directCostsList: updatedDirectCosts,
    };
  }),
  on(DirectCostsActions.calculateTotalCostSuccess, (state, action) => ({
    ...state,
    totalCost: action.payload,
  })),
  on(DirectCostsActions.resetTotalCost, (state, _) => ({
    ...state,
    totalCost: { total: null },
  }))
);

export function reducer(state: DirectCostsState | undefined, action: Action) {
  return directCostsReducer(state, action);
}
