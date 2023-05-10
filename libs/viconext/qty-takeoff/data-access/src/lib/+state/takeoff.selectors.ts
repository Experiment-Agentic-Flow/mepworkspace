import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TAKEOFF_FEATURE_KEY, TakeoffState } from './takeoff.reducer';

export const getTakeoffState = createFeatureSelector<TakeoffState>(TAKEOFF_FEATURE_KEY);

export const getTakeoff = createSelector(getTakeoffState, (state: TakeoffState) => {
  return {
  };
});
