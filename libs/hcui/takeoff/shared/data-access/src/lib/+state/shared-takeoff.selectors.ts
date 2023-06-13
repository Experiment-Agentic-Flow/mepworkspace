import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SHARED_TAKEOFF_FEATURE_KEY, SharedTakeoffState } from './shared-takeoff.reducer';

export const getSharedTakeoffState = createFeatureSelector<SharedTakeoffState>(SHARED_TAKEOFF_FEATURE_KEY);

export const getTakeoffIdState = createSelector(getSharedTakeoffState, (state: SharedTakeoffState) => state.id.value);

export const getTakeoff = createSelector(getSharedTakeoffState, (state: SharedTakeoffState) => {
  const { isTakeoffMeasureTypeReadOnly, ...measureDetail } = state.measure;
  return {
    id: state.id.value,
    ...state.detail,
    ...measureDetail,
    labor: state.labor,
    pricing: state.pricing,
    size: state.size,
  } as ActiveTakeoff;
});
