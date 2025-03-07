import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DESIGNATIONS_FEATURE_KEY, DesignationsState } from './designations.reducer';

export const getDesignationsState = createFeatureSelector<DesignationsState>(DESIGNATIONS_FEATURE_KEY);

export const getCategoryId = createSelector(
  getDesignationsState,
  (state: DesignationsState) => state.categoryId
);