import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
  isTypicalSuccessfullyUpdated: boolean;
  isExistingTypical: boolean;
  typicalLineItems: EstimateLineItem[];
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
  isTypicalSuccessfullyUpdated: false,
  isExistingTypical: undefined,
  typicalLineItems: []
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
    isTypicalSuccessfullyUpdated: false
  })),
  on(TypicalsActions.checkIsExistingTypical, (state) => ({
    ...state,
    isExistingTypical: undefined
  })),
  on(TypicalsActions.isExistingTypical, (state, action) => ({
    ...state,
    isExistingTypical: action.typicalItemExists,
  })),
  on(TypicalsActions.editTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyUpdated: true
  })),
  on(TypicalsActions.getTypicalLineItemsSuccess, (state, action) => ({
    ...state,
    typicalLineItems: action.response.items
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
