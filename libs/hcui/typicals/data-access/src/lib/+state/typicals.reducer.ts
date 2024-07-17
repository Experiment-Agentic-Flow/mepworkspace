import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.createTypical, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: false,
  })),
  on(TypicalsActions.createTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: true,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
