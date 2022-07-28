import { createReducer, Action } from '@ngrx/store';

export const AUTOMATIC_FITTINGS_FEATURE_KEY = 'automaticFittings';

export interface AutomaticFittingsState {
}

export interface AutomaticFittingsPartialState {
  readonly [AUTOMATIC_FITTINGS_FEATURE_KEY]: AutomaticFittingsState;
}

export const initialState: AutomaticFittingsState = {
}

const automaticFittingsReducer = createReducer(
  initialState,
);

export function reducer(state: AutomaticFittingsState | undefined, action: Action) {
  return automaticFittingsReducer(state, action);
}
