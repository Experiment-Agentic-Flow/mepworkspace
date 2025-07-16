import { AnnotationCommands, AnnotationCommandsUnion } from '@hcworkspace/shared/estimating/annotations/api';
import {
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CommonContinuationPointProps,
  CommonTakeoffAnnotationProps,
  CrudOperation,
  DEFAULT_LAYER,
  TakeoffAnnotation,
  UNKNOWN_USER,
} from '@hcworkspace/shared/estimating/annotations/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { MeasurementsEvents } from '@hcworkspace/shared/estimating/measurements/api';
import { MeasurementPatch } from '@hcworkspace/shared/estimating/measurements/model';
import { union } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import { cloneDeep } from 'lodash';
import {
  AnnotationActionsUnion,
  annotationsError,
  automaticallyAlignDrawingsError,
  automaticallyAlignDrawingsSuccess,
  clearSelectedAnnotations,
  commitPendingAnnotationGroups,
  commitPendingAnnotationGroupsSuccess,
  deleteAnnotationGroupByEstimateLineItemId,
  deleteAnnotationGroupByEstimateLineItemIdError,
  deleteAnnotationGroupByEstimateLineItemIdSuccess,
  deleteAnnotationGroupById,
  deleteAnnotationGroupByIdError,
  deleteAnnotationGroupByIdSuccess,
  deleteAnnotationGroupsByItemIds,
  deleteAnnotationGroupsByItemIdsError,
  deleteAnnotationGroupsByItemIdsFromTypical,
  deleteAnnotationGroupsByItemIdsFromTypicalError,
  deleteAnnotationGroupsByItemIdsFromTypicalSuccess,
  deleteAnnotationGroupsByItemIdsSuccess,
  deleteLinkedViewAnnotationsSuccess,
  deleteTakeoffSuccess,
  discardPendingAnnotationGroup,
  discardPendingAnnotationGroupsByMultiPageId,
  linkAnnotationSuccess,
  loadDrawingAnnotations,
  loadDrawingAnnotationsSuccess,
  manuallyAlignDrawingsError,
  manuallyAlignDrawingsSuccess,
  mergeSaveAnnotationGroupsSuccess,
  resetCurrentAnnotationGroup,
  resetDrawingCompareMatrix,
  saveAnnotationGroupsSuccess,
  saveLinkedViewAnnotationsSuccess,
  setAnnotationsVisibilityByGroupIdsSuccess,
  setAnnotationsVisibilityByTakeoffIdSuccess,
  setCurrentAnnotationGroup,
  setPendingAnnotationGroups,
  setSelectedAnnotations,
  splitSaveAnnotationGroupsSuccess,
  toggleEstimatingFilters,
  unlinkAnnotationSuccess,
  unlinkTakeoffsSuccess,
  updateAnnotationBaseFilters,
  updateAnnotationFilterCategories,
  updateAnnotationGroup,
  updateAnnotationGroupSuccess,
  updateAnnotationGroupsUpdateTakeoffSagaSuccess,
  updateAnnotationScale,
  updateAnnotationScaleFailure,
  updateAnnotationScaleSuccess,
  updateCurrentAdderOrElevationValue,
  updateDescriptionsByTakeoffIdsSuccess,
  updateFilterTakeoffIds,
  updateLinkedViewAnnotationSuccess,
} from './annotations.actions';

export const ANNOTATIONS_FEATURE_KEY = 'annotations';
export interface AnnotationsState {
  /**
   * The current drawing id for which annotations are loaded/loading (as requested by `loadDrawingAnnotations`).
   */
  drawingId: string | undefined;
  /**
   * Annotation groups for the current drawing id (on the selected drawing, as requested by `loadDrawingAnnotations`).
   */
  annotationGroups: AnnotationGroup[];
  /**
   * * `true` if annotations have loaded at least once for the current drawing id (as requested by `loadDrawingAnnotations`),
   * * `false` otherwise (still loading or failed to load).
   */
  loaded: boolean;
  pendingAnnotationGroupsById: { [groupId: string]: AnnotationGroup };
  annotationGroupsBeingSaved: AnnotationGroup[];
  currentAnnotation: AnnotationGroup;
  promptDeleteLinkedGroupId: string;
  isAnnotationGroupUpdated: boolean;
  isAnnotationGroupDeleted: boolean;
  isAnnotationGroupError: boolean;
  isAnnotationScaleUpdated: boolean;
  selectedAnnotationIds: string[];
  selectionFromExternal: boolean;
  annotationsSaved: {
    annotationGroupIds: string[];
    /**
     * Id of the drawing where one or more annotations were saved
     * (undefined if drawing is unknown - consumers should assume it could be any one or more drawing).
     */
    drawingId: string;
    replacedAnnotationGroups: AnnotationGroup[];
    correlationId: string;
  };
  annotationsDeleted: {
    /**
     * Id of the drawing where one or more annotations were deleted
     * (undefined if drawing is unknown - consumers should assume it could be any one or more drawing).
     */
    drawingId: string;
    correlationId: string;
  };
  currentDrawingCompareMatrix: TransformMatrix | {};
  isEstimatingFilteringEnabled: boolean;
  filterTakeoffIds: string[];
  baseFilters: AnnotationFilterState;
  currentAdderOrElevationValue?: number;
  isAutoAlignComplete: boolean;
  isDrawingAlignError: boolean;
}

