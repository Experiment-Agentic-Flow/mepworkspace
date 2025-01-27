import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { TypicalDefinition } from '@hcworkspace/hcui/typicals/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
  isTypicalSuccessfullyUpdated: boolean;
  itemsSuccesfullyAddedToTypical: boolean;
  isExistingTypical: boolean;
  typicalDefinition: TypicalDefinition;
  isErrorOnTypical: boolean;
  //itemsList: EstimateLineItem[];
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
  isTypicalSuccessfullyUpdated: false,
  itemsSuccesfullyAddedToTypical: false,
  isExistingTypical: undefined,
  typicalDefinition: undefined,
  isErrorOnTypical: undefined,
  //items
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
    itemsSuccesfullyAddedToTypical: false,
    typicalDefinition: undefined,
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
    isExistingTypical: undefined,
  })),
  on(TypicalsActions.getTypicalDefinitionSuccess, (state, action) => ({
    ...state,
    typicalDefinition: action.response,
    isExistingTypical: undefined,
  })),
  on(TypicalsActions.addItemsToTypical, (state) => ({
    ...state,
    itemsSuccesfullyAddedToTypical: undefined,
  })),
  on(TypicalsActions.addItemsToTypicalSuccess, (state) => ({
    ...state,
    itemsSuccesfullyAddedToTypical: true,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
