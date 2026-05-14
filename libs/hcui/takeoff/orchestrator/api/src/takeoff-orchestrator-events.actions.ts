import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { UpdateTakeoffSagaRequest } from 'libs/hcui/takeoff/orchestrator/model/src/lib/models/update-takeoff-saga-request';
import { createAction, props, union } from '@ngrx/store';

export const updateTakeoffSuccess = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Success',
  props<{ annotationGroupSaveObjects: AnnotationGroupSaveObject[]; estimateLineItemIds: string[] }>()
);

export const updateTakeoffFailed = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Failed',
  props<{ updateTakeoffErrorInformation: { errorMessage?: string } }>()
);

export const updateTakeoffInProgress = createAction(
  '[TakeoffOrchestrator API] Update Takeoff In Progress',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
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

export const editTypicalFailed = createAction(
  '[TakeoffOrchestrator API] Edit Typical Failed',
  props<{ errorMessage: string }>()
);

export const scaleChangeInProgress = createAction(
  '[TakeoffOrchestrator API] Scale Change In Progress',
  props<{ newScale: Scale; drawing: Drawing; scaleMultiplierRatio: number }>()
);

export const TakeoffOrchestratorEvents = {
  updateTakeoffSuccess,
  updateTakeoffFailed,
  updateTakeoffInProgress,
  updateTakeoffByScaleChangeSuccess,
  updateTakeoffByScaleChangeFailed,
  editTypicalSuccess,
  editTypicalFailed,
  scaleChangeInProgress,
};
