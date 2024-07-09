import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  createTypical: boolean;
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  createTypical: false,
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.typicalCreateSuccess, (state) => ({
    ...state,
    createTypical: true,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
