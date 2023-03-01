import { Action, on, createReducer } from '@ngrx/store';
import * as hvacSpecificationsActions from './hvac-specifications.actions';

export const HVAC_SPECIFICATIONS_FEATURE_KEY = 'hvac-specifications';

export interface HvacSpecificationsPartialState {
  readonly [HVAC_SPECIFICATIONS_FEATURE_KEY]: HvacSpecificationsState;
}

export interface HvacSpecificationsState {
  selectedShopId: string;
}

export const initialState: HvacSpecificationsState = {
  selectedShopId: null
};

export const hvacSpecificationsReducer = createReducer(
  initialState,
  on(hvacSpecificationsActions.shopSelectedSuccess, (state, updatedValue) => ({
    ...state,
    selectedShopId: updatedValue.selectedShopId
  }))
);

export function reducer(state: HvacSpecificationsState | undefined, action: Action) {
  return hvacSpecificationsReducer(state, action);
}
