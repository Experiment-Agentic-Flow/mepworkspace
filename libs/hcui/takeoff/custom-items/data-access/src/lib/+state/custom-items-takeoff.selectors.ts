import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, CustomItemsTakeoffState } from './custom-items-takeoff.reducer';

export const getCustomItemsTakeoffState = createFeatureSelector<CustomItemsTakeoffState>(
  CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY
);

export const getContentCatalog = createSelector(
  getCustomItemsTakeoffState,
  (state: CustomItemsTakeoffState) => state.contentCatalog
);

export const getIsDisplayTakeoffCustomItemPanel = createSelector(
  getCustomItemsTakeoffState,
  (state: CustomItemsTakeoffState) => state.isDisplayTakeoffCustomItemPanel
);

export const getIsDisplayCreateCustomItemPanel = createSelector(
  getCustomItemsTakeoffState,
  (state: CustomItemsTakeoffState) => state.isDisplayCreateCustomItemPanel
);

export const getContentSize = createSelector(
  getCustomItemsTakeoffState,
  (state: CustomItemsTakeoffState) => state.contentSize
);
