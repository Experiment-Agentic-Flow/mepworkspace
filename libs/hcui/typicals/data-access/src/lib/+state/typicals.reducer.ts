import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const WBS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  test: string;
}

export interface TypicalsPartialState {
  readonly [WBS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  test: '',
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.savedTypicalSuccess, (state) => ({
    ...state,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
