import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MergePropertiesState, MERGE_PROPERTIES_FEATURE_KEY } from './merge-properties.reducer';

export const getMergePropertiesState = createFeatureSelector<MergePropertiesState>(MERGE_PROPERTIES_FEATURE_KEY);

export const getMergedProperties = createSelector(
  getMergePropertiesState,
  (state: MergePropertiesState) => state.mergedProperties
);
