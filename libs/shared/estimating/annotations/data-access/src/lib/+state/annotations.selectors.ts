import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CountTakeoffAnnotation,
  LengthTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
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

const getAnnotationsDeleted = createSelector(getAnnotationsState, (state) => {
  return state.annotationsDeleted;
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

const getAnnotationGroupType = createSelector(getSelectedAnnotationGroup, (currentAnnotation) => {
  return currentAnnotation?.annotations[0].groupType;
});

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
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotation, selectedAnnotationId) => {
    if (selectedAnnotationId && isCountedAnnotationGroup(selectedAnnotation)) {
      return selectedAnnotation.annotations.filter(
        (x) => x.id === selectedAnnotationId && x.type === AnnotationType.circle
      );
    }
    return null;
  }
);

const getCountedValueByAnnotationId = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotation, selectedAnnotationId) => {
    if (isCountedAnnotationGroup(selectedAnnotation)) {
      const annotations = selectedAnnotation.annotations.filter((x) => x.id === selectedAnnotationId);
      const annotation = annotations[0];
      return annotation && 'counted' in annotation && annotation.counted !== null ? annotation.counted : false;
    }
  }
);

const getSelectedConnectedLineCircleAnnotation = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotation, selectedAnnotationId) => {
    if (selectedAnnotationId && selectedAnnotation?.annotations[0].groupType === AnnotationGroupType.lengthTakeoff) {
      return selectedAnnotation.annotations.find(
        (annotation) => annotation.id === selectedAnnotationId && annotation.type === AnnotationType.circle
      );
    }
  }
);

const getDrawingCompareMatrix = createSelector(getAnnotationsState, (state) => state.currentDrawingCompareMatrix);

const getSelectedAnnotationHasAdderOrElevation = createSelector(
  getSelectedConnectedLineCircleAnnotation,
  (annotation) => {
    if (annotation) {
      if ('adder' in annotation && annotation.adder !== null) {
        return 'adder';
      }

      if ('elevation' in annotation && annotation.elevation !== 0) {
        return 'elevation';
      }
    }
    return null;
  }
);
const getSelectedCircleAnnotations = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationIds,
  (selectedAnnotation, selectedAnnotationIds) => {
    if (
      selectedAnnotationIds?.length > 0 &&
      (selectedAnnotation?.annotations[0].groupType === AnnotationGroupType.lengthTakeoff ||
        selectedAnnotation?.annotations[0].groupType === AnnotationGroupType.manualCountTakeoff ||
        selectedAnnotation?.annotations[0].groupType === AnnotationGroupType.autoCountTakeoff)
    ) {
      return selectedAnnotation.annotations.filter(
        (x): x is LengthTakeoffCircleAnnotation | CountTakeoffAnnotation =>
          selectedAnnotationIds.includes(x.id) && x.type === AnnotationType.circle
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
    .every((x) => x.type === AnnotationType.circle);

  if (group.annotations[0].groupType !== AnnotationGroupType.lengthTakeoff || !hasSelectedPoints) {
    return [];
  }

  const annotations = group.annotations as LengthTakeoffCircleAnnotation[];

  return [
    ...new Set(
      annotations.filter((a) => state.selectedAnnotationIds.includes(a.id)).map((a) => a.adder || a.elevation)
    ),
  ];
});

const getSelectedAnnotationSegmentDetails = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotation, selectedAnnotationId) => {
    if (selectedAnnotationId && selectedAnnotation?.annotations[0].groupType === AnnotationGroupType.lengthTakeoff) {
      for (let annotation of selectedAnnotation.annotations as LengthTakeoffAnnotation[]) {
        if (annotation.id === selectedAnnotationId && annotation.type === AnnotationType.line) {
          const includeInLength = !('counted' in annotation) || annotation.counted === null;
          return { annotation, includeInLength };
        }
      }
      return { annotation: undefined, includeInLength: true };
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

const getcurrentAdderOrElevationValue = createSelector(
  getAnnotationsState,
  (state) => state.currentAdderOrElevationValue
);

const getIsAutoAlignComplete = createSelector(getAnnotationsState, (state) => state.isAutoAlignComplete);

const getIsDrawingAlignError = createSelector(getAnnotationsState, (state) => state.isDrawingAlignError);

function isCountedAnnotationGroup(
  group: AnnotationGroup
): group is AnnotationGroup<LengthTakeoffAnnotation | CountTakeoffAnnotation> {
  return (
    group?.annotations[0].groupType === AnnotationGroupType.lengthTakeoff ||
    group?.annotations[0].groupType === AnnotationGroupType.manualCountTakeoff ||
    group?.annotations[0].groupType === AnnotationGroupType.autoCountTakeoff
  );
}

export const annotationsQuery = {
  getCurrentAnnotationGroup,
  getAnnotationGroups,
  getAnnotationsSaved,
  getAnnotationsDeleted,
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
  getDrawingCompareMatrix,
  getSelectedAnnotationSegmentDetails,
  getIsCloneAndUnlinkAnnotationsComplete,
  getIsCloneAndUnlinkAnnotationsError,
  getShowRenameCurrentDrawingForm,
  getIsAnnotationDetailsPanelPinned,
  getShowAnnotationDetailsPanel,
  getIsEstimatingFilteringEnabled,
  getIsMeasurementReportInProgress,
  getcurrentAdderOrElevationValue,
  getIsAutoAlignComplete,
  getIsDrawingAlignError,
};
