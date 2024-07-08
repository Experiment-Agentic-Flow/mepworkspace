import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  saveTypical: boolean;
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  saveTypical: false,
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.saveTypicalSuccess, (state) => ({
    ...state,
    saveTypical: true,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
