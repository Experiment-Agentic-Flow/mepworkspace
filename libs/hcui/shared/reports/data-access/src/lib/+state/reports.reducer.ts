import { Action, createReducer } from '@ngrx/store';

export const REPORTS_FEATURE_KEY = 'reports';

export interface ReportsState {
}

export interface ReportsPartialState {
  readonly [REPORTS_FEATURE_KEY]: ReportsState;
}

export const initialState: ReportsState = {
};

const reducer = createReducer(
  initialState,
);

export function reportsReducer(state: ReportsState | undefined, action: Action) {
  return reducer(state, action);
}
