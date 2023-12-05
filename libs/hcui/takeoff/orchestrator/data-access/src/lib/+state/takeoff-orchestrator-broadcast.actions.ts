import { createAction, union } from '@ngrx/store';

export const broadcastDeleteTakeoffFailed = createAction(
  '[TakeoffOrchestrator Broadcast] Delete Takeoff Failed',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

const allTakeoffOrchestratorBroadcastActions = union({
  broadcastDeleteTakeoffFailed,
});

export type TakeoffOrchestratorBroadcastActionsUnion = typeof allTakeoffOrchestratorBroadcastActions;