export const initialState: AnnotationsState = {
  drawingId: undefined,
  annotationGroups: [],
  loaded: false,
  pendingAnnotationGroupsById: {},
  annotationGroupsBeingSaved: [],
  currentAnnotation: null,
  promptDeleteLinkedGroupId: null,
  isAnnotationGroupUpdated: false,
  isAnnotationGroupDeleted: false,
  isAnnotationGroupError: false,
  isAnnotationScaleUpdated: false,
  selectedAnnotationIds: [],
  selectionFromExternal: false,
  annotationsSaved: {
    annotationGroupIds: [],
    drawingId: '',
    replacedAnnotationGroups: [],
    correlationId: '',
  },
  annotationsDeleted: {
    drawingId: '',
    correlationId: '',
  },
  currentDrawingCompareMatrix: null,
  isEstimatingFilteringEnabled: true,
  filterTakeoffIds: [],
  baseFilters: new AnnotationFilterState(),
  currentAdderOrElevationValue: null,
  isAutoAlignComplete: false,
  isDrawingAlignError: false,
};

export interface AnnotationsPartialState {
  readonly [ANNOTATIONS_FEATURE_KEY]: AnnotationsState;
}

const measurementEvents = union({
  measurementPatched: MeasurementsEvents.measurementPatched,
});
type MeasurementEventsUnion = typeof measurementEvents;

