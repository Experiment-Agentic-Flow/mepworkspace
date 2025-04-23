import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props, union } from '@ngrx/store';

export const updateTakeoffSuccess = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Completed',
  props<{ annotationGroupSaveObjects: AnnotationGroupSaveObject[] }>()
);

export const updateTakeoffFailed = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Failed',
  props<{ errorMessage: string }>()
);

export const TakeoffOrchestratorEvents = {
  updateTakeoffSuccess,
  updateTakeoffFailed,
};

const allTakeoffOrchestratorEvents = union(TakeoffOrchestratorEvents);
export type TakeoffOrchestratorEventsUnion = typeof allTakeoffOrchestratorEvents;
