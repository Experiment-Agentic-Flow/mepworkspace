import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AnnotationsState, ANNOTATIONS_FEATURE_KEY } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getCurrentAnnotationGroup = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.currentAnnotation
);

const getAnnotationGroups = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationGroups;
});

const getAnnotationsSaved = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationsSaved;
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

const getActiveCanvasCommand = createSelector(getAnnotationsState, (state: AnnotationsState) => state.activeCommand);

const getIsTakeoffActive = createSelector(
  getActiveCanvasCommand,
  (state) => state !== null && state.command === COMMAND.changeTool && state.name === 'command: add takeoff'
);

const getSelectedAnnotationGroup = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationGroups?.find((x) => x.id === state.selectedAnnotationGroupId);
});

const getIsMultiPageRunAnnotationSelected = createSelector(getSelectedAnnotationGroup, (currentAnnotation) => {
  return currentAnnotation?.multiPageId ? true : false;
});

const getAnnotationGroupType = createSelector(getSelectedAnnotationGroup, (currentAnnotation) => {
  return currentAnnotation?.annotations[0].groupType;
});

const getActiveMultiRunProperties = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.multiPageRunProperties
);

const getSelectedAnnotationGroupWithProperties = createSelector(
  getSelectedAnnotationGroup,
  getActiveMultiRunProperties,
  (selectedAnnotationGroup, activeMultiRunProperties) => {
    return {
      group: selectedAnnotationGroup,
      properties:
        selectedAnnotationGroup?.multiPageId === activeMultiRunProperties?.multiPageId
          ? activeMultiRunProperties
          : null,
    };
  }
);

const getSelectedAnnotationStyleId = createSelector(
  getSelectedAnnotationGroup,
  (state) => state?.annotations[0]?.styleId
);

const getSelectedAnnotationLayerId = createSelector(
  getSelectedAnnotationGroup,
  (state) => state?.annotations[0]?.layerId || ''
);

const getSelectedAnnotationIds = createSelector(getAnnotationsState, (state) => state.selectedAnnotationIds);

const getSelectedAnnotationId = createSelector(getAnnotationsState, (state) =>
  state.selectedAnnotationIds?.length > 0 ? state.selectedAnnotationIds[0] : null
);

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

const getDrawingCompareMatrix = createSelector(getAnnotationsState, (state) => state.currentDrawingCompareMatrix);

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
  const group = state.annotationGroups.find((x) => x.id === state.selectedAnnotationGroupId);

  if (!group) {
    return [];
  }

  //selectedAnnotationIds should be of type 'circle'
  const hasSelectedPoints = group.annotations
    .filter((x) => selectedAnnotationIds.includes(x.id))
    .every((x) => x.type === AnnotationsConstants.TYPE.circle);

  if (group.annotations[0].groupType !== AnnotationsConstants.GROUP_TYPE.connectedLine || !hasSelectedPoints) {
    return [];
  }

  return [
    ...new Set(
      group.annotations.filter((a) => state.selectedAnnotationIds.includes(a.id)).map((a) => a.adder || a.elevation)
    ),
  ];
});

const getselectedAnnotationSegmentDetails = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotation, selectedAnnotationId) => {
    if (
      selectedAnnotationId &&
      selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine
    ) {
      const annotation = selectedAnnotation.annotations.find(
        (annotation) => annotation.id === selectedAnnotationId && annotation.type === AnnotationsConstants.TYPE.line
      );
      const includeInLength = !annotation?.hasOwnProperty('counted') || annotation.counted === null;
      return { annotation, includeInLength };
    }
  }
);

const getIsCloneAndUnlinkAnnotationsComplete = createSelector(
  getAnnotationsState,
  (state) => state.isCloneAndUnlinkAnnotationsComplete
);

const getIsCloneAndUnlinkAnnotationsError = createSelector(
  getAnnotationsState,
  (state) => state.isCloneAndUnlinkAnnotationsError
);

const getShowRenameCurrentDrawingForm = createSelector(
  getAnnotationsState,
  (state) => state.showRenameCurrentDrawingForm
);

const getIsAnnotationDetailsPanelPinned = createSelector(getAnnotationsState, (state) => state.isDetailsPanelPinned);

const getShowAnnotationDetailsPanel = createSelector(getAnnotationsState, (state) => state.showAnnotationDetailsPanel);

const getIsEstimatingFilteringEnabled = createSelector(
  getAnnotationsState,
  (state) => state.isEstimatingFilteringEnabled
);

const getIsMeasurementReportInProgress = createSelector(
  getAnnotationsState,
  (state) => state.isMeasurementReportInProgress
);

function isCountedAnnotation(selectedAnnotation: any): boolean {
  return (
    selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine ||
    selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.pointGroup ||
    selectedAnnotation?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.searchResults
  );
}

export const annotationsQuery = {
  getCurrentAnnotationGroup,
  getAnnotationGroups,
  getAnnotationsSaved,
  getIsAnnotationGroupUpdated,
  getIsAnnotationGroupDeleted,
  getIsAnnotationGroupError,
  getActiveCanvasCommand,
  getIsTakeoffActive,
  getIsAnnotationScaleUpdated,
  getAnnotationGroupType,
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
  getIsMultiPageRunAnnotationSelected,
  getActiveMultiRunProperties,
  getSelectedAnnotationGroupWithProperties,
  getDrawingCompareMatrix,
  getselectedAnnotationSegmentDetails,
  getIsCloneAndUnlinkAnnotationsComplete,
  getIsCloneAndUnlinkAnnotationsError,
  getShowRenameCurrentDrawingForm,
  getIsAnnotationDetailsPanelPinned,
  getShowAnnotationDetailsPanel,
  getIsEstimatingFilteringEnabled,
  getIsMeasurementReportInProgress,
};
