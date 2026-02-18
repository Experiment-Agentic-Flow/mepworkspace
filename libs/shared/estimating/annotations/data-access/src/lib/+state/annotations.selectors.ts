import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  AvoidanceAreaAnnotationGroup,
  CountTakeoffAnnotation,
  CountTakeoffAnnotationGroup,
  DEFAULT_LAYER,
  LengthTakeoffAnnotation,
  LengthTakeoffAnnotationGroup,
  LengthTakeoffCircleAnnotation,
  PathwayAnnotationGroup,
  UNKNOWN_USER,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

@Injectable({
  providedIn: 'root',
})
export class AnnotationsSelectors {
  private readonly selectedSubJob = toSignal(this.estimatesApi.selectedSubJob$);

  constructor(
    private readonly annotationObjectInfo: AnnotationObjectInfo,
    private readonly estimatesApi: EstimatesApi
  ) {}

  private readonly getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

  readonly getCurrentAnnotationGroup = createSelector(
    this.getAnnotationsState,
    (state: AnnotationsState) => state.currentAnnotation
  );

  private readonly getPersistentAnnotationGroups = createSelector(
    this.getAnnotationsState,
    (state: AnnotationsState) => {
      return state.annotationGroups || [];
    }
  );

  readonly getPendingAnnotationGroupsById = createSelector(this.getAnnotationsState, (state: AnnotationsState) => {
    return state.pendingAnnotationGroupsById;
  });

  readonly getAnnotationGroupsBeingSaved = createSelector(this.getAnnotationsState, (state: AnnotationsState) => {
    return state.annotationGroupsBeingSaved;
  });

  private readonly getPendingAnnotationGroups = createSelector(
    this.getPendingAnnotationGroupsById,
    (pendingGroupsById) => {
      return Object.values(pendingGroupsById);
    }
  );

  readonly getDrawingId = createSelector(this.getAnnotationsState, (state: AnnotationsState) => {
    return state.drawingId;
  });

  private readonly getLoaded = createSelector(this.getAnnotationsState, (state: AnnotationsState) => {
    return state.loaded;
  });

  readonly getAnnotationGroups = createSelector(
    this.getPersistentAnnotationGroups,
    this.getPendingAnnotationGroups,
    this.getAnnotationGroupsBeingSaved,
    this.getDrawingId,
    (persistent, pending, beingSaved, drawingId) => {
      const allAnnotationGroups = [...persistent];

      const beingSavedForDrawing = beingSaved.filter((group) => group.drawingId === drawingId);
      beingSavedForDrawing.forEach((groupBeingSaved) => {
        const index = allAnnotationGroups.findIndex((g) => g.id === groupBeingSaved.id);
        if (index !== -1) {
          allAnnotationGroups[index] = groupBeingSaved;
        } else {
          allAnnotationGroups.push(groupBeingSaved);
        }
      });

      const pendingForDrawing = pending.filter((group) => group.drawingId === drawingId);
      pendingForDrawing.forEach((pendingGroup) => {
        const index = allAnnotationGroups.findIndex((g) => g.id === pendingGroup.id);
        if (index !== -1) {
          allAnnotationGroups[index] = pendingGroup;
        } else {
          allAnnotationGroups.push(pendingGroup);
        }
      });

      return allAnnotationGroups.sort((a, b) => a.order - b.order);
    }
  );

  private readonly getVisibleAnnotationGroups = createSelector(this.getAnnotationGroups, (annotationGroups) => {
    return annotationGroups.filter((group) => group.annotations[0].visible);
  });

  readonly getAnnotationLoadData = createSelector(
    this.getDrawingId,
    this.getAnnotationGroups,
    this.getLoaded,
    (drawingId, annotationGroups, loaded) => {
      return loaded
        ? {
            drawingId,
            annotationGroups,
            loaded: true as const,
          }
        : { drawingId, loaded: false as const };
    }
  );

  readonly getMaxOrder = createSelector(this.getAnnotationGroups, (annotationGroups) => {
    return annotationGroups[annotationGroups.length - 1]?.order || 0;
  });

  readonly getMinOrder = createSelector(this.getAnnotationGroups, (annotationGroups) => {
    return annotationGroups[0]?.order || 0;
  });

  readonly getAnnotationsSaved = createSelector(this.getAnnotationsState, (state: AnnotationsState) => {
    return state.annotationsSaved;
  });

  readonly getAnnotationsDeleted = createSelector(this.getAnnotationsState, (state) => {
    return state.annotationsDeleted;
  });

  readonly getPromptDeleteLinkedGroupId = createSelector(
    this.getAnnotationsState,
    (state: AnnotationsState) => state.promptDeleteLinkedGroupId
  );

  readonly getIsAnnotationGroupsUpdated = createSelector(
    this.getAnnotationsState,
    (state: AnnotationsState) => state.isAnnotationGroupsUpdated
  );

  readonly getIsAnnotationGroupDeleted = createSelector(
    this.getAnnotationsState,
    (state: AnnotationsState) => state.isAnnotationGroupDeleted
  );

  readonly getIsAnnotationGroupError = createSelector(
    this.getAnnotationsState,
    (state: AnnotationsState) => state.isAnnotationGroupError
  );

