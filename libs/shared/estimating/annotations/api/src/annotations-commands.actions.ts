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

export const syncLinkedAnnotationGroup = createAction(
  '[Annotations API Broadcast] Sync Linked Annotation Group',
  (estimateLineItemId: string, annotationGroupId: string, itemDescription: string) => ({
    estimateLineItemId,
    annotationGroupId,
    itemDescription,
  })
);

export const syncUnlinkedAnnotationGroup = createAction(
  '[Annotations API Broadcast] Sync Unlink Annotation Group',
  (unlinkTakeoffIds: UnlinkTakeoffId[]) => ({ unlinkTakeoffIds })
);

export const syncSavedAnnotationGroup = createAction(
  '[Annotations API] Save Annotations Group By Saga Success',
  (payload: AnnotationGroup) => ({ payload })
);

export const broadcastSyncSavedAnnotationGroup = createAction(
  '[Annotations API Broadcast] Save Annotations Group By Saga Success',
  (payload: AnnotationGroup) => ({ payload })
);

export const syncDeletedAnnotationGroup = createAction(
  '[Annotations API Broadcast] Sync Delete Annotation Group',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

export const AnnotationCommands = {
  saveAnnotationGroups,
  setCurrentAnnotationGroup,
  syncLinkedAnnotationGroup,
  syncUnlinkedAnnotationGroup,
  syncSavedAnnotationGroup,
  broadcastSyncSavedAnnotationGroup,
  syncDeletedAnnotationGroup,
};

const allAnnotationCommands = union(AnnotationCommands);
export type AnnotationCommandsUnion = typeof allAnnotationCommands;
