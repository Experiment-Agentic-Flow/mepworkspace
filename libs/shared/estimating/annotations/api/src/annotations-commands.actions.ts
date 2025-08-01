import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, union } from '@ngrx/store';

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

export const syncSavedAnnotationGroups = createAction(
  '[Annotations API] Sync Saved Annotation Groups',
  (payload: AnnotationGroup[]) => ({ payload })
);

export const syncDeletedAnnotationGroups = createAction(
  '[Annotations API] Sync Delete Annotation Group',
  (deletedAnnotationGroupIds: string[]) => ({ deletedAnnotationGroupIds })
);

export const deleteAnnotationGroupsByItemIdsFromTypical = createAction(
  '[Annotations API] Delete Annotation Groups By Item Ids From Typical',
  (deletedLineItemIdsWithLinkedAnnotations: string[]) => ({ deletedLineItemIdsWithLinkedAnnotations })
);

export const updateAnnotationGroupsUpdateTakeoffSagaSuccess = createAction(
  '[Annotations API] Update Annotation Group Update Takeoff Saga Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess = createAction(
  '[Annotations API] Sync Delete Annotation Groups By Item Ids From Typical Success',
  (payload: string[]) => ({ payload })
);

export const reloadAnnotationGroups = createAction('[Annotations API] Reload Annotation Groups');

export const editTypicalSuccess = createAction(
  '[Annotations API] Edit Typical Success',
  (deletedAnnotationGroupIds: string[]) => ({ deletedAnnotationGroupIds })
);

export const syncDeletedTypicalAnnotationGroups = createAction(
  '[Annotations API] Sync Deleted Typical Annotation Groups',
  (deletedAnnotationGroupIds: string[]) => ({ deletedAnnotationGroupIds })
);

export const AnnotationCommands = {
  saveAnnotationGroups,
  setCurrentAnnotationGroup,
  syncLinkedAnnotationGroup,
  syncUnlinkedAnnotationGroup,
  syncSavedAnnotationGroups,
  syncDeletedAnnotationGroups,
  deleteAnnotationGroupsByItemIdsFromTypical,
  updateAnnotationGroupsUpdateTakeoffSagaSuccess,
  syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess,
  reloadAnnotationGroups,
  editTypicalSuccess,
  syncDeletedTypicalAnnotationGroups,
};

const allAnnotationCommands = union(AnnotationCommands);
export type AnnotationCommandsUnion = typeof allAnnotationCommands;
