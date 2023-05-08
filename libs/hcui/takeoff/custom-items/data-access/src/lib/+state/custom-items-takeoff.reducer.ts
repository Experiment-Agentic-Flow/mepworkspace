import { createReducer, on } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

export const CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY = 'customItemsTakeoff';

export interface CustomItemsTakeoffState {
  contentCatalog: string;
  contentSize: string;
}

export const initialState: CustomItemsTakeoffState = {
  contentCatalog: undefined,
  contentSize: undefined,
};

export interface CustomItemsTakeoffPartialState {
  readonly [CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY]: CustomItemsTakeoffState;
}

export const customItemsTakeoffReducer = createReducer(
  initialState,
  on(CustomItemsTakeoffAction.contentSelected, (state, action) => ({
    ...state,
    contentCatalog: action.content.catalog,
    contentSize: action.content.sizeString,
  }))
);
