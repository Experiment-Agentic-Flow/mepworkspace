import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, union } from '@ngrx/store';
import { AnnotationGroupPersistenceData } from './annotations-api';

export const syncSaveAnnotationGroupsSuccess = createAction(
  '[Annotations API] Sync Save Annotation Groups',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const syncLinkedAnnotationGroup = createAction(
  '[Annotations API] Sync Linked Annotation Group',
  (estimateLineItemId: string, measurementId: string, itemDescription: string) => ({
    estimateLineItemId,
    measurementId,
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
  (deletedMeasurementIds: string[]) => ({ deletedMeasurementIds })
);

export const deleteAnnotationGroupsByItemIdsFromTypical = createAction(
  '[Annotations API] Delete Annotation Groups By Item Ids From Typical',
  (deletedLineItemIdsWithLinkedAnnotations: string[], typicalHeaderId: string) => ({
    deletedLineItemIdsWithLinkedAnnotations,
    typicalHeaderId,
  })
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
export const loadAnnotationGroupsForDrawing = createAction(
  '[Annotations API] Load Annotation Groups For Drawing',
  (drawingId: string) => ({ drawingId })
);

export const linkedAnnotationGroupsPersistenceRequiresHandling = createAction(
  '[Annotations API] Linked Annotation Groups Persistence Requires Handling',
  (data: AnnotationGroupPersistenceData) => ({
    data,
  })
);

export const AnnotationCommands = {
  linkedAnnotationGroupsPersistenceRequiresHandling,
  syncSaveAnnotationGroupsSuccess,
  syncLinkedAnnotationGroup,
  syncUnlinkedAnnotationGroup,
  syncSavedAnnotationGroups,
  syncDeletedAnnotationGroups,
  deleteAnnotationGroupsByItemIdsFromTypical,
  updateAnnotationGroupsUpdateTakeoffSagaSuccess,
  syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess,
  reloadAnnotationGroups,
  loadAnnotationGroupsForDrawing,
};

const allAnnotationCommands = union(AnnotationCommands);
export type AnnotationCommandsUnion = typeof allAnnotationCommands;
