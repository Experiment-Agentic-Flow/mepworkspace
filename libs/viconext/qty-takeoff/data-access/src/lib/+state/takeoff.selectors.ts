import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TAKEOFF_FEATURE_KEY, TakeoffState } from './takeoff.reducer';
import { TakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

export const getTakeoffState = createFeatureSelector<TakeoffState>(TAKEOFF_FEATURE_KEY);

export const getTakeoffIdState = createSelector(getTakeoffState, (state: TakeoffState) => state.id.value);

export const getTakeoff = createSelector(getTakeoffState, (state: TakeoffState) => {
  return {
    id: state.id.value,
    ...state.TakeoffItemDetails
  } as TakeoffItem;
});
