import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props, union } from '@ngrx/store';

export const updateTakeoffSuccess = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Success',
  props<{ annotationGroupSaveObjects: AnnotationGroupSaveObject[] }>()
);

export const updateTakeoffFailed = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Failed',
  props<{ errorMessage: string }>()
);

export const updateTakeoffByScaleChangeSuccess = createAction(
  '[TakeoffOrchestrator API] Update Takeoff By Scale Change Success',
  props<{ drawingId: string; newScale: Scale }>()
);

export const TakeoffOrchestratorEvents = {
  updateTakeoffSuccess,
  updateTakeoffFailed,
  updateTakeoffByScaleChangeSuccess
};

const allTakeoffOrchestratorEvents = union(TakeoffOrchestratorEvents);
export type TakeoffOrchestratorEventsUnion = typeof allTakeoffOrchestratorEvents;
