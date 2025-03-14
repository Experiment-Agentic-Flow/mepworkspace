import { createAction } from '@ngrx/store';

export const updateTakeoffCompleted = createAction('[TakeoffOrchestrator API] Update Takeoff Completed');

export const updateTakeoffFailed = createAction('[TakeoffOrchestrator API] Update Takeoff Failed');

export const TakeoffOrchestratorEvents = {
  updateTakeoffCompleted,
  updateTakeoffFailed,
};
