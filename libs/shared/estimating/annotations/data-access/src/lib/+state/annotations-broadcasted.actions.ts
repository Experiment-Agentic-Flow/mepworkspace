import { createAction, union } from '@ngrx/store';

export const broadcastedDeleteTakeoffSuccess = createAction(
  '[Broadcasted Annotations] Delete Takeoff Success',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

export const broadcastedDeleteTakeoffFailure = createAction('[Broadcasted Annotations] Delete Takeoff Failure');

export const broadcastedLinkAnnotationSuccess = createAction(
  '[Broadcasted Annotations] Link Annotation Success',
  (estimateLineItemId: string, annotationGroupId: string, itemDescription: string) => ({
    estimateLineItemId,
    annotationGroupId,
    itemDescription,
  })
);


const allAnnotationBroadcastedActions = union({
  broadcastedDeleteTakeoffSuccess,
  broadcastedDeleteTakeoffFailure,
  broadcastedLinkAnnotationSuccess
});

export type AnnotationBroadcastedActionsUnion = typeof allAnnotationBroadcastedActions;
