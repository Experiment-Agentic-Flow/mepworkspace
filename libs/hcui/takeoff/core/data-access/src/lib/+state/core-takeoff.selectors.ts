import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffState } from './core-takeoff.reducer';

export const getCoreTakeoffState = createFeatureSelector<CoreTakeoffState>(CORE_TAKEOFF_FEATURE_KEY);

export const getTakeoffIdState = createSelector(getCoreTakeoffState, (state: CoreTakeoffState) => state.id.value);

export const getTakeoff = createSelector(getCoreTakeoffState, (state: CoreTakeoffState) => {
  const { ...measureDetail } = state.measure;
  return {
    id: state.id.value,
    mode: state.mode.value,
    ...state.detail,
    ...measureDetail,
    labor: state.labor,
    pricing: state.pricing,
  } as ActiveTakeoff;
});

// Core selectors used by the CoreTakeoffFacade for managing takeoff state and features
export const getSelectedEstimate = (state: any) => state.coreTakeoff?.selectedEstimate;
export const getSelectedDrawing = (state: any) => state.coreTakeoff?.selectedDrawing;
export const getSelectedEstimateId = (state: any) => state.coreTakeoff?.selectedEstimateId;
