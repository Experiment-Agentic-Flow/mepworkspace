import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffState } from './core-takeoff.reducer';

export const getSharedTakeoffState = createFeatureSelector<CoreTakeoffState>(CORE_TAKEOFF_FEATURE_KEY);

export const getTakeoffIdState = createSelector(getSharedTakeoffState, (state: CoreTakeoffState) => state.id.value);

export const getTakeoff = createSelector(getSharedTakeoffState, (state: CoreTakeoffState) => {
  const { isTakeoffMeasureTypeReadOnly, ...measureDetail } = state.measure;
  return {
    id: state.id.value,
    ...state.detail,
    ...measureDetail,
    labor: state.labor,
    pricing: state.pricing,
  } as ActiveTakeoff;
});
