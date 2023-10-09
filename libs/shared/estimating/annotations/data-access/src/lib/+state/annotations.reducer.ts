import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import {
  Annotation,
  AnnotationGroup,
  CommonContinuationPointProps,
  CommonTakeoffAnnotationProps,
  CrudOperation,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Guid } from 'guid-typescript';
import cloneDeep from 'lodash/cloneDeep';
import {
  AnnotationActionsUnion,
  annotationsError,
  automaticallyAlignDrawingsError,
  automaticallyAlignDrawingsSuccess,
  cancelRun,
  cancelTakeoff,
  clearActiveCanvasCommand,
  clearSelectedAnnotations,
  cloneAndUnlinkAnnotations,
  cloneAndUnlinkAnnotationsError,
  cloneAndUnlinkAnnotationsSuccess,
  createAnnotationGroup,
  deleteAnnotationGroupByEstimateLineItemId,
  deleteAnnotationGroupByEstimateLineItemIdError,
  deleteAnnotationGroupByEstimateLineItemIdSuccess,
  deleteAnnotationGroupById,
  deleteAnnotationGroupByIdError,
  deleteAnnotationGroupByIdSuccess,
  deleteLinkedViewAnnotationsSuccess,
  deleteTakeoffSuccess,
  getMeasurementReportData,
  getMeasurementReportDataError,
  getMeasurementReportDataSuccess,
  linkAnnotationSuccess,
  loadDrawingAnnotationsSuccess,
  manuallyAlignDrawingsError,
  manuallyAlignDrawingsSuccess,
  mergeSaveAnnotationGroupsSuccess,
  pinAnnotationDetailsPanel,
  resetCurrentTakeoff,
  resetDrawingCompareMatrix,
  saveAnnotationGroupBySagaSuccess,
  saveAnnotationGroupsSuccess,
  saveAnnotationGroupSuccess,
  saveLinkedViewAnnotationsSuccess,
  saveNonTakeoffAnnotationsSuccess,
  setActiveCanvasCommand,
  setAnnotationsVisibilityByGroupIdsSuccess,
  setAnnotationsVisibilityByTakeoffIdSuccess,
  setSelectedAnnotations,
  splitSaveAnnotationGroupsSuccess,
  toggleAnnotationDetailsPanel,
  toggleEstimatingFilters,
  unlinkAnnotationSuccess,
  unlinkTakeoffsSuccess,
  updateAnnotationGroup,
  updateAnnotationGroupSuccess,
  updateAnnotationScale,
  updateAnnotationScaleFailure,
  updateAnnotationScaleSuccess,
  updateCurrentAdderOrElevationValue,
  updateCurrentAnnotationGroup,
  updateDescriptionsByTakeoffIdsSuccess,
  updateLinkedViewAnnotationSuccess,
  deleteAnnotationGroupsByItemIds,
  deleteAnnotationGroupsByItemIdsSuccess,
  deleteAnnotationGroupsByItemIdsError,
} from './annotations.actions';

export const ANNOTATIONS_FEATURE_KEY = 'annotations';
export interface AnnotationsState {
  annotationGroups: AnnotationGroup[];
  currentAnnotation: AnnotationGroup & { measureType: unknown };
  isAnnotationGroupUpdated: boolean;
  isAnnotationGroupDeleted: boolean;
  isAnnotationGroupError: boolean;
  activeCommand?: CanvasCommand;
  isAnnotationScaleUpdated: boolean;
  selectedAnnotationGroupId: string;
  selectedAnnotationIds: string[];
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
  isCloneAndUnlinkAnnotationsComplete: boolean;
  isCloneAndUnlinkAnnotationsError: boolean;
  isDetailsPanelPinned: boolean;
  showAnnotationDetailsPanel: boolean;
  isEstimatingFilteringEnabled: boolean;
  isMeasurementReportInProgress: boolean;
  currentAdderOrElevationValue?: number;
  isAutoAlignComplete: boolean;
  isDrawingAlignError: boolean;
}