  readonly getIsAnnotationScaleUpdated = createSelector(
    this.getAnnotationsState,
    (state: AnnotationsState) => state.isAnnotationScaleUpdated
  );

  readonly getSelectedAnnotationIds = createSelector(this.getAnnotationsState, (state) => state.selectedAnnotationIds);

  private readonly getSelectedAnnotations = createSelector(
    this.getSelectedAnnotationIds,
    this.getAnnotationGroups,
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

  readonly getSelectedAnnotationGroupIds = createSelector(this.getSelectedAnnotations, (selectedAnnotations) => {
    const groupIds = [...new Set(selectedAnnotations.map((annotation) => annotation.groupId))];
    return groupIds;
  });

  readonly getSelectedAnnotationGroups = createSelector(
    this.getSelectedAnnotationGroupIds,
    this.getAnnotationGroups,
    (selectedAnnotationGroupIds, annotationGroups) => {
      return annotationGroups.filter((annotationGroup) => selectedAnnotationGroupIds.includes(annotationGroup.id));
    }
  );

  readonly getSelectionFromExternal = createSelector(this.getAnnotationsState, (state) => state.selectionFromExternal);

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotationGroup = createSelector(this.getSelectedAnnotationGroups, (selectedGroups) => {
    return selectedGroups.length === 1 ? selectedGroups[0] : undefined;
  });

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getAnnotationGroupType = createSelector(this.getSelectedAnnotationGroup, (selectedGroup) => {
    return selectedGroup?.annotations[0].groupType;
  });

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotationStyleId = createSelector(this.getSelectedAnnotationGroup, (state) => {
    return state?.annotations[0]?.groupType === AnnotationGroupType.lineHighlighter
      ? state?.annotations[1]?.styleId
      : state?.annotations[0]?.styleId;
  });

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotationLayerId = createSelector(
    this.getSelectedAnnotationGroup,
    (state) => state?.annotations[0]?.layerId || ''
  );

  /** @deprecated Multiple annotations can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotationId = createSelector(this.getSelectedAnnotationIds, (selectedAnnotationIds) =>
    selectedAnnotationIds?.length > 0 ? selectedAnnotationIds[0] : null
  );

  /** @deprecated Multiple annotations can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotation = createSelector(
    this.getSelectedAnnotationGroup,
    this.getSelectedAnnotationId,
    (selectedAnnotationGroup, selectedAnnotationId) =>
      selectedAnnotationGroup?.annotations.find((annotation) => annotation.id === selectedAnnotationId)
  );

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedCountAnnotations = createSelector(
    this.getSelectedAnnotationGroup,
    this.getSelectedAnnotationId,
    (selectedAnnotation, selectedAnnotationId) => {
      if (selectedAnnotationId && this.isCountedAnnotationGroup(selectedAnnotation)) {
        return selectedAnnotation.annotations.filter(
          (x) => x.id === selectedAnnotationId && x.type === AnnotationType.circle
        );
      }
      return null;
    }
  );

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  private readonly getSelectedConnectedLineCircleAnnotation = createSelector(
    this.getSelectedAnnotationGroup,
    this.getSelectedAnnotationId,
    (selectedAnnotation, selectedAnnotationId) => {
      if (selectedAnnotationId && selectedAnnotation?.annotations[0].groupType === AnnotationGroupType.lengthTakeoff) {
        return selectedAnnotation.annotations.find(
          (annotation) => annotation.id === selectedAnnotationId && annotation.type === AnnotationType.circle
        );
      }
    }
  );

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedGroupAdders = createSelector(this.getSelectedAnnotationGroup, (group) => {
    if (!this.isLengthTakeoffGroup(group)) {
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

  readonly getDrawingCompareMatrix = createSelector(
    this.getAnnotationsState,
    (state) => state.currentDrawingCompareMatrix
  );

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotationHasAdderOrElevation = createSelector(
    this.getSelectedConnectedLineCircleAnnotation,
    (annotation) => {
      if (annotation) {
        if ('adder' in annotation && annotation.adder) {
          return 'adder';
        }

        if ('elevation' in annotation && annotation.elevation) {
          return 'elevation';
        }
      }
      return null;
    }
  );

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedCircleAnnotations = createSelector(
    this.getSelectedAnnotationGroup,
    this.getSelectedAnnotationIds,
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

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotationsAdderElevation = createSelector(
    this.getSelectedAnnotationGroup,
    this.getSelectedAnnotationIds,
    (group, selectedAnnotationIds) => {
      if (!this.isLengthTakeoffGroup(group) || !selectedAnnotationIds.length) {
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

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly getSelectedAnnotationSegmentDetails = createSelector(
    this.getSelectedAnnotationGroup,
    this.getSelectedAnnotationId,
    (selectedAnnotation, selectedAnnotationId) => {
      const groupTypes = [AnnotationGroupType.lengthTakeoff];

      if (selectedAnnotationId && groupTypes.includes(selectedAnnotation?.annotations[0].groupType)) {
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

  readonly getIsEstimatingFilteringEnabled = createSelector(
    this.getAnnotationsState,
    (state) => state.isEstimatingFilteringEnabled
  );

  readonly getCurrentAdderOrElevationValue = createSelector(
    this.getAnnotationsState,
    (state) => state.currentAdderOrElevationValue
  );

  readonly getIsAutoAlignComplete = createSelector(this.getAnnotationsState, (state) => state.isAutoAlignComplete);

  readonly getIsDrawingAlignError = createSelector(this.getAnnotationsState, (state) => state.isDrawingAlignError);

  readonly getFilterTakeoffIds = createSelector(this.getAnnotationsState, (state) => state.filterTakeoffIds);

  readonly getAnyFilterTakeoffIds = createSelector(
    this.getFilterTakeoffIds,
    (filterTakeoffIds) => filterTakeoffIds.length > 0
  );

  readonly getBaseFilters = createSelector(this.getAnnotationsState, (state) => state.baseFilters);

  readonly getFilterableAnnotationGroups = createSelector(this.getVisibleAnnotationGroups, (annotationGroups) => {
    if (!this.selectedSubJob()) {
      return annotationGroups;
    }

    const annotationsGroupsBySubJobOrNonTakeoff = annotationGroups.filter((annotationGroup) => {
      return (
        annotationGroup.subJobId === this.selectedSubJob().id ||
        (annotationGroup.annotations?.length > 0 &&
          !this.annotationObjectInfo.isTakeoffType(annotationGroup.annotations[0]))
      );
    });

    return annotationsGroupsBySubJobOrNonTakeoff;
  });

  readonly getFilteredAnnotationGroups = createSelector(
    this.getFilterableAnnotationGroups,
    this.getFilterTakeoffIds,
    this.getIsEstimatingFilteringEnabled,
    this.getBaseFilters,
    (filterableAnnotationGroups, filterTakeoffIds, isEstimatingFilteringEnabled, baseFilters) => {
      let filteredAnnotationGroups: AnnotationGroup[];

      if (filterTakeoffIds.length > 0 && isEstimatingFilteringEnabled) {
        filteredAnnotationGroups = filterableAnnotationGroups.filter((group) => {
          const estimateLineItemId = 'estimateLineItemId' in group && group.estimateLineItemId;
          return !estimateLineItemId || filterTakeoffIds.includes(estimateLineItemId);
        });
      } else {
        filteredAnnotationGroups = this.filterAnnotationGroupsByBaseFilters(filterableAnnotationGroups, baseFilters);
      }

      return filteredAnnotationGroups;
    }
  );

  private filterAnnotationGroupsByBaseFilters(
    annotationGroups: AnnotationGroup[],
    baseFilters: AnnotationFilterState
  ): AnnotationGroup[] {
    const filteredGroups = annotationGroups.filter((group) => {
      const userId = group.user?.id || UNKNOWN_USER;
      if (!baseFilters.users[userId]?.checked) {
        return false;
      }

      const layerId = group.annotations[0]?.layerId || DEFAULT_LAYER;
      if (!baseFilters.layers[layerId]?.checked) {
        return false;
      }

      const workspaceLabel = 'label' in group.annotations[0] ? group.annotations[0].label : undefined;
      if (workspaceLabel && !baseFilters.workspaces[workspaceLabel]?.checked) {
        return false;
      }

      const groupType = group.annotations[0].groupType;

      if (
        groupType === AnnotationGroupType.pathway &&
        !baseFilters.pathways[(group as PathwayAnnotationGroup).customDescription]?.checked
      ) {
        return false;
      }

      if (
        groupType === AnnotationGroupType.avoidanceArea &&
        !baseFilters.avoidanceAreas[(group as AvoidanceAreaAnnotationGroup).customDescription]?.checked
      ) {
        return false;
      }

      if (this.isNonTakeoff(group)) {
        if (!baseFilters.isNonTakeoffChecked) {
          return false;
        }
      } else if (this.isLinked(group)) {
        if (!baseFilters.isLinkedChecked) {
          return false;
        }
      } else {
        if (!baseFilters.isUnlinkedChecked) {
          return false;
        }
      }

      return true;
    });

    return filteredGroups;
  }

  private isNonTakeoff(group: AnnotationGroup) {
    return group.annotations.some((annotation) => !this.annotationObjectInfo.isTakeoffType(annotation));
  }

  private isLinked(group: AnnotationGroup) {
    return group.annotations.some((annotation) => this.annotationObjectInfo.isLinked(annotation));
  }

  private isCountedAnnotationGroup(
    group: AnnotationGroup
  ): group is LengthTakeoffAnnotationGroup | CountTakeoffAnnotationGroup {
    return (
      group?.annotations[0].groupType === AnnotationGroupType.lengthTakeoff ||
      group?.annotations[0].groupType === AnnotationGroupType.manualCountTakeoff ||
      group?.annotations[0].groupType === AnnotationGroupType.autoCountTakeoff
    );
  }

  private isLengthTakeoffGroup(group: AnnotationGroup): group is LengthTakeoffAnnotationGroup {
    const groupType = group?.annotations[0].groupType;
    return groupType === AnnotationGroupType.lengthTakeoff;
  }
}
