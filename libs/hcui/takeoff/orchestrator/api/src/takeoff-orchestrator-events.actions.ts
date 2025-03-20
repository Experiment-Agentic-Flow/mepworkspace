import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props, union } from '@ngrx/store';

export const updateTakeoffCompleted = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Completed',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const updateTakeoffFailed = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Failed',
  props<{ updateErrorInformation: { errorMessage: string; annotationUpdates?: AnnotationGroup[] } }>()
);

export const TakeoffOrchestratorEvents = {
  updateTakeoffCompleted,
  updateTakeoffFailed,
};

const allTakeoffOrchestratorEvents = union(TakeoffOrchestratorEvents);
export type TakeoffOrchestratorEventsUnion = typeof allTakeoffOrchestratorEvents;
