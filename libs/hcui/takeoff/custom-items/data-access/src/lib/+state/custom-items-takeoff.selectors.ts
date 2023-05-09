import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, CustomItemsTakeoffState } from './custom-items-takeoff.reducer';

export const getCustomItemsTakeoffState = createFeatureSelector<CustomItemsTakeoffState>(
  CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY
);

export const getContentSize = createSelector(
  getCustomItemsTakeoffState,
  (state: CustomItemsTakeoffState) => state.contentSize
);

export const getMeasureType = createSelector(
  getCustomItemsTakeoffState,
  (state: CustomItemsTakeoffState) => state.measureType
);
