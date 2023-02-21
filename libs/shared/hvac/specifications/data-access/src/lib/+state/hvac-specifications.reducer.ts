import { Action, on, createReducer } from '@ngrx/store';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model';
import * as hvacSpecificationsActions from './hvac-specifications.actions';

export const HVAC_SPECIFICATIONS_FEATURE_KEY = 'hvac-specifications';

export interface HvacSpecificationsPartialState {
  readonly [HVAC_SPECIFICATIONS_FEATURE_KEY]: HvacSpecificationsState;
}

export interface HvacSpecificationsState {
  selectedShopId: string;
  shops: Shop[];
}

export const initialState: HvacSpecificationsState = {
  selectedShopId: null,
  shops: null
};

export const hvacSpecificationsReducer = createReducer(
  initialState,
  on(hvacSpecificationsActions.shopSelectedSuccess, (state, action) => ({
    ...state,
    selectedShopId: action.selectedShopId + ' Shop Id',
    shops: action.shops,
  }))
);

export function reducer(state: HvacSpecificationsState | undefined, action: Action) {
  return hvacSpecificationsReducer(state, action);
}
