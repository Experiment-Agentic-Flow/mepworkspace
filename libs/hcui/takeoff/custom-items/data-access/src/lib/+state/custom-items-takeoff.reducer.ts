import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createReducer, on } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

export const CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY = 'customItemsTakeoff';

export interface CustomItemsTakeoffState {
  selectedCustomItem: EstimateLineItem | undefined;
}

export const initialState: CustomItemsTakeoffState = {
  selectedCustomItem: undefined,
};

export interface CustomItemsTakeoffPartialState {
  readonly [CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY]: CustomItemsTakeoffState;
}

export const customItemsTakeoffReducer = createReducer(
  initialState,
  on(CustomItemsTakeoffAction.customItemSelected, (state, action) => ({
    ...state,
    selectedCustomItem: action.content,
  }))
);
