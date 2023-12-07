import { createAction, props, union } from '@ngrx/store';

export const broadcastDeleteTakeoffFailed = createAction(
  '[TakeoffOrchestrator Broadcast] Delete Takeoff Failed',
  props<{ annotationGroupId?: string }>()
);

export const broadcastLinkLineItemAnnotationFailed = createAction(
  '[TakeoffOrchestrator Broadcast] Link LineItem Annotation Failed'
);

const allTakeoffOrchestratorBroadcastActions = union({
  broadcastDeleteTakeoffFailed,
  broadcastLinkLineItemAnnotationFailed,
});

export type TakeoffOrchestratorBroadcastActionsUnion = typeof allTakeoffOrchestratorBroadcastActions;
