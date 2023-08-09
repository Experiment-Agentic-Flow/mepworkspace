import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HvacTakeoffState, HVAC_TAKEOFF_FEATURE_KEY } from './hvac-takeoff.reducer';

export const getHvacTakeoffState = createFeatureSelector<HvacTakeoffState>(HVAC_TAKEOFF_FEATURE_KEY);

export const getContentCatalog = createSelector(
  getHvacTakeoffState,
  (state: HvacTakeoffState) => state.contentItem.catalog
);
