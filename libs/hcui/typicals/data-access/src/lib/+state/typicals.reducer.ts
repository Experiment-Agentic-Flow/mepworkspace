import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
  isTypicalSuccessfullyUpdated: boolean;
  isExistingTypical: boolean;
  isErrorOnTypicalCreation: boolean;
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
  isTypicalSuccessfullyUpdated: false,
  isExistingTypical: undefined,
  isErrorOnTypicalCreation: undefined,
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.createTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: true,
    isExistingTypical: undefined,
  })),
  on(TypicalsActions.createTypicalError, (state) => ({
    ...state,
    isErrorOnTypicalCreation: true,
  })),
  on(TypicalsActions.resetTypicalCreated, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: false,
    isTypicalSuccessfullyUpdated: false,
  })),
  on(TypicalsActions.checkIsExistingTypical, (state) => ({
    ...state,
    isExistingTypical: undefined,
  })),
  on(TypicalsActions.isExistingTypical, (state, action) => ({
    ...state,
    isExistingTypical: action.typicalItemExists,
  })),
  on(TypicalsActions.editTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyUpdated: true,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
