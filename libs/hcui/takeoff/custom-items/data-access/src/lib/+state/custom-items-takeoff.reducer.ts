import { createReducer, on } from '@ngrx/store';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

export const CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY = 'customItemsTakeoff';

export interface CustomItemsTakeoffState {
  contentCatalog: string;
  measureType: ItemMeasureType;
  contentSize: string;
}

export const initialState: CustomItemsTakeoffState = {
  contentCatalog: undefined,
  measureType: undefined,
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
    measureType: action.content.measureType,
    contentSize: action.content.sizeString,
  }))
);
