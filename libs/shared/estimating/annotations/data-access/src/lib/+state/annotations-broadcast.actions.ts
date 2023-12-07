import { createAction, union } from '@ngrx/store';

export const broadcastDeleteTakeoffSuccess = createAction(
  '[Annotations Broadcast] Delete Takeoff Success',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

export const broadcastLinkAnnotationSuccess = createAction(
  '[Annotations Broadcast] Link Annotation Success',
  (estimateLineItemId: string, annotationGroupId: string, itemDescription: string) => ({
    estimateLineItemId,
    annotationGroupId,
    itemDescription,
  })
);

const allAnnotationBroadcastActions = union({
  broadcastDeleteTakeoffSuccess,
  broadcastLinkAnnotationSuccess
});

export type AnnotationBroadcastActionsUnion = typeof allAnnotationBroadcastActions;
