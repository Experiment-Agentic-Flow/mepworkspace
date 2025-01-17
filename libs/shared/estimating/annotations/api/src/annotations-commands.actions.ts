import { createAction, union } from '@ngrx/store';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';

export const saveAnnotationGroups = createAction(
  '[Annotations API] Save Annotation Groups',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const setCurrentAnnotationGroup = createAction(
  '[Annotations API] Update Current Annotation Group',
  (group: AnnotationGroup) => ({ group })
);

export const syncLinkedAnnotationGroup = createAction(
  '[Annotations API] Sync Linked Annotation Group',
  (estimateLineItemId: string, annotationGroupId: string, itemDescription: string) => ({
    estimateLineItemId,
    annotationGroupId,
    itemDescription,
  })
);

export const syncUnlinkedAnnotationGroup = createAction(
  '[Annotations API] Sync Unlink Annotation Group',
  (unlinkTakeoffIds: UnlinkTakeoffId[]) => ({ unlinkTakeoffIds })
);

export const syncSavedAnnotationGroup = createAction(
  '[Annotations API] Sync Saved Annotation Group',
  (payload: AnnotationGroup) => ({ payload })
);

export const syncDeletedAnnotationGroup = createAction(
  '[Annotations API] Sync Delete Annotation Group',
  (deletedAnnotationGroupId: string) => ({ deletedAnnotationGroupId })
);

export const deleteAnnotationGroupsByIds = createAction(
  '[Annotations API] Delete Annotation Groups By Ids',
  (annotationGroupIds: string[]) => ({ annotationGroupIds })
);

export const AnnotationCommands = {
  saveAnnotationGroups,
  setCurrentAnnotationGroup,
  syncLinkedAnnotationGroup,
  syncUnlinkedAnnotationGroup,
  syncSavedAnnotationGroup,
  syncDeletedAnnotationGroup,
  deleteAnnotationGroupsByIds,
};

const allAnnotationCommands = union(AnnotationCommands);
export type AnnotationCommandsUnion = typeof allAnnotationCommands;
