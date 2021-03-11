import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getAnnotationsTemplate = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.annotationsTemplate
);

const getCurrentAnnotationGroup = createSelector(getAnnotationsState, (state: AnnotationsState) => state.currentAnnotation);

const getEstimateLineItemToDelete = createSelector(getAnnotationsState, (state: AnnotationsState) => state.estimateLineItemToDelete);

const getCurrentLineItemQuantity = createSelector(getAnnotationsState,(state) => {
  const isLengthBased = state.currentAnnotation?.measureType === 'length';
  return isLengthBased
      ? state.currentAnnotation.annotations?.filter(x => x.length > 0 && x.type ==='line').reduce((totalLength, annotation) =>  totalLength + annotation.length, 0)
      : state.currentAnnotation?.annotations?.length;
});

export const getFlattenedAnnotations = createSelector(getAnnotationsState, (state) => {
  const annotations = [];
  state.annotationGroups.forEach(g => {
    g.annotations.forEach(a => {
      annotations.push(a);
    });
  });
  return {objects: annotations};
});

export const annotationsQuery = {
  getAnnotationsTemplate,
  getCurrentAnnotationGroup,
  getCurrentLineItemQuantity,
  getFlattenedAnnotations,
  getEstimateLineItemToDelete
};
