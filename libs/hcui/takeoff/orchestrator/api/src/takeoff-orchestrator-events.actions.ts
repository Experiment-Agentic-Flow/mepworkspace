import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, union } from '@ngrx/store';

export const updateTakeoffCompleted = createAction(
  '[TakeoffOrchestrator API] Update Takeoff Completed',
  (payload: AnnotationGroup) => ({ payload })
);

export const updateTakeoffFailed = createAction('[TakeoffOrchestrator API] Update Takeoff Failed');

export const TakeoffOrchestratorEvents = {
  updateTakeoffCompleted,
  updateTakeoffFailed,
};

const allTakeoffOrchestratorEvents = union(TakeoffOrchestratorEvents);
export type TakeoffOrchestratorEventsUnion = typeof allTakeoffOrchestratorEvents;
