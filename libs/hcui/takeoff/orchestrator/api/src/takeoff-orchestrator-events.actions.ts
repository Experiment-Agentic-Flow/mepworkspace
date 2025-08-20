import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props, union } from '@ngrx/store';

export const updateTakeoffSuccess = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Success',
  props<{ annotationGroupSaveObjects: AnnotationGroupSaveObject[]; estimateLineItemIds: string[] }>()
);

export const updateTakeoffFailed = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Failed',
  props<{ errorMessage: string }>()
);

export const updateTakeoffByScaleChangeSuccess = createAction(
  '[TakeoffOrchestrator API] Update Takeoff By Scale Change Success',
  props<{ drawingId: string; newScale: Scale }>()
);

export const updateTakeoffByScaleChangeFailed = createAction(
  '[TakeoffOrchestrator API] Update Takeoff By Scale Change Failed',
  props<{ drawingId: string }>()
);

export const editTypicalSuccess = createAction(
  '[TakeoffOrchestrator API] Edit Typical Success',
  props<{ typicalHeaderId: string; deletedAnnotationGroupIds: string[] }>()
);

// TO DO:
// After TruEst_DEV_ScaleChange is deleted, the updateScaleSuccess actions needs to be removed.
export const updateScaleSuccess = createAction(
  '[TakeoffOrchestrator API] Update Estimate Line Items Scale Success',
  props<{ drawingId: string }>()
);

export const TakeoffOrchestratorEvents = {
  updateTakeoffSuccess,
  updateTakeoffFailed,
  updateTakeoffByScaleChangeSuccess,
  updateTakeoffByScaleChangeFailed,
  updateScaleSuccess,
  editTypicalSuccess,
};

const allTakeoffOrchestratorEvents = union(TakeoffOrchestratorEvents);
export type TakeoffOrchestratorEventsUnion = typeof allTakeoffOrchestratorEvents;
