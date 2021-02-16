import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getAnnotationsTemplate = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.annotationsTemplate
);

export const annotationsQuery = {
  getAnnotationsTemplate
};
