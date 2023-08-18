import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffState } from './core-takeoff.reducer';

export const getCoreTakeoffState = createFeatureSelector<CoreTakeoffState>(CORE_TAKEOFF_FEATURE_KEY);

export const getTakeoffIdState = createSelector(getCoreTakeoffState, (state: CoreTakeoffState) => state.id.value);

export const getTakeoff = createSelector(getCoreTakeoffState, (state: CoreTakeoffState) => {
  const { isTakeoffMeasureReadOnly: isTakeoffMeasureTypeReadOnly, ...measureDetail } = state.measure;
  return {
    id: state.id.value,
    ...state.detail,
    ...measureDetail,
    labor: state.labor,
    pricing: state.pricing,
  } as ActiveTakeoff;
});
