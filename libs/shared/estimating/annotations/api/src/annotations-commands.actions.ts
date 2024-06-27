import { createAction, union } from '@ngrx/store';
import { AnnotationGroup, AnnotationGroupSaveObject, UnlinkTakeoffId } from '../../model/src';

export const saveAnnotationGroups = createAction(
  '[Annotations API] Save Annotation Groups',

  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const setCurrentAnnotationGroup = createAction(
  '[Annotations API] Update Current Annotation Group',
  (group: AnnotationGroup) => ({ group })
);

export const broadcastLinkAnnotationSuccess = createAction(
  '[Annotations API Broadcast] Link Annotation Success',
  (estimateLineItemId: string, annotationGroupId: string, itemDescription: string) => ({
    estimateLineItemId,
    annotationGroupId,
    itemDescription,
  })
);

export const broadcastUnlinkAnnotationSuccess = createAction(
  '[Annotations API Broadcast] Unlink Annotation Success',
  (unlinkTakeoffIds: UnlinkTakeoffId[]) => ({ unlinkTakeoffIds })
);

export const saveAnnotationGroupBySagaSuccess = createAction(
  '[Annotations API] Save Annotations Group By Saga Success',
  (payload: AnnotationGroup) => ({ payload })
);

export const broadcastSaveAnnotationGroupBySagaSuccess = createAction(
  '[Annotations API Broadcast] Save Annotations Group By Saga Success',
  (payload: AnnotationGroup) => ({ payload })
);

export const cloneAndUnlinkAnnotationsSuccess = createAction('[Annotations API] Clone And Unlink Annotations Success');

export const broadcastDeleteTakeoffSuccess = createAction(
  '[Annotations API Broadcast] Delete Takeoff Success',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

const allAnnotationCommands = union({
  saveAnnotationGroups,
  setCurrentAnnotationGroup,
  broadcastLinkAnnotationSuccess,
  broadcastUnlinkAnnotationSuccess,
  saveAnnotationGroupBySagaSuccess,
  broadcastSaveAnnotationGroupBySagaSuccess,
  cloneAndUnlinkAnnotationsSuccess,
  broadcastDeleteTakeoffSuccess,
});
export type AnnotationCommandsUnion = typeof allAnnotationCommands;
