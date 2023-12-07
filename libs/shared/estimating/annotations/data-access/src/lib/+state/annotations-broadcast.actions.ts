import { createAction, union } from '@ngrx/store';

export const broadcastDeleteTakeoffSuccess = createAction(
  '[Annotations Broadcast] Delete Takeoff Success',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

const allAnnotationBroadcastActions = union({
  broadcastDeleteTakeoffSuccess,
});

export type AnnotationBroadcastActionsUnion = typeof allAnnotationBroadcastActions;
