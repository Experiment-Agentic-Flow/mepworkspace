import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
  isExistingTypical: boolean;
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
  isExistingTypical: undefined
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.createTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: true,
    isExistingTypical: undefined
  })),
  on(TypicalsActions.resetTypicalCreated, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: false,
  })),
  on(TypicalsActions.checkIsExistingTypical, (state) => ({
    ...state,
    isExistingTypical: undefined
  })),
  on(TypicalsActions.isExistingTypical, (state, action) => ({
    ...state,
    isExistingTypical: action.typicalItemExists,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
