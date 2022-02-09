import { COMMAND } from '@hcworkspace/data-models/estimate-models';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getCurrentAnnotationGroup = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.currentAnnotation
);

const getCurrentLineItemQuantity = createSelector(getAnnotationsState, (state) => {
  if (!state.currentAnnotation?.estimateLineItemId || !state.currentAnnotation.annotations) {
    return undefined;
  }

  const isLengthBased = state.currentAnnotation.measureType === 'length';
  return isLengthBased
    ? getAnnotationTotalLength(state.currentAnnotation.annotations)
    : state.currentAnnotation.annotations.length;
});

const getAnnotationGroups = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationGroups;
});

export const getIsAnnotationGroupUpdated = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationGroupUpdated
);

export const getIsAnnotationGroupDeleted = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationGroupDeleted
);

export const getIsAnnotationGroupError = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationGroupError
);

export const getIsAnnotationScaleUpdated = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isAnnotationScaleUpdated
);

const getIsCanvasRefreshEnabled = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.isCanvasRefreshEnabled
);
const getActiveCanvasCommand = createSelector(getAnnotationsState, (state: AnnotationsState) => state.activeCommand);

const getIsTakeoffActive = createSelector(
  getActiveCanvasCommand,
  (state) => state !== null && state.command === COMMAND.changeTool && state.name === 'command: add takeoff'
);

const getSelectedAnnotationGroup = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationGroups?.find((x) => x.id === state.selectedAnnotationGroupId);
});

const getIsMultiPageRunAnnotationSelected = createSelector(getSelectedAnnotationGroup, (currentAnnotation) => {
  return currentAnnotation?.multiPageId ?? false;
});

const getAnnotationType = createSelector(getSelectedAnnotationGroup, (currentAnnotation) => {
  return currentAnnotation?.annotations[0].groupType;
});

const getActiveMultiRunProperties = createSelector(getAnnotationsState, (state: AnnotationsState) => state.multiPageRunProperties);

const getAnnotationLength = createSelector(getSelectedAnnotationGroup, getIsMultiPageRunAnnotationSelected, getActiveMultiRunProperties, (currentAnnotation, isMultiPageRun, activeMultiRunProperties) => {
  console.log('getAnnotationLength');
  if (
    currentAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.dimensionLine ||
    currentAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine
  ) {
    if (isMultiPageRun) {
      return activeMultiRunProperties?.totalLength;
    }
    else {
      console.log('getAnnotationLength for non multipage');
      return parseFloat(getAnnotationTotalLength(currentAnnotation.annotations).toFixed(2));
    }
  }
});

const getAnnotationCount = createSelector(getSelectedAnnotationGroup, getIsMultiPageRunAnnotationSelected, getActiveMultiRunProperties, (currentAnnotation, isMultiPageRun, activeMultiRunProperties) => {
  if (isCountedAnnotation(currentAnnotation)) {
    if (isMultiPageRun) {
      if (currentAnnotation.multiPageId === activeMultiRunProperties?.multiPageId) {
        return { ...activeMultiRunProperties.countDetail };
      } else {
        return { counted: 0, totalCount: 0, };
      }
    } else {
      const totalCount = currentAnnotation.annotations.filter((x) => x.type === AnnotationsConstants.TYPE.circle).length;
      let previousElevation = 0;
      const elevationPoints = currentAnnotation.annotations.filter((x) => {
        if (
          x.type === AnnotationsConstants.TYPE.circle &&
          'elevation' in x &&
          typeof x.elevation === 'number' &&
          previousElevation !== x.elevation
        ) {
          previousElevation = x.elevation;
          return x;
        }
      });

      const countedAnnotations = currentAnnotation.annotations.filter(
        (x) => x.type === AnnotationsConstants.TYPE.circle && x.counted === true
      ).length;
      return {
        counted: countedAnnotations + elevationPoints.filter((x) => x.counted === true).length,
        totalCount: totalCount + elevationPoints.length,
      };
    }
  }
});

const getSelectedAnnotationSegmentsCount = createSelector(getSelectedAnnotationGroup, getIsMultiPageRunAnnotationSelected, getActiveMultiRunProperties, (selectedAnnotation, isMultiPageRun, activeMultiRunProperties) => {
  if (selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine) {
    if (isMultiPageRun) {
      if (selectedAnnotation.multiPageId === activeMultiRunProperties?.multiPageId) {
        return { countedSegments: activeMultiRunProperties?.segmentDetail?.counted, totalCount: activeMultiRunProperties?.segmentDetail?.totalCount };
      } else {
        return { countedSegments: 0, totalCount: 0 };
      }
    } else {
      const totalSegmentsCount = selectedAnnotation.annotations.filter((x) => x.type === AnnotationsConstants.TYPE.line)
        .length;
      const countedSegments = selectedAnnotation.annotations.filter(
        (x) => x.type === AnnotationsConstants.TYPE.line && x.counted === true
      ).length;
      return { countedSegments: countedSegments, totalCount: totalSegmentsCount };
    }
  }
  return { countedSegments: 0, totalCount: 0 };
});

const getSelectedAnnotationStyleId = createSelector(
  getSelectedAnnotationGroup,
  (state) => state?.annotations[0]?.styleId
);

const getSelectedAnnotationLayerId = createSelector(
  getSelectedAnnotationGroup,
  (state) => state?.annotations[0]?.layerId || ''
);

