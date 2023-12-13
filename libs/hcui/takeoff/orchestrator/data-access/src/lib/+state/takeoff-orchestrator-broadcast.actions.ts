import { createAction, props, union } from '@ngrx/store';

export const broadcastDeleteTakeoffFailed = createAction(
  '[TakeoffOrchestrator Broadcast] Delete Takeoff Failed',
  props<{ deleteErrorInformation: { errorMessage?: string; annotationGroupId?: string } }>()
);

const allTakeoffOrchestratorBroadcastActions = union({
  broadcastDeleteTakeoffFailed,
});

export type TakeoffOrchestratorBroadcastActionsUnion = typeof allTakeoffOrchestratorBroadcastActions;
