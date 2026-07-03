import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomPropertiesState } from './custom-properties.reducer';

export const CUSTOM_PROPERTIES_FEATURE_KEY = 'customProperties';

export const getCustomPropertiesState = createFeatureSelector<CustomPropertiesState>(CUSTOM_PROPERTIES_FEATURE_KEY);

export const getCustomProperties = createSelector(
  getCustomPropertiesState,
  (state: CustomPropertiesState) => state.customProperties
);

export const getIsStorageCreated = createSelector(
  getCustomPropertiesState,
  (state: CustomPropertiesState) => state.isStorageCreated
);
