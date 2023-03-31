import { Action, on, createReducer } from '@ngrx/store';
import { Gauge, Metal } from '@hcworkspace/shared/hvac/standards/model';
import * as hvacStandardsActions from './hvac-standards.actions';

export const HVAC_STANDARDS_FEATURE_KEY = 'hvac-standards';

export interface HvacStandardsPartialState {
  readonly [HVAC_STANDARDS_FEATURE_KEY]: HvacStandardsState;
}

export interface HvacStandardsState {
  gauges: Gauge[];
  metals: Metal[];
  selectedMaterialId: string;
  selectedShopId: string;
}

export const initialState: HvacStandardsState = {
  gauges: null,
  metals: null,
  selectedMaterialId: null,
  selectedShopId: null,
};

export const hvacStandardsReducer = createReducer(
  initialState,
  on(hvacStandardsActions.editMetalSuccess, (state, action) => ({
    ...state,
    metals: [...state.metals.filter((metal) => metal.metalId !== action.payload.metalId), action.payload],
  })),
  on(hvacStandardsActions.loadGaugesSuccess, (state, action) => ({
    ...state,
    gauges: action.gauges,
  })),
  on(hvacStandardsActions.loadMetalsSuccess, (state, action) => ({
    ...state,
    metals: action.metals,
  })),
  on(hvacStandardsActions.setGauges, (state, action) => ({
    ...state,
    gauges: action.gauges,
  })),
  on(hvacStandardsActions.setSelectedMaterial, (state, action) => ({
    ...state,
    selectedMaterialId: action.materialId,
  })),
  on(hvacStandardsActions.shopSelectedSuccess, (state, updatedValue) => ({
    ...state,
    selectedShopId: updatedValue.selectedShopId,
  }))
);

export function reducer(state: HvacStandardsState | undefined, action: Action) {
  return hvacStandardsReducer(state, action);
}
