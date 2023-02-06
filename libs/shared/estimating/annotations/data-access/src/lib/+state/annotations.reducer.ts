import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { Annotation, AnnotationGroup, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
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
  clearSelectedAnnotation,
  clearSelectedAnnotationIds,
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
  setSelectedAnnotation,
  setSelectedAnnotationIds,
  splitSaveAnnotationGroupsSuccess,
  toggleAnnotationDetailsPanel,
  toggleEstimatingFilters,
  toggleRenameCurrentDrawingForm,
  unlinkTakeoffsSuccess,
  updateAnnotationGroup,
  updateAnnotationGroupSuccess,
  updateAnnotationScale,
  updateAnnotationScaleFailure,
  updateAnnotationScaleSuccess,
  updateCurrentAnnotationGroup,
  updateDescriptionsByTakeoffIdsSuccess,
  updateLinkedViewAnnotationSuccess,
  getMeasurementReportData,
  getMeasurementReportDataSuccess,
  getMeasurementReportDataError,
  updateCurrentAdderOrElevationValue,
} from './annotations.actions';

export const ANNOTATIONS_FEATURE_KEY = 'annotations';
export interface AnnotationsState {
  annotationGroups: AnnotationGroup[];
  currentAnnotation: AnnotationGroup;
  isAnnotationGroupUpdated: boolean;
  isAnnotationGroupDeleted: boolean;
  isAnnotationGroupError: boolean;
  activeCommand?: CanvasCommand;
  isAnnotationScaleUpdated: boolean;
  selectedAnnotationGroupId: string;
  selectedAnnotationIds: string[];
  annotationsSaved: {
    annotationGroupIds: string[];
    replacedAnnotationGroups: AnnotationGroup[];
    correlationId: string;
  };
  currentDrawingCompareMatrix: TransformMatrix | {};
  isCloneAndUnlinkAnnotationsComplete: boolean;
  isCloneAndUnlinkAnnotationsError: boolean;
  showRenameCurrentDrawingForm: boolean;
  isDetailsPanelPinned: boolean;
  showAnnotationDetailsPanel: boolean;
  isEstimatingFilteringEnabled: boolean;
  isMeasurementReportInProgress: boolean;
  currentAdderOrElevationValue?: number;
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
    replacedAnnotationGroups: [],
    correlationId: '',
  },
  currentDrawingCompareMatrix: null,
  isCloneAndUnlinkAnnotationsComplete: false,
  isCloneAndUnlinkAnnotationsError: false,
  showRenameCurrentDrawingForm: false,
  isDetailsPanelPinned: false,
  showAnnotationDetailsPanel: false,
  isEstimatingFilteringEnabled: true,
  isMeasurementReportInProgress: false,
  currentAdderOrElevationValue: null,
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
      const newAnnotationGroup: AnnotationGroup = {
        id: action.payload.id || Guid.create().toString(),
        annotations: [],
        drawingId: action.payload.drawingId,
        estimateId: action.payload.estimateId,
        estimateLineItemId: action.payload.estimateLineItemId,
        measureType: action.payload.measureType,
      };
      state = { ...state, currentAnnotation: newAnnotationGroup };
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
        currentAnnotation: null,
      };
      break;
    }

    case saveNonTakeoffAnnotationsSuccess.type: {
      const newState = cloneDeep( state );
      const oldIndex = newState.annotationGroups.findIndex((a) => a.id === action.payload.id);
      const replacedAnnotationGroups: AnnotationGroup[] = [];
      if (oldIndex > -1) {
        const replaced = newState.annotationGroups.splice(oldIndex, 1);
        replacedAnnotationGroups.push(replaced[0]);
      }
      updateMultiPageGroups(newState.annotationGroups, action.payload);
      state = {
        ...newState,
        annotationGroups: [...newState.annotationGroups, action.payload],
        annotationsSaved: buildAnnotationsSaved([action.payload.id], replacedAnnotationGroups),
        currentAnnotation: null,
      };
      break;
    }
    case saveAnnotationGroupsSuccess.type:
    case splitSaveAnnotationGroupsSuccess.type:
    case mergeSaveAnnotationGroupsSuccess.type: {
      const annotationGroups = [...state.annotationGroups];
      const savedGroupIds: string[] = [];

      const replacedAnnotationGroups: AnnotationGroup[] = [];

      action.payload.forEach((saveObject) => {
        const existingIndex = annotationGroups.findIndex(
          (existingGroup) => saveObject.annotationGroup.id === existingGroup.id
        );

        if (existingIndex > -1) {
          if (saveObject.crudOperation === CrudOperation.delete) {
            annotationGroups.splice(existingIndex, 1);
          } else {
            const replaced = annotationGroups[existingIndex];
            replacedAnnotationGroups.push(replaced);
            savedGroupIds.push(saveObject.annotationGroup.id);

            annotationGroups[existingIndex] = saveObject.annotationGroup;
          }
        } else if (saveObject.crudOperation !== CrudOperation.delete) {
          annotationGroups.push(saveObject.annotationGroup);
          savedGroupIds.push(saveObject.annotationGroup.id);
        }
      });

      state = {
        ...state,
        annotationGroups,
        annotationsSaved: buildAnnotationsSaved(savedGroupIds, replacedAnnotationGroups),
      };
      break;
    }
    case saveLinkedViewAnnotationsSuccess.type: {
      const updatedGroups = [...state.annotationGroups];

      action.payload.forEach((saveObject) => {
        const existingIndex = updatedGroups.findIndex(
          (existingGroup) => saveObject.annotationGroup.id === existingGroup.id
        );

        if (existingIndex > -1) {
          updatedGroups[existingIndex] = saveObject.annotationGroup;
        } else {
          updatedGroups.push(saveObject.annotationGroup);
        }
      });

      state = {
        ...state,
        annotationGroups: [...updatedGroups],
      };
      break;
    }
    case deleteLinkedViewAnnotationsSuccess.type: {
      const updatedGroups = [...state.annotationGroups];
      const groupsToDelete = action.payload.map((saveObject) => saveObject.annotationGroup.id);

      const groupsWithItemsRemoved = updatedGroups.filter((group) => !groupsToDelete.some((i) => i === group.id));

      state = {
        ...state,
        annotationGroups: [...groupsWithItemsRemoved],
      };
      break;
    }

    case deleteAnnotationGroupByEstimateLineItemId.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdError.type: {
      state = {
        ...state,
        isAnnotationGroupError: true,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdSuccess.type: {
      const listWithDeletedGroupRemoved = state.annotationGroups.filter(
        (item) => item.estimateLineItemId !== action.payload
      );
      state = {
        ...state,
        annotationGroups: [...listWithDeletedGroupRemoved],
        isAnnotationGroupDeleted: true,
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
      const annotationGroupsWithoutDeleted = state.annotationGroups.filter((group) => {
        if (group.id === deletedGroupId) {
          return false;
        }
        if (
          group.annotations.some((annotation) =>
            annotation.multiDrawingLink?.allCounts?.some((drawingCount) => drawingCount.groupId === deletedGroupId)
          )
        ) {
          return false;
        }
        return true;
      });
      state = {
        ...state,
        annotationGroups: annotationGroupsWithoutDeleted,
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
        annotationsSaved: buildAnnotationsSaved([group.id], replacedAnnotationGroups),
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
    case setSelectedAnnotation.type: {
      state = {
        ...state,
        selectedAnnotationGroupId: action.annotationGroupId,
      };
      break;
    }
    case clearSelectedAnnotation.type: {
      state = {
        ...state,
        selectedAnnotationGroupId: null,
      };
      break;
    }
    case setSelectedAnnotationIds.type: {
      state = {
        ...state,
        selectedAnnotationIds: [...action.annotationIds],
      };
      break;
    }
    case clearSelectedAnnotationIds.type: {
      state = {
        ...state,
        selectedAnnotationIds: [],
      };
      break;
    }
    case setAnnotationsVisibilityByTakeoffIdSuccess.type: {
      const updatedGroups = [...state.annotationGroups];
      let updateAnnotationGroups: AnnotationGroup[] = [];
      action.takeOffIdsByDrawingIds.forEach((takeOffIdsByDrawingId) => {
        const annotationsVisibilityChangedForCurrentDrawing = updatedGroups.some(
          (group) =>
            (!group.multiPageId && group.drawingId === takeOffIdsByDrawingId.drawingId) ||
            (group.multiPageId && group.multiPageId === takeOffIdsByDrawingId.multiPageId)
        );

        if (annotationsVisibilityChangedForCurrentDrawing) {
          takeOffIdsByDrawingId.takeoffIds.forEach((takeoffId) => {
            updateAnnotationGroups.push(...updatedGroups.filter((group) => takeoffId === group.estimateLineItemId));
          });
        }
      });
      updateAnnotationGroups.forEach((group) => {
        const updatedGroup = cloneDeep(group);
        updatedGroup.annotations.forEach((annotation) => {
          annotation.visible = action.isVisible;
          annotation.hidden = !action.isVisible;
        });
        const existingIndex = updatedGroups.findIndex((existingGroup) => existingGroup.id === group.id);
        updatedGroups[existingIndex] = updatedGroup;
      });
      state = {
        ...state,
        annotationGroups: updatedGroups,
      };
      break;
    }
    case setAnnotationsVisibilityByGroupIdsSuccess.type: {
      const updatedGroups = [...state.annotationGroups];
      //can have multiple groups with same multiPageId on the same drawing

      const indexes = updatedGroups
        .map((group, i) =>
          action.groupIds.includes(group.id) || action.groupIds.includes(group.multiPageId) ? i : undefined
        )
        .filter((x) => x !== undefined);
      indexes.forEach((index) => {
        const updatedGroup = cloneDeep(updatedGroups[index]);
        updatedGroup.annotations.forEach((annotation) => {
          annotation.visible = action.isVisible;
          annotation.hidden = !action.isVisible;
        });
        updatedGroups[index] = updatedGroup;
      });
      state = {
        ...state,
        annotationGroups: updatedGroups,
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
      };
      break;
    }
    case automaticallyAlignDrawingsError.type: {
      state = {
        ...state,
        currentDrawingCompareMatrix: {},
      };
      break;
    }
    case manuallyAlignDrawingsError.type: {
      state = {
        ...state,
        currentDrawingCompareMatrix: {},
      };
      break;
    }
    case resetDrawingCompareMatrix.type: {
      state = {
        ...state,
        currentDrawingCompareMatrix: null,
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
    case toggleRenameCurrentDrawingForm.type: {
      state = {
        ...state,
        showRenameCurrentDrawingForm: action.showRenameCurrentDrawingForm,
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
  }
  return state;
}

function buildAnnotationsSaved(
  groupIds: string[],
  replacedAnnotationGroups: AnnotationGroup[]
): AnnotationsState['annotationsSaved'] {
  return {
    annotationGroupIds: groupIds,
    replacedAnnotationGroups,
    correlationId: Guid.create().toString(),
  };
}

function updateMultiPageGroups(annotationGroups: AnnotationGroup[], currentAnnotationGroup: AnnotationGroup) {
  if (currentAnnotationGroup.multiPageId) {
    const multiPageAnnotationGroups: AnnotationGroup[] = annotationGroups
      .filter((annotationGroup) => annotationGroup.multiPageId === currentAnnotationGroup.multiPageId)
      .map((annotationGroup) => cloneDeep(annotationGroup));

    const drawingCounts = currentAnnotationGroup.annotations.find(
      (annotation: Annotation) => annotation.multiDrawingLink
    )?.multiDrawingLink.allCounts;

    multiPageAnnotationGroups.forEach((annotationGroup) => {
      //update drawingCounts
      const connectionPoints = annotationGroup.annotations.filter((annotation) => annotation.multiDrawingLink);
      connectionPoints.forEach((connectionPoint) => {
        connectionPoint.multiDrawingLink.allCounts = drawingCounts;
      });
      //update estinateLineItem and takeoff
      annotationGroup.estimateLineItemId = currentAnnotationGroup.estimateLineItemId;
      annotationGroup.annotations.forEach((annotation) => {
        annotation.takeoffId = currentAnnotationGroup.estimateLineItemId;
      });
      const index = annotationGroups.findIndex((annotationGroups) => annotationGroups.id === annotationGroup.id);
      annotationGroups[index] = annotationGroup;
    });
  }
}