export const initialState: AnnotationsState = {
  annotationGroups: [],
  currentAnnotation: null,
  isAnnotationGroupUpdated: false,
  isAnnotationGroupDeleted: false,
  isAnnotationGroupError: false,
  activeCommand: null,
  isAnnotationScaleUpdated: false,
  selectedAnnotationGroupId: null,
  selectedAnnotationIds: [],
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
  isCloneAndUnlinkAnnotationsComplete: false,
  isCloneAndUnlinkAnnotationsError: false,
  isDetailsPanelPinned: false,
  showAnnotationDetailsPanel: false,
  isEstimatingFilteringEnabled: true,
  isMeasurementReportInProgress: false,
  currentAdderOrElevationValue: null,
  isAutoAlignComplete: false,
  isDrawingAlignError: false,
};

export interface AnnotationsPartialState {
  readonly [ANNOTATIONS_FEATURE_KEY]: AnnotationsState;
}

export function annotationsReducer(
  state: AnnotationsState = initialState,
  action: AnnotationActionsUnion
): AnnotationsState {
  switch (action.type) {
    case createAnnotationGroup.type: {
      const currentAnnotation: AnnotationsState['currentAnnotation'] = {
        id: action.payload.id || Guid.create().toString(),
        annotations: [],
        drawingId: action.payload.drawingId,
        estimateId: action.payload.estimateId,
        estimateLineItemId: action.payload.estimateLineItemId,
        measureType: action.payload.measureType,
        description: action.payload.description,
        user: { ...action.payload.user },
      };
      state = { ...state, currentAnnotation };
      break;
    }
    case updateCurrentAnnotationGroup.type: {
      state = { ...state, currentAnnotation: { ...state.currentAnnotation, ...action.payload } };
      break;
    }

    case loadDrawingAnnotationsSuccess.type: {
      state = {
        ...state,
        annotationGroups: action.payload,
      };
      break;
    }

    case cancelRun.type:
    case cancelTakeoff.type:
    case resetCurrentTakeoff.type: {
      state = { ...state, currentAnnotation: null };
      break;
    }

    case saveAnnotationGroupBySagaSuccess.type:
    case saveAnnotationGroupSuccess.type: {
      state = {
        ...state,
        annotationGroups: [...state.annotationGroups, action.payload],
        annotationsSaved: buildAnnotationsSaved([action.payload.id], action.payload.drawingId, []),
        currentAnnotation: null,
      };
      break;
    }

    case saveNonTakeoffAnnotationsSuccess.type: {
      const annotationGroups = [...state.annotationGroups];
      const oldIndex = annotationGroups.findIndex((a) => a.id === action.payload.id);
      const replacedAnnotationGroups: AnnotationGroup[] = [];
      if (oldIndex > -1) {
        const replaced = annotationGroups.splice(oldIndex, 1);
        replacedAnnotationGroups.push(replaced[0]);
      }
      updateMultiPageGroups(annotationGroups, action.payload);
      state = {
        ...state,
        annotationGroups: [...annotationGroups, action.payload],
        annotationsSaved: buildAnnotationsSaved(
          [action.payload.id],
          action.payload.drawingId,
          replacedAnnotationGroups
        ),
        currentAnnotation: null,
      };
      break;
    }

    case saveAnnotationGroupsSuccess.type:
    case splitSaveAnnotationGroupsSuccess.type:
    case mergeSaveAnnotationGroupsSuccess.type: {
      // TODO: Generic "saveAnnotationGroupsSuccess" is confusing here, because the payload is
      // set up for use cases that do not exist (for example deleting multiple multi-page groups
      // at a time). I suggest we remove "saveAnnotationGroupsSuccess" and then keep distinct
      // reducer handlers for split, merge, etc.

      const annotationGroups = [...state.annotationGroups];
      const savedGroupIds: string[] = [];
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

            annotationGroups[existingIndex] = saveObject.annotationGroup as AnnotationGroup;
          }
        } else {
          if (saveObject.crudOperation === CrudOperation.delete) {
            deletedGroupIds.push(saveObject.annotationGroup.id);
          } else {
            // if save
            annotationGroups.push(saveObject.annotationGroup as AnnotationGroup);
            savedGroupIds.push(saveObject.annotationGroup.id);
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

      state = {
        ...state,
        annotationGroups,
        annotationsSaved,
        annotationsDeleted,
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
          replacedAnnotationGroups.push(replaced as AnnotationGroup);
          savedGroupIds.push(saveObject.annotationGroup.id);

          annotationGroups[existingIndex] = saveObject.annotationGroup as AnnotationGroup;
        } else {
          savedGroupIds.push(saveObject.annotationGroup.id);

          annotationGroups.push(saveObject.annotationGroup as AnnotationGroup);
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
    case deleteAnnotationGroupsByItemIds.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdError.type:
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
        selectedAnnotationGroupId: null,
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
    case setActiveCanvasCommand.type: {
      state = {
        ...state,
        activeCommand: action.payload,
      };
      break;
    }
    case clearActiveCanvasCommand.type: {
      state = {
        ...state,
        activeCommand: null,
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
        selectedAnnotationGroupId: action.annotationGroupId,
        selectedAnnotationIds: [...action.annotationIds],
      };
      break;
    }
    case clearSelectedAnnotations.type: {
      state = {
        ...state,
        selectedAnnotationGroupId: null,
        selectedAnnotationIds: [],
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

    case cloneAndUnlinkAnnotations.type: {
      state = {
        ...state,
        isCloneAndUnlinkAnnotationsComplete: false,
        isCloneAndUnlinkAnnotationsError: false,
      };
      break;
    }
    case cloneAndUnlinkAnnotationsSuccess.type: {
      state = {
        ...state,
        isCloneAndUnlinkAnnotationsComplete: true,
      };
      break;
    }
    case cloneAndUnlinkAnnotationsError.type: {
      state = {
        ...state,
        isCloneAndUnlinkAnnotationsError: true,
      };
      break;
    }
    case unlinkAnnotationSuccess.type:
    case unlinkTakeoffsSuccess.type: {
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

          const annotationGroupClone = cloneDeep(annotationGroup);
          annotationGroupClone.estimateLineItemId = null;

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

    case linkAnnotationSuccess.type: {
      const annotationGroups = [...state.annotationGroups];
      const linkedAnnotationGroup = annotationGroups.find(
        (annotationGroup) => annotationGroup.id === action.annotationGroupId
      );

      const linkedAnnotationGroupClone: AnnotationGroup<TakeoffAnnotation> = cloneDeep(linkedAnnotationGroup);
      linkedAnnotationGroupClone.estimateLineItemId = action.estimateLineItemId;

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
    case pinAnnotationDetailsPanel.type: {
      state = {
        ...state,
        isDetailsPanelPinned: action.isAnnotationDetailsPanelPinned,
      };
      break;
    }
    case toggleAnnotationDetailsPanel.type: {
      state = {
        ...state,
        showAnnotationDetailsPanel: action.showAnnotationDetailsPanel,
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
    case getMeasurementReportData.type: {
      state = {
        ...state,
        isMeasurementReportInProgress: true,
      };
      break;
    }
    case getMeasurementReportDataError.type:
    case getMeasurementReportDataSuccess.type: {
      state = {
        ...state,
        isMeasurementReportInProgress: false,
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
    case deleteTakeoffSuccess.type: {
      const annotationGroups = state.annotationGroups.filter((group) => {
        if (group.id === action.deletedAnnotationGroupId) {
          return false;
        }
        return true;
      });

      state = {
        ...state,
        annotationGroups,
        selectedAnnotationGroupId: null,
      };
      break;
    }
    // case deleteAnnotationGroupsByItemIds.type: {
    //   state = {
    //     ...state,
    //     isAnnotationGroupError: false,
    //     isAnnotationGroupDeleted: false,
    //   };
    //   break;
    // }
    // case deleteAnnotationGroupsByItemIdsError.type: {
    //   state = {
    //     ...state,
    //     isAnnotationGroupError: true,
    //     isAnnotationGroupDeleted: false,
    //   };
    //   break;
    // }
    case deleteAnnotationGroupsByItemIdsSuccess.type: {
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
