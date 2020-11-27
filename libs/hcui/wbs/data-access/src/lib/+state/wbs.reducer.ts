import { Action, createReducer, on } from '@ngrx/store';

export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  configuration: any;
  isForestCreated: boolean;
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  configuration: null,
  isForestCreated: false
};

export const reducer = createReducer(initialState);
