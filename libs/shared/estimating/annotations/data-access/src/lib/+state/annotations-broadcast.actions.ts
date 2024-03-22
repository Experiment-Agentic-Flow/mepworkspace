import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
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

export const broadcastUnlinkAnnotationSuccess = createAction(
  '[Annotations Broadcast] Unlink Annotation Success',
  (unlinkTakeoffIds: UnlinkTakeoffId[]) => ({ unlinkTakeoffIds })
);

export const broadcastCloneAndUnlinkAnnotationSuccess = createAction(
  '[Annotations Broadcast] Clone And Unlink Annotation Success'
);

const allAnnotationBroadcastActions = union({
  broadcastDeleteTakeoffSuccess,
  broadcastLinkAnnotationSuccess,
  broadcastUnlinkAnnotationSuccess,
  broadcastCloneAndUnlinkAnnotationSuccess,
});

export type AnnotationBroadcastActionsUnion = typeof allAnnotationBroadcastActions;
