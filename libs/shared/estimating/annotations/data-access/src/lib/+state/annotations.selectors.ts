import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CountTakeoffAnnotation,
  LengthTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getCurrentAnnotationGroup = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.currentAnnotation
);
const getPersistentAnnotationGroups = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationGroups || [];
});

const getPendingAnnotationGroupsById = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.pendingAnnotationGroupsById;
});

const getPendingAnnotationGroups = createSelector(getPendingAnnotationGroupsById, (pendingGroupsById) => {
  return Object.values(pendingGroupsById);
});

const getDrawingId = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.drawingId;
});

const getAnnotationGroups = createSelector(
  getPersistentAnnotationGroups,
  getPendingAnnotationGroups,
  getDrawingId,
  (persistent, pending, drawingId) => {
    const allAnnotationGroups = [...persistent];

    const pendingForDrawing = pending.filter((group) => group.drawingId === drawingId);
    if (pendingForDrawing.length > 0) {
      allAnnotationGroups.push(...pendingForDrawing);
    }

    return allAnnotationGroups.sort((a, b) => a.order - b.order);
  }
);

const getMaxOrder = createSelector(getAnnotationGroups, (annotationGroups) => {
  return annotationGroups[annotationGroups.length - 1]?.order || 0;
});

const getMinOrder = createSelector(getAnnotationGroups, (annotationGroups) => {
  return annotationGroups[0]?.order || 0;
});

const getAnnotationsSaved = createSelector(getAnnotationsState, (state: AnnotationsState) => {
  return state.annotationsSaved;
});

const getAnnotationsDeleted = createSelector(getAnnotationsState, (state) => {
  return state.annotationsDeleted;
});

const getPromptDeleteLinkedGroupId = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.promptDeleteLinkedGroupId
);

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

const getSelectedAnnotationIds = createSelector(getAnnotationsState, (state) => state.selectedAnnotationIds);

const getSelectedAnnotations = createSelector(
  getSelectedAnnotationIds,
  getAnnotationGroups,
  (selectedAnnotationIds, annotationGroups) => {
    const selectedAnnotations: Annotation[] = [];
    annotationGroups?.forEach((annotationGroup) => {
      annotationGroup.annotations?.forEach((annotation) => {
        if (selectedAnnotationIds.includes(annotation.id)) {
          selectedAnnotations.push(annotation);
        }
      });
    });
    return selectedAnnotations;
  }
);

const getSelectedAnnotationGroupIds = createSelector(getSelectedAnnotations, (selectedAnnotations) => {
  const groupIds = [...new Set(selectedAnnotations.map((annotation) => annotation.groupId))];
  return groupIds;
});

const getSelectedAnnotationGroups = createSelector(
  getSelectedAnnotationGroupIds,
  getAnnotationGroups,
  (selectedAnnotationGroupIds, annotationGroups) => {
    return annotationGroups.filter((annotationGroup) => selectedAnnotationGroupIds.includes(annotationGroup.id));
  }
);

const getSelectionFromExternal = createSelector(getAnnotationsState, (state) => state.selectionFromExternal);

/** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
const getSelectedAnnotationGroup = createSelector(getSelectedAnnotationGroups, (selectedGroups) => {
  return selectedGroups.length === 1 ? selectedGroups[0] : undefined;
});

const getAnnotationGroupType = createSelector(getSelectedAnnotationGroup, (selectedGroup) => {
  return selectedGroup?.annotations[0].groupType;
});

const getSelectedAnnotationStyleId = createSelector(getSelectedAnnotationGroup, (state) => {
  return state?.annotations[0]?.groupType === AnnotationGroupType.lineHighlighter
    ? state?.annotations[1]?.styleId
    : state?.annotations[0]?.styleId;
});

const getSelectedAnnotationLayerId = createSelector(
  getSelectedAnnotationGroup,
  (state) => state?.annotations[0]?.layerId || ''
);

/** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
const getSelectedAnnotationId = createSelector(getSelectedAnnotationIds, (selectedAnnotationIds) =>
  selectedAnnotationIds?.length > 0 ? selectedAnnotationIds[0] : null
);

/** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
const getSelectedAnnotation = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationId,
  (selectedAnnotationGroup, selectedAnnotationId) =>
    selectedAnnotationGroup?.annotations.find((annotation) => annotation.id === selectedAnnotationId)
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

const getSelectedGroupAdders = createSelector(getSelectedAnnotationGroup, (group) => {
  if (!isLengthTakeoffGroup(group)) {
    return [];
  }

  if (group.multiPageId) {
    // Currently we don't have support for getting adder information for groups on the other drawings/pages, so we
    // choose not to return any adder information (which is preferable to returning partial information, see HON-18543).
    return [];
  }

  const adders: { value: number; count: number }[] = [];
  group.annotations.forEach((annotation) => {
    if (annotation.type !== AnnotationType.circle || !annotation.adder) {
      return;
    }

    const value = annotation.adder;

    const adder = adders.find((a) => a.value === value);
    if (adder) {
      adder.count++;
    } else {
      adders.push({
        value,
        count: 1,
      });
    }
  });
  return adders;
});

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

const getSelectedAnnotationsAdderElevation = createSelector(
  getSelectedAnnotationGroup,
  getSelectedAnnotationIds,
  (group, selectedAnnotationIds) => {
    if (!isLengthTakeoffGroup(group) || !selectedAnnotationIds.length) {
      return [];
    }

    const selectedAnnotations = group.annotations.filter((x) => selectedAnnotationIds.includes(x.id));
    const everySelectedAnnotationIsCircle = selectedAnnotations.every((x) => x.type === AnnotationType.circle);
    if (!everySelectedAnnotationIsCircle) {
      return [];
    }

    const circles = selectedAnnotations as LengthTakeoffCircleAnnotation[];
    return [...new Set(circles.map((a) => a.adder || a.elevation))];
  }
);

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

const getCurrentAdderOrElevationValue = createSelector(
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

function isLengthTakeoffGroup(group: AnnotationGroup): group is AnnotationGroup<LengthTakeoffAnnotation> {
  const groupType = group?.annotations[0].groupType;
  return groupType === AnnotationGroupType.lengthTakeoff;
}

export const annotationsQuery = {
  getActiveCanvasCommand,
  getAnnotationGroups,
  getAnnotationGroupType,
  getAnnotationsDeleted,
  getAnnotationsSaved,
  getCountedValueByAnnotationId,
  getCurrentAdderOrElevationValue,
  getCurrentAnnotationGroup,
  getDrawingCompareMatrix,
  getIsAnnotationDetailsPanelPinned,
  getIsAnnotationGroupDeleted,
  getIsAnnotationGroupError,
  getIsAnnotationGroupUpdated,
  getIsAnnotationScaleUpdated,
  getIsAutoAlignComplete,
  getIsCloneAndUnlinkAnnotationsComplete,
  getIsCloneAndUnlinkAnnotationsError,
  getIsDrawingAlignError,
  getIsEstimatingFilteringEnabled,
  getIsMeasurementReportInProgress,
  getMaxOrder,
  getMinOrder,
  getPendingAnnotationGroupsById,
  getSelectedAnnotation,
  getSelectedAnnotationGroup,
  getPersistentAnnotationGroups,
  getSelectedAnnotationGroups,
  getSelectedAnnotationHasAdderOrElevation,
  getSelectedAnnotationId,
  getSelectedAnnotationIds,
  getSelectedAnnotationLayerId,
  getSelectedAnnotationsAdderElevation,
  getSelectedAnnotationSegmentDetails,
  getSelectedAnnotationStyleId,
  getSelectedCircleAnnotations,
  getSelectedCountAnnotations,
  getSelectedGroupAdders,
  getShowAnnotationDetailsPanel,
  getSelectionFromExternal,
  getPromptDeleteLinkedGroupId,
};
