import { createAction, union } from '@ngrx/store';

export const broadcastedDeleteTakeoffSuccess = createAction(
  '[Broadcasted Annotations] Delete Takeoff Success',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

export const broadcastedDeleteTakeoffFailure = createAction('[Broadcasted Annotations] Delete Takeoff Failure');

const allAnnotationBroadcastedActions = union({
  broadcastedDeleteTakeoffSuccess,
  broadcastedDeleteTakeoffFailure,
});

export type AnnotationBroadcastedActionsUnion = typeof allAnnotationBroadcastedActions;
