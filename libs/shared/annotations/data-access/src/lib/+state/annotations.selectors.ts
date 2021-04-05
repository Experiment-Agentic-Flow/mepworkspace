import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getAnnotationsTemplate = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.annotationsTemplate
);

const getCurrentAnnotationGroup = createSelector(getAnnotationsState, (state: AnnotationsState) => state.currentAnnotation);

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

const getAnnotationGroups = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationGroups;
});

export const getIsAnnotationGroupUpdated = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationGroupUpdated
);

export const getIsAnnotationGroupError = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationGroupError
);

export const getIsAnnotationGroupDeleted = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationGroupDeleted
);

export const getIsAnnotationGroupDeletedError = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationGroupDeletedError
);

const getIsCanvasRefreshEnabled = createSelector(getAnnotationsState, (state: AnnotationsState) => state.isCanvasRefreshEnabled )

export const annotationsQuery = {
  getAnnotationsTemplate,
  getCurrentAnnotationGroup,
  getCurrentLineItemQuantity,
  getFlattenedAnnotations,
  getAnnotationGroups,
  getIsAnnotationGroupUpdated,
  getIsAnnotationGroupError,
  getIsAnnotationGroupDeleted,
  getIsAnnotationGroupDeletedError,
  getIsCanvasRefreshEnabled
};
