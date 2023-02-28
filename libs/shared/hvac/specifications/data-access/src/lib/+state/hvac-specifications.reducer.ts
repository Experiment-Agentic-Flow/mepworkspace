import { Action, on, createReducer } from '@ngrx/store';
import { Metal } from '@hcworkspace/shared/hvac/specifications/model';
import * as hvacSpecificationsActions from './hvac-specifications.actions';

export const HVAC_SPECIFICATIONS_FEATURE_KEY = 'hvac-specifications';

export interface HvacSpecificationsPartialState {
  readonly [HVAC_SPECIFICATIONS_FEATURE_KEY]: HvacSpecificationsState;
}

export interface HvacSpecificationsState {
  selectedShopId: string;
  metals: Metal[];
}

export const initialState: HvacSpecificationsState = {
  selectedShopId: null,
  metals: null
};

export const hvacSpecificationsReducer = createReducer(
  initialState,
  on(hvacSpecificationsActions.shopSelectedSuccess, (state, updatedValue) => ({
    ...state,
    selectedShopId: updatedValue.selectedShopId
  })),
  on(hvacSpecificationsActions.loadMetalsSuccess, (state, action) => ({
    ...state,
    metals: action.metals
  }))
);

export function reducer(state: HvacSpecificationsState | undefined, action: Action) {
  return hvacSpecificationsReducer(state, action);
}
