import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TypicalDefinition } from '@hcworkspace/hcui/typicals/model';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
  isTypicalSuccessfullyUpdated: boolean;
  isExistingTypical: boolean;
  typicalResponse: TypicalDefinition;
  isErrorOnTypical: boolean;
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
  isTypicalSuccessfullyUpdated: false,
  isExistingTypical: undefined,
  typicalResponse: undefined,
  isErrorOnTypical: undefined,
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.createTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: true,
    isExistingTypical: undefined,
  })),
  on(TypicalsActions.typicalError, (state) => ({
    ...state,
    isErrorOnTypical: true,
    isExistingTypical: undefined,
  })),
  on(TypicalsActions.resetTypical, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: false,
    isTypicalSuccessfullyUpdated: false,
    typicalResponse: undefined,
    isErrorOnTypical: false,
    isExistingTypical: undefined,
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
    isExistingTypical: undefined
  })),
  on(TypicalsActions.getTypicalLineItemsSuccess, (state, action) => ({
    ...state,
    typicalResponse: action.response,
    isExistingTypical: undefined,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