export function annotationsReducer(
  state: AnnotationsState = initialState,
  action: AnnotationActionsUnion | AnnotationCommandsUnion | MeasurementEventsUnion
): AnnotationsState {
  switch (action.type) {
    case AnnotationCommands.setCurrentAnnotationGroup.type:
    case setCurrentAnnotationGroup.type: {
      state = { ...state, currentAnnotation: action.group };
      break;
    }

    case loadDrawingAnnotations.type: {
      if (action.drawingId !== state.drawingId) {
        const baseFilters = cloneDeep(state.baseFilters);
        Object.values(baseFilters.users).forEach((user) => {
          user.isVisible = false;
        });
        Object.values(baseFilters.layers).forEach((layer) => {
          layer.isVisible = false;
        });
        Object.values(baseFilters.workspaces).forEach((workspace) => {
          workspace.isVisible = false;
        });

        state = {
          ...state,
          drawingId: action.drawingId,
          loaded: false,
          annotationGroups: [],
          baseFilters,
        };
      }
      break;
    }

    case loadDrawingAnnotationsSuccess.type: {
      state = {
        ...state,
        annotationGroups: action.annotationGroups,
        loaded: true,
      };
      break;
    }

    case resetCurrentAnnotationGroup.type: {
      state = { ...state, currentAnnotation: null };
      break;
    }

    case commitPendingAnnotationGroupsSuccess.type:
    case AnnotationCommands.syncSavedAnnotationGroups.type: {
      const savedGroups = 'payload' in action ? action.payload : action.groups;
      const annotationGroups = [...state.annotationGroups];
      const replacedAnnotationGroups: AnnotationGroup[] = [];

      savedGroups.forEach((savedGroup) => {
        const oldIndex = annotationGroups.findIndex((a) => a.id === savedGroup.id);
        if (oldIndex > -1) {
          const replaced = annotationGroups[oldIndex];
          replacedAnnotationGroups.push(replaced);

          annotationGroups[oldIndex] = savedGroup;
        } else if (savedGroup.drawingId === state.drawingId) {
          annotationGroups.push(savedGroup);
        }
        updateMultiPageGroups(annotationGroups, savedGroup);
      });

      const filterTakeoffIds =
        state.filterTakeoffIds.length > 0
          ? Array.from(new Set(state.filterTakeoffIds.concat(savedGroups.map((group) => group.estimateLineItemId))))
          : state.filterTakeoffIds;

      state = {
        ...state,
        annotationGroups,
        annotationsSaved: buildAnnotationsSaved(
          savedGroups.map((group) => group.id),
          undefined,
          replacedAnnotationGroups
        ),
        currentAnnotation: null,
        filterTakeoffIds,
      };
      break;
    }

    case setPendingAnnotationGroups.type: {
      const pendingAnnotationGroups = { ...state.pendingAnnotationGroupsById };
      action.groups.forEach((group) => {
        pendingAnnotationGroups[group.id] = group;
      });
      state = {
        ...state,
        pendingAnnotationGroupsById: pendingAnnotationGroups,
      };
      break;
    }
    case commitPendingAnnotationGroups.type: {
      // Moving the pending annotation group to be committed to `annotationGroupsBeingSaved`. If the group was
      // still pending and another save request came in, the newest changes would not be saved to the server (see
      // effects where saves for pending annotations are only applied locally until it's committed).

      const pendingAnnotationGroupsById = { ...state.pendingAnnotationGroupsById };
      let annotationGroupsBeingSaved: AnnotationGroup[] = [];
      action.groups.forEach((group) => {
        delete pendingAnnotationGroupsById[group.id];
        annotationGroupsBeingSaved.push(group);
      });

      state = {
        ...state,
        annotationGroupsBeingSaved: [...state.annotationGroupsBeingSaved, ...annotationGroupsBeingSaved],
        pendingAnnotationGroupsById,
      };
      break;
    }
    case discardPendingAnnotationGroup.type: {
      if (state.pendingAnnotationGroupsById[action.groupId]) {
        const pendingAnnotationGroups = { ...state.pendingAnnotationGroupsById };
        delete pendingAnnotationGroups[action.groupId];
        state = {
          ...state,
          pendingAnnotationGroupsById: pendingAnnotationGroups,
        };
      }
      break;
    }
    case discardPendingAnnotationGroupsByMultiPageId.type: {
      const pendingAnnotationGroups = { ...state.pendingAnnotationGroupsById };
      Object.keys(pendingAnnotationGroups).forEach((groupId) => {
        if (pendingAnnotationGroups[groupId].multiPageId === action.multiPageId) {
          delete pendingAnnotationGroups[groupId];
        }
      });
      state = {
        ...state,
        pendingAnnotationGroupsById: pendingAnnotationGroups,
      };
      break;
    }

    case updateAnnotationGroupsUpdateTakeoffSagaSuccess.type:
    case saveAnnotationGroupsSuccess.type:
    case splitSaveAnnotationGroupsSuccess.type:
    case mergeSaveAnnotationGroupsSuccess.type: {
      // TODO: Generic "saveAnnotationGroupsSuccess" is confusing here, because the payload is
      // set up for use cases that do not exist (for example deleting multiple multi-page groups
      // at a time). I suggest we remove "saveAnnotationGroupsSuccess" and then keep distinct
      // reducer handlers for split, merge, etc.

      const annotationGroups = [...state.annotationGroups];
      const savedGroupIds: string[] = [];
      const savedTakeoffIds: string[] = [];
      const deletedGroupIds: string[] = [];

      const replacedAnnotationGroups: AnnotationGroup[] = [];

      action.payload.forEach((saveObject) => {
        const existingIndex = annotationGroups.findIndex(
          (existingGroup) => saveObject.annotationGroup.id === existingGroup.id
        );

        if (existingIndex > -1) {
          if (saveObject.crudOperation === CrudOperation.delete) {
            annotationGroups.splice(existingIndex, 1);
            deletedGroupIds.push(saveObject.annotationGroup.id);
          } else {
            // if save
            const replaced = annotationGroups[existingIndex];
            replacedAnnotationGroups.push(replaced);
            savedGroupIds.push(saveObject.annotationGroup.id);
            if (saveObject.annotationGroup.estimateLineItemId) {
              savedTakeoffIds.push(saveObject.annotationGroup.estimateLineItemId);
            }

            annotationGroups[existingIndex] = saveObject.annotationGroup;
          }
        } else {
          if (saveObject.crudOperation === CrudOperation.delete) {
            deletedGroupIds.push(saveObject.annotationGroup.id);
          } else {
            // if save
            if (saveObject.annotationGroup.drawingId === state.drawingId) {
              // only show annotations for the current drawing
              annotationGroups.push(saveObject.annotationGroup);
            }

            savedGroupIds.push(saveObject.annotationGroup.id);
            if (saveObject.annotationGroup.estimateLineItemId) {
              savedTakeoffIds.push(saveObject.annotationGroup.estimateLineItemId);
            }
          }
        }
      });

      const drawingId = action.payload.some((x) => x.annotationGroup.multiPageId)
        ? undefined // if multi-page, it saved or deleted groups on other drawings too
        : action.payload[0].annotationGroup.drawingId;

      const annotationsSaved =
        savedGroupIds.length > 0
          ? buildAnnotationsSaved(savedGroupIds, drawingId, replacedAnnotationGroups)
          : state.annotationsSaved;

      const annotationsDeleted =
        deletedGroupIds.length > 0 ? buildAnnotationsDeleted(drawingId, annotationGroups) : state.annotationsDeleted;

      const filterTakeoffIds =
        state.filterTakeoffIds.length > 0
          ? Array.from(new Set(state.filterTakeoffIds.concat(savedTakeoffIds)))
          : state.filterTakeoffIds;

      state = {
        ...state,
        annotationGroups,
        annotationsSaved,
        annotationsDeleted,
        currentAnnotation: null,
        filterTakeoffIds,
      };
      break;
    }
    case saveLinkedViewAnnotationsSuccess.type: {
      const annotationGroups = [...state.annotationGroups];
      const savedGroupIds: string[] = [];

      const replacedAnnotationGroups: AnnotationGroup[] = [];

      action.payload.forEach((saveObject) => {
        const existingIndex = annotationGroups.findIndex(
          (existingGroup) => saveObject.annotationGroup.id === existingGroup.id
        );

        if (existingIndex > -1) {
          const replaced = annotationGroups[existingIndex];
          replacedAnnotationGroups.push(replaced);
          savedGroupIds.push(saveObject.annotationGroup.id);

          annotationGroups[existingIndex] = saveObject.annotationGroup;
        } else {
          savedGroupIds.push(saveObject.annotationGroup.id);

          //Only show linked view annotations for the current drawing
          if (saveObject.annotationGroup.drawingId === state.drawingId) {
            annotationGroups.push(saveObject.annotationGroup);
          }
        }
      });

      const drawingId = undefined; // saving linked views may be also saving a linked view on a different drawing
      const annotationsSaved = buildAnnotationsSaved(savedGroupIds, drawingId, replacedAnnotationGroups);

      state = {
        ...state,
        annotationGroups,
        annotationsSaved,
      };
      break;
    }
    case deleteLinkedViewAnnotationsSuccess.type: {
      const groupIdsToDelete = action.payload.map((saveObject) => saveObject.annotationGroup.id);

      const annotationGroups = state.annotationGroups.filter((group) => {
        if (groupIdsToDelete.some((groupId) => groupId === group.id)) {
          return false;
        }
        return true;
      });

      const drawingId = undefined; // deleting linked views may be also deleting a linked view on a different drawing
      const annotationsDeleted = buildAnnotationsDeleted(drawingId, annotationGroups);

      state = {
        ...state,
        annotationGroups,
        annotationsDeleted,
      };
      break;
    }

    case deleteAnnotationGroupByEstimateLineItemId.type:
    case deleteAnnotationGroupsByItemIdsFromTypical.type:
    case deleteAnnotationGroupsByItemIds.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case updateAnnotationFilterCategories.type: {
      const baseFilters = cloneDeep(state.baseFilters);
      Object.values(baseFilters.users).forEach((x) => (x.isVisible = false));
      Object.values(baseFilters.layers).forEach((x) => (x.isVisible = false));
      Object.values(baseFilters.workspaces).forEach((x) => (x.isVisible = false));
      action.annotationGroups.forEach((group) => {
        if (group.annotations.some((annotation) => annotation.hidden === true)) {
          return;
        }

        const userId = group.user?.id || UNKNOWN_USER;
        if (baseFilters.users[userId]) {
          baseFilters.users[userId].isVisible = true;
        } else {
          baseFilters.users[userId] = { checked: true, isVisible: true };
        }

        const layerId = group.annotations[0].layerId || DEFAULT_LAYER;
        if (baseFilters.layers[layerId]) {
          baseFilters.layers[layerId].isVisible = true;
        } else {
          baseFilters.layers[layerId] = { checked: true, isVisible: true };
        }

        const workspaceLabel = 'label' in group.annotations[0] ? group.annotations[0].label : undefined;
        if (workspaceLabel) {
          if (baseFilters.workspaces[workspaceLabel]) {
            baseFilters.workspaces[workspaceLabel].isVisible = true;
          } else {
            baseFilters.workspaces[workspaceLabel] = { checked: true, isVisible: true };
          }
        }
      });

      state = {
        ...state,
        baseFilters,
      };
      break;
    }
    case updateFilterTakeoffIds.type: {
      const zeroTakeoffIds = action.takeoffIds.length === 0;
      const oneEmptyTakeoffId = action.takeoffIds.length === 1 && action.takeoffIds[0]?.trim().length === 0;
      const enableBaseFilters = zeroTakeoffIds || oneEmptyTakeoffId;

      state = {
        ...state,
        filterTakeoffIds: enableBaseFilters ? [] : action.takeoffIds,
      };
      break;
    }
    case updateAnnotationBaseFilters.type: {
      state = {
        ...state,
        baseFilters: action.baseFilters,
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdError.type:
    case deleteAnnotationGroupsByItemIdsFromTypicalError.type:
    case deleteAnnotationGroupsByItemIdsError.type: {
      state = {
        ...state,
        isAnnotationGroupError: true,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdSuccess.type: {
      let drawingId: string;

      const listWithDeletedGroupRemoved = state.annotationGroups.filter((group) => {
        if (group.estimateLineItemId === action.payload) {
          drawingId = group.multiPageId
            ? undefined // if multi-page, it saved groups on other drawings
            : group.drawingId;
          return false;
        }
        return true;
      });

      const annotationsDeleted = buildAnnotationsDeleted(drawingId, listWithDeletedGroupRemoved);

      state = {
        ...state,
        annotationGroups: [...listWithDeletedGroupRemoved],
        isAnnotationGroupDeleted: true,
        annotationsDeleted,
      };
      break;
    }
    case deleteAnnotationGroupByIdError.type: {
      state = {
        ...state,
        isAnnotationGroupError: true,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupById.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByIdSuccess.type: {
      const deletedGroupId = action.payload;

      let drawingId: string;

      const annotationGroups = state.annotationGroups.filter((group) => {
        if (
          group.id === deletedGroupId ||
          group.annotations.some(
            (annotation) =>
              'multiDrawingLink' in annotation &&
              annotation.multiDrawingLink?.allCounts?.some((drawingCount) => drawingCount.groupId === deletedGroupId)
          )
        ) {
          drawingId = group.multiPageId
            ? undefined // if multi-page, it deleted groups on other drawings
            : group.drawingId;
          return false;
        }
        return true;
      });

      const annotationsDeleted = buildAnnotationsDeleted(drawingId, annotationGroups);

      state = {
        ...state,
        annotationGroups,
        annotationsDeleted,
        isAnnotationGroupDeleted: true,
      };
      break;
    }
    case updateAnnotationGroupSuccess.type: {
      const group = action.payload;
      const updatedList = [...state.annotationGroups];

      const replacedAnnotationGroups: AnnotationGroup[] = [];
      const groupIndex = updatedList.findIndex((x) => x.id === group.id);
      if (groupIndex > -1) {
        const replaced = updatedList.splice(groupIndex, 1);
        replacedAnnotationGroups.push(replaced[0]);
      }

      updateMultiPageGroups(updatedList, action.payload);

      state = {
        ...state,
        annotationGroups: [...updatedList, action.payload],
        annotationsSaved: buildAnnotationsSaved([group.id], group.drawingId, replacedAnnotationGroups),
        isAnnotationGroupUpdated: true,
        currentAnnotation: null,
      };
      break;
    }
    case updateLinkedViewAnnotationSuccess.type: {
      const linkedViewgroups = action.payload;
      const updatedList = [...state.annotationGroups];

      linkedViewgroups.forEach((group) => {
        const groupIndex = updatedList.findIndex((x) => x.id === group.id);
        if (groupIndex > -1) {
          updatedList.splice(groupIndex, 1, group);
        }
      });

      state = {
        ...state,
        annotationGroups: [...updatedList],
      };
      break;
    }
    case updateAnnotationGroup.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupUpdated: false,
      };
      break;
    }
    case annotationsError.type: {
      state = {
        ...state,
        isAnnotationGroupError: true,
      };
      break;
    }
    case updateAnnotationScale.type: {
      state = {
        ...state,
        isAnnotationScaleUpdated: false,
      };
      break;
    }
    case updateAnnotationScaleSuccess.type: {
      state = {
        ...state,
        isAnnotationScaleUpdated: true,
      };
      break;
    }
    case updateAnnotationScaleFailure.type: {
      state = {
        ...state,
        isAnnotationScaleUpdated: false,
      };
      break;
    }
    case setSelectedAnnotations.type: {
      state = {
        ...state,
        selectedAnnotationIds: [...action.annotationIds],
        selectionFromExternal: action.isExternal,
      };
      break;
    }
    case clearSelectedAnnotations.type: {
      state = {
        ...state,
        selectedAnnotationIds: [],
        selectionFromExternal: false,
      };
      break;
    }
    case setAnnotationsVisibilityByTakeoffIdSuccess.type: {
      const annotationGroups = [...state.annotationGroups];
      let updatedAnnotationGroups: AnnotationGroup[] = [];
      action.takeOffIdsByDrawingIds.forEach((takeOffIdsByDrawingId) => {
        const annotationsVisibilityChangedForCurrentDrawing = annotationGroups.some(
          (group) =>
            (!group.multiPageId && group.drawingId === takeOffIdsByDrawingId.drawingId) ||
            (group.multiPageId && group.multiPageId === takeOffIdsByDrawingId.multiPageId)
        );

        if (annotationsVisibilityChangedForCurrentDrawing) {
          takeOffIdsByDrawingId.takeoffIds.forEach((takeoffId) => {
            updatedAnnotationGroups.push(...annotationGroups.filter((group) => takeoffId === group.estimateLineItemId));
          });
        }
      });
      updatedAnnotationGroups.forEach((group) => {
        const updatedGroup = cloneDeep(group);
        updatedGroup.annotations.forEach((annotation) => {
          annotation.visible = action.isVisible;
          annotation.hidden = !action.isVisible;
        });
        const existingIndex = annotationGroups.findIndex((existingGroup) => existingGroup.id === group.id);
        annotationGroups[existingIndex] = updatedGroup;
      });

      let annotationsSaved = state.annotationsSaved;
      let annotationsDeleted = state.annotationsDeleted;
      if (action.isVisible) {
        annotationsSaved = buildAnnotationsSaved(
          annotationGroups.map((g) => g.id),
          undefined,
          updatedAnnotationGroups
        );
      } else {
        annotationsDeleted = buildAnnotationsDeleted(undefined, annotationGroups);
      }
      state = {
        ...state,
        annotationGroups,
        annotationsDeleted,
        annotationsSaved,
      };
      break;
    }
    case setAnnotationsVisibilityByGroupIdsSuccess.type: {
      const annotationGroups = [...state.annotationGroups];
      //can have multiple groups with same multiPageId on the same drawing
      let updatedAnnotationGroups: AnnotationGroup[] = [];

      const indexes = annotationGroups
        .map((group, i) =>
          action.groupIds.includes(group.id) || action.groupIds.includes(group.multiPageId) ? i : undefined
        )
        .filter((x) => x !== undefined);
      indexes.forEach((index) => {
        const updatedGroup = cloneDeep(annotationGroups[index]);

        updatedGroup.annotations.forEach((annotation) => {
          annotation.visible = action.isVisible;
          annotation.hidden = !action.isVisible;
        });

        updatedAnnotationGroups.push(updatedGroup);
        annotationGroups[index] = updatedGroup;
      });

      let annotationsSaved = state.annotationsSaved;
      let annotationsDeleted = state.annotationsDeleted;
      if (action.isVisible) {
        annotationsSaved = buildAnnotationsSaved(
          annotationGroups.map((g) => g.id),
          undefined,
          updatedAnnotationGroups
        );
      } else {
        annotationsDeleted = buildAnnotationsDeleted(undefined, annotationGroups);
      }
      state = {
        ...state,
        annotationGroups,
        annotationsDeleted,
        annotationsSaved,
      };
      break;
    }
    case manuallyAlignDrawingsSuccess.type: {
      const [a, b, tx, c, d, ty] = action.matrix;
      const matrix = {
        a: a,
        b: b,
        c: c,
        d: d,
        tx: tx,
        ty: ty,
      };
      state = {
        ...state,
        currentDrawingCompareMatrix: matrix,
        isDrawingAlignError: false,
      };
      break;
    }
    case automaticallyAlignDrawingsSuccess.type: {
      const [a, b, tx, c, d, ty] = action.matrix;
      const matrix = {
        a: a,
        b: c,
        c: b,
        d: d,
        tx: tx,
        ty: ty,
      };
      state = {
        ...state,
        currentDrawingCompareMatrix: matrix,
        isAutoAlignComplete: true,
        isDrawingAlignError: false,
      };
      break;
    }
    case automaticallyAlignDrawingsError.type: {
      state = {
        ...state,
        currentDrawingCompareMatrix: {},
        isDrawingAlignError: true,
      };
      break;
    }
    case manuallyAlignDrawingsError.type: {
      state = {
        ...state,
        currentDrawingCompareMatrix: {},
        isDrawingAlignError: true,
      };
      break;
    }
    case resetDrawingCompareMatrix.type: {
      state = {
        ...state,
        currentDrawingCompareMatrix: null,
        isAutoAlignComplete: false,
        isDrawingAlignError: false,
      };
      break;
    }
    case unlinkAnnotationSuccess.type:
    case unlinkTakeoffsSuccess.type:
    case AnnotationCommands.syncUnlinkedAnnotationGroup.type: {
      const annotationsGroups = [...state.annotationGroups];

      annotationsGroups.forEach((annotationGroup) => {
        action.unlinkTakeoffIds.forEach((unlink) => {
          if (annotationGroup.estimateLineItemId !== unlink.takeoffId) {
            return;
          }

          if (
            unlink.groupId &&
            annotationGroup.id !== unlink.groupId &&
            annotationGroup.multiPageId !== unlink.groupId
          ) {
            return;
          }

          const annotationGroupClone = cloneDeep(annotationGroup) as AnnotationGroup<TakeoffAnnotation>;
          annotationGroupClone.estimateLineItemId = null;
          annotationGroupClone.description = null;

          annotationGroupClone.annotations.forEach((annotation) => {
            annotation.takeoffId = null;
          });

          const existingIndex = annotationsGroups.findIndex(
            (existingGroup) => existingGroup.id === annotationGroupClone.id
          );
          annotationsGroups[existingIndex] = annotationGroupClone;
        });
      });

      state = {
        ...state,
        annotationGroups: annotationsGroups,
      };
      break;
    }

    case linkAnnotationSuccess.type:
    case AnnotationCommands.syncLinkedAnnotationGroup.type: {
      const annotationGroups = [...state.annotationGroups];
      const linkedAnnotationGroup = annotationGroups.find(
        (annotationGroup) => annotationGroup.id === action.annotationGroupId
      );

      const linkedAnnotationGroupClone = cloneDeep(linkedAnnotationGroup) as AnnotationGroup<TakeoffAnnotation>;
      linkedAnnotationGroupClone.estimateLineItemId = action.estimateLineItemId;
      linkedAnnotationGroupClone.description = action.itemDescription;

      linkedAnnotationGroupClone.annotations.forEach((annotation) => {
        annotation.takeoffId = action.estimateLineItemId;
      });

      const existingIndex = annotationGroups.findIndex(
        (existingGroup) => existingGroup.id === linkedAnnotationGroupClone.id
      );
      annotationGroups[existingIndex] = linkedAnnotationGroupClone;

      state = {
        ...state,
        annotationGroups,
      };
      break;
    }

    case updateDescriptionsByTakeoffIdsSuccess.type: {
      const annotationsGroups = [...state.annotationGroups];

      annotationsGroups.forEach((annotationGroup) => {
        action.payload.forEach((descriptionByTakeoffIds) => {
          descriptionByTakeoffIds.takeoffIds.forEach((takeoffId) => {
            if (annotationGroup.estimateLineItemId !== takeoffId) {
              return;
            }

            const annotationGroupClone: AnnotationGroup = cloneDeep(annotationGroup);
            annotationGroupClone.description = descriptionByTakeoffIds.description;

            const existingIndex = annotationsGroups.findIndex(
              (existingGroup) => existingGroup.id === annotationGroupClone.id
            );
            annotationsGroups[existingIndex] = annotationGroupClone;
          });
        });
      });

      state = {
        ...state,
        annotationGroups: annotationsGroups,
      };
      break;
    }
    case toggleEstimatingFilters.type: {
      state = {
        ...state,
        isEstimatingFilteringEnabled: action.isEstimatingFilteringEnabled,
      };
      break;
    }
    case updateCurrentAdderOrElevationValue.type: {
      state = {
        ...state,
        currentAdderOrElevationValue: action.currentAdderOrElevationValue,
      };
      break;
    }
    case deleteTakeoffSuccess.type:
    case AnnotationCommands.syncDeletedAnnotationGroups.type: {
      const annotationGroups = state.annotationGroups.filter(
        (group) => !action.deletedAnnotationGroupIds.includes(group.id)
      );

      state = {
        ...state,
        annotationGroups,
      };
      break;
    }
    case deleteAnnotationGroupsByItemIdsSuccess.type:
    case deleteAnnotationGroupsByItemIdsFromTypicalSuccess.type:
    case AnnotationCommands.syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess.type: {
      let drawingId: string;

      const listWithDeletedGroupRemoved = state.annotationGroups.filter((group) => {
        if (Array.isArray(action.payload) && action.payload.includes(group.estimateLineItemId)) {
          drawingId = group.multiPageId
            ? undefined // if multi-page, it saved groups on other drawings
            : group.drawingId;
          return false;
        }
        return true;
      });

      const annotationsDeleted = buildAnnotationsDeleted(drawingId, listWithDeletedGroupRemoved);

      state = {
        ...state,
        annotationGroups: [...listWithDeletedGroupRemoved],
        isAnnotationGroupDeleted: true,
        annotationsDeleted,
      };
      break;
    }
    case MeasurementsEvents.measurementPatched.type: {
      const { measurementId, patch } = action;

      let anyChange = false;

      const annotationGroups = state.annotationGroups.map((group) => {
        if (group.multiPageId === measurementId || group.id === measurementId) {
          anyChange = true;
          return applyMeasurementPatchToAnnotationGroup(patch, cloneDeep(group));
        } else {
          return group;
        }
      });

      if (anyChange) {
        state = {
          ...state,
          annotationGroups,
        };
      }
      break;
    }
  }
  return state;
}

function buildAnnotationsSaved(
  groupIds: string[],
  drawingId: string,
  replacedAnnotationGroups: AnnotationGroup[]
): AnnotationsState['annotationsSaved'] {
  return {
    annotationGroupIds: groupIds,
    drawingId,
    replacedAnnotationGroups,
    correlationId: Guid.create().toString(),
  };
}

function buildAnnotationsDeleted(
  drawingId: string,
  remainingAnnotationGroups: AnnotationGroup[]
): AnnotationsState['annotationsDeleted'] {
  return {
    drawingId,
    correlationId: Guid.create().toString(),
  };
}

function updateMultiPageGroups(annotationGroups: AnnotationGroup[], currentAnnotationGroup: AnnotationGroup) {
  if (currentAnnotationGroup.multiPageId) {
    const multiPageAnnotationGroups: AnnotationGroup[] = annotationGroups
      .filter((annotationGroup) => annotationGroup.multiPageId === currentAnnotationGroup.multiPageId)
      .map((annotationGroup) => cloneDeep(annotationGroup));

    const drawingCounts = (
      currentAnnotationGroup.annotations.find(
        (annotation: Annotation) => 'multiDrawingLink' in annotation && annotation.multiDrawingLink
      ) as CommonContinuationPointProps
    )?.multiDrawingLink.allCounts;

    multiPageAnnotationGroups.forEach((annotationGroup) => {
      //update drawingCounts
      annotationGroup.annotations.forEach((annotation) => {
        if ('multiDrawingLink' in annotation && annotation.multiDrawingLink) {
          annotation.multiDrawingLink.allCounts = drawingCounts;
        }
      });

      //update estimateLineItem and takeoff
      annotationGroup.estimateLineItemId = currentAnnotationGroup.estimateLineItemId;
      annotationGroup.annotations.forEach((annotation) => {
        (annotation as CommonTakeoffAnnotationProps).takeoffId = currentAnnotationGroup.estimateLineItemId;
      });

      const index = annotationGroups.findIndex((annotationGroups) => annotationGroups.id === annotationGroup.id);
      annotationGroups[index] = annotationGroup;
    });
  }
}

/**
 * Applies patch (updates properties) in place.
 * @returns the given group
 */
function applyMeasurementPatchToAnnotationGroup(patch: MeasurementPatch, group: AnnotationGroup) {
  if ('annotationDescription' in patch) {
    group.customDescription = patch.annotationDescription;
  }
  if ('layerId' in patch) {
    group.annotations.forEach((annotation) => {
      annotation.layerId = patch.layerId;
    });
  }
  return group;
}

function onSave(previousState: AnnotationsState, saveObjects: AnnotationGroupSaveObject[]): AnnotationsState {
  // TODO: Generic "saveAnnotationGroupsSuccess" is confusing here, because the payload is
  // set up for use cases that do not exist (for example deleting multiple multi-page groups
  // at a time). I suggest we remove "saveAnnotationGroupsSuccess" and then keep distinct
  // reducer handlers for split, merge, etc.

  const annotationGroups = [...previousState.annotationGroups];
  const savedGroupIds: string[] = [];
  const savedTakeoffIds: string[] = [];
  const deletedGroupIds: string[] = [];

  const annotationGroupsBeingSaved = previousState.annotationGroupsBeingSaved.filter((pending) => {
    if (saveObjects.some((saveObject) => saveObject.annotationGroup.id === pending.id)) {
      return false;
    }
    return true;
  });

  const replacedAnnotationGroups: AnnotationGroup[] = [];

  saveObjects.forEach((saveObject) => {
    const existingIndex = annotationGroups.findIndex(
      (existingGroup) => saveObject.annotationGroup.id === existingGroup.id
    );

    if (existingIndex > -1) {
      if (saveObject.crudOperation === CrudOperation.delete) {
        annotationGroups.splice(existingIndex, 1);
        deletedGroupIds.push(saveObject.annotationGroup.id);
      } else {
        // if save
        const replaced = annotationGroups[existingIndex];
        replacedAnnotationGroups.push(replaced);
        savedGroupIds.push(saveObject.annotationGroup.id);
        if (saveObject.annotationGroup.estimateLineItemId) {
          savedTakeoffIds.push(saveObject.annotationGroup.estimateLineItemId);
        }

        annotationGroups[existingIndex] = saveObject.annotationGroup;
      }
    } else {
      if (saveObject.crudOperation === CrudOperation.delete) {
        deletedGroupIds.push(saveObject.annotationGroup.id);
      } else {
        // if save
        if (saveObject.annotationGroup.drawingId === previousState.drawingId) {
          // only show annotations for the current drawing
          annotationGroups.push(saveObject.annotationGroup);
        }

        savedGroupIds.push(saveObject.annotationGroup.id);
        if (saveObject.annotationGroup.estimateLineItemId) {
          savedTakeoffIds.push(saveObject.annotationGroup.estimateLineItemId);
        }
      }
    }
  });

  const drawingId = saveObjects.some((x) => x.annotationGroup.multiPageId)
    ? undefined // if multi-page, it saved or deleted groups on other drawings too
    : saveObjects[0].annotationGroup.drawingId;

  const annotationsSaved =
    savedGroupIds.length > 0
      ? buildAnnotationsSaved(savedGroupIds, drawingId, replacedAnnotationGroups)
      : previousState.annotationsSaved;

  const annotationsDeleted =
    deletedGroupIds.length > 0
      ? buildAnnotationsDeleted(drawingId, annotationGroups)
      : previousState.annotationsDeleted;

  const filterTakeoffIds =
    previousState.filterTakeoffIds.length > 0
      ? Array.from(new Set(previousState.filterTakeoffIds.concat(savedTakeoffIds)))
      : previousState.filterTakeoffIds;

  const nextState = {
    ...previousState,
    annotationGroups,
    annotationsSaved,
    annotationsDeleted,
    annotationGroupsBeingSaved,
    currentAnnotation: null,
    filterTakeoffIds,
  };
  return nextState;
}
