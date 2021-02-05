import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getAnnotationGroups = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.annotationGroups
);

const getAnnotationTemplates = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.annotationTemplates
);

export const annotationQuery = {
  getAnnotationGroups,
  getAnnotationTemplates
};
