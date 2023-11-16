import { createAction, union } from '@ngrx/store';

export const broadcastedDeleteTakeoffSuccess = createAction(
  '[Broadcasted Annotations] Delete Takeoff Success',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

const allAnnotationBroadcastedActions = union({
  broadcastedDeleteTakeoffSuccess,
});

export type AnnotationBroadcastedActionsUnion = typeof allAnnotationBroadcastedActions;
