import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

// const getAnnotationGroups = createSelector(
//   getAnnotationsState,
//   (state: AnnotationsState) => state.annotationGroups
// );

const getAnnotationsTemplate = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.annotationsTemplate
);

export const getCurrentLineItemQuantity = createSelector(getAnnotationsState,(state) => state.currentAnnotation?.annotations?.length);

export const annotationsQuery = {
  //getAnnotationGroups,
  getAnnotationsTemplate,
  getCurrentLineItemQuantity
};