function getAnnotationTotalLength(annotations: Annotation[]) {
  let previousElevation = 0;
  return annotations
    .filter((x) => {
      const isCountedLine = x.length > 0 && x.type === AnnotationsConstants.TYPE.line && x.counted === true;
      const isAdder = x.type === AnnotationsConstants.TYPE.circle && x.adder && x.adder > 0;
      const isElevation =
        x.type === AnnotationsConstants.TYPE.circle && 'elevation' in x && typeof x.elevation === 'number';
      return isCountedLine || isAdder || isElevation;
    })
    .reduce((totalLength, annotation) => {
      console.log('total Length : ', totalLength);
      let length = totalLength;
      if (annotation.type === AnnotationsConstants.TYPE.line && annotation.length && annotation.length > 0) {
        length += annotation.length;
      }

      if (annotation.type === AnnotationsConstants.TYPE.circle) {
        if (annotation.adder && annotation.adder > 0) {
          length += annotation.adder;
        }
        if ('elevation' in annotation && typeof annotation.elevation === 'number') {
          if (annotation.elevation !== previousElevation) {
            const delta = annotation.elevation - previousElevation;
            length += Math.abs(delta);
            previousElevation = annotation.elevation;
          }
        }
      }
      return length;
    }, 0);
}

const getSelectedAnnotationIds = createSelector(getAnnotationsState, (state) => state.selectedAnnotationIds);

const getSelectedAnnotationId = createSelector(getAnnotationsState,
  (state) => state.selectedAnnotationIds?.length > 0 ? state.selectedAnnotationIds[0] : null);

const getSelectedCountAnnotations = createSelector(
  getAnnotationsState,
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (state, selectedAnnotation, selectedAnnotationId) => {
    if (selectedAnnotationId && isCountedAnnotation(selectedAnnotation)) {
      return selectedAnnotation.annotations.filter(
        (x) => x.id === selectedAnnotationId && x.type === AnnotationsConstants.TYPE.circle
      );
    }
    return null;
  }
);

const getCountedValueByAnnotationId = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotation, selectedAnnotationId) => {
    if (isCountedAnnotation(selectedAnnotation)) {
      const annotation = selectedAnnotation.annotations.filter((x) => x.id === selectedAnnotationId);
      return annotation[0]?.hasOwnProperty('counted') && annotation[0].counted !== null ? annotation[0].counted : false;
    }
  }
);

const getSelectedConnectedLineCircleAnnotation = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotation, selectedAnnotationId) => {
    if (
      selectedAnnotationId &&
      selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine
    ) {
      return selectedAnnotation.annotations.find(
        (annotation) => annotation.id === selectedAnnotationId && annotation.type === AnnotationsConstants.TYPE.circle
      );
    }
  }
);

const getSelectedAnnotationHasAdderOrElevation = createSelector(
  getSelectedConnectedLineCircleAnnotation,
  (annotation) => {
    if (annotation) {
      if (annotation.hasOwnProperty('adder') && annotation.adder !== null) {
        return 'adder';
      }

      if (annotation.hasOwnProperty('elevation') && annotation.elevation !== 0) {
        return 'elevation';
      }
    }
    return null;
  }
);
const getSelectedCircleAnnotations = createSelector(
  getAnnotationsState,
  getSelectedAnnotationGroup,
  getSelectedAnnotationIds,
  (state, selectedAnnotation, selectedAnnotationIds) => {
    if (
      selectedAnnotationIds?.length > 0 &&
      (selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine ||
        selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.pointGroup ||
        selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.searchResults)
    ) {
      return selectedAnnotation.annotations.filter(
        (x) => selectedAnnotationIds.includes(x.id) && x.type === AnnotationsConstants.TYPE.circle
      );
    }
    return [];
  }
);


const getSelectedAnnotationsAdderElevation = createSelector(getAnnotationsState, (state) => {
  const { annotationGroups, selectedAnnotationGroupId, selectedAnnotationIds } = state;
  if (!annotationGroups.length || !selectedAnnotationGroupId || !selectedAnnotationIds.length) {
    return [];
  }
  const group = state.annotationGroups.find(x => x.id === state.selectedAnnotationGroupId);

  //selectedAnnotationIds should be of type 'circle'
  const hasSelectedPoints = group.annotations
    .filter(x => selectedAnnotationIds.includes(x.id))
    .every(x => x.type === AnnotationsConstants.TYPE.circle);

  if (!group || group.annotations[0].groupType !== AnnotationsConstants.GROUP_TYPE.connectedLine || !hasSelectedPoints) {
    return [];
  }

  return Array.from(
    new Set(state.annotationGroups.find(x => x.id === state.selectedAnnotationGroupId).annotations
      .filter(y => state.selectedAnnotationIds.includes(y.id))
      .map(a => a.adder || a.elevation)) || []);
});


function isCountedAnnotation(selectedAnnotation: any): boolean {
  return (
    selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine ||
    selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.pointGroup ||
    selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.searchResults
  );
}

export const annotationsQuery = {
  getCurrentAnnotationGroup,
  getCurrentLineItemQuantity,
  getAnnotationGroups,
  getIsAnnotationGroupUpdated,
  getIsAnnotationGroupDeleted,
  getIsAnnotationGroupError,
  getIsCanvasRefreshEnabled,
  getActiveCanvasCommand,
  getIsTakeoffActive,
  getIsAnnotationScaleUpdated,
  getAnnotationType,
  getAnnotationLength,
  getAnnotationCount,
  getSelectedAnnotationSegmentsCount,
  getSelectedAnnotationGroup,
  getSelectedAnnotationStyleId,
  getSelectedAnnotationLayerId,
  getSelectedAnnotationId,
  getSelectedAnnotationIds,
  getCountedValueByAnnotationId,
  getSelectedCountAnnotations,
  getSelectedCircleAnnotations,
  getSelectedConnectedLineCircleAnnotation,
  getSelectedAnnotationHasAdderOrElevation,
  getSelectedAnnotationsAdderElevation,
  getIsMultiPageRunAnnotationSelected
};
