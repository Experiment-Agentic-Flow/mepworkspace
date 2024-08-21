import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
  typicalItemExists: boolean;
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
  typicalItemExists: false
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.createTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: true,
  })),
  on(TypicalsActions.resetTypicalCreated, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: false,
  })),
  on(TypicalsActions.typicalsExists, (state, action) => ({
    ...state,
    typicalItemExists: action.response,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
