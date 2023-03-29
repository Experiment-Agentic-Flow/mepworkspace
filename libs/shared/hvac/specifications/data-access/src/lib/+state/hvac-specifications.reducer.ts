import { Action, on, createReducer } from '@ngrx/store';
import { Gauge, Metal } from '@hcworkspace/shared/hvac/specifications/model';
import * as hvacSpecificationsActions from './hvac-specifications.actions';

export const HVAC_SPECIFICATIONS_FEATURE_KEY = 'hvac-specifications';

export interface HvacSpecificationsPartialState {
  readonly [HVAC_SPECIFICATIONS_FEATURE_KEY]: HvacSpecificationsState;
}

export interface HvacSpecificationsState {
  gauges: Gauge[];
  metals: Metal[];
  selectedMaterialId: string;
  selectedShopId: string;
}

export const initialState: HvacSpecificationsState = {
  gauges: null,
  metals: null,
  selectedMaterialId: null,
  selectedShopId: null,
};

export const hvacSpecificationsReducer = createReducer(
  initialState,
  on(hvacSpecificationsActions.editMetalSuccess, (state, action) => ({
    ...state,
    metals: [...state.metals.filter((metal) => metal.metalId !== action.payload.metalId), action.payload],
  })),
  on(hvacSpecificationsActions.loadGaugesSuccess, (state, action) => ({
    ...state,
    gauges: action.gauges,
  })),
  on(hvacSpecificationsActions.loadMetalsSuccess, (state, action) => ({
    ...state,
    metals: action.metals,
  })),
  on(hvacSpecificationsActions.setGauges, (state, action) => ({
    ...state,
    gauges: action.gauges,
  })),
  on(hvacSpecificationsActions.setSelectedMaterial, (state, action) => ({
    ...state,
    selectedMaterialId: action.materialId,
  })),
  on(hvacSpecificationsActions.shopSelectedSuccess, (state, updatedValue) => ({
    ...state,
    selectedShopId: updatedValue.selectedShopId,
  }))
);

export function reducer(state: HvacSpecificationsState | undefined, action: Action) {
  return hvacSpecificationsReducer(state, action);
}
