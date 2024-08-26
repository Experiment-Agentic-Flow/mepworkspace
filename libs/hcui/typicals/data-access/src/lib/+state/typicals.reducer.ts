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
  typicalItemExists: undefined
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.createTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: true,
    typicalItemExists: undefined
  })),
  on(TypicalsActions.resetTypicalCreated, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: false,
  })),
  on(TypicalsActions.checkTypicalsItemExists, (state) => ({
    ...state,
    typicalItemExists: undefined
  })),
  on(TypicalsActions.typicalsExists, (state, action) => ({
    ...state,
    typicalItemExists: action.typicalItemExists,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
