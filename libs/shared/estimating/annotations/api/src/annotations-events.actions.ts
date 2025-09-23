import { createAction } from '@ngrx/store';
import { AnnotationGroupSaveObject } from '../../model/src';

export const annotationGroupLinked = createAction('[Annotations API] Annotation Group Linked');

export const annotationGroupDeleted = createAction('[Annotations API] Annotation Group Deleted');

export const deleteAnnotationGroupsByItemIdsFromTypicalSuccess = createAction('[Annotations API] Delete Annotation Groups By Item Ids From Typical Success',
  (deletedLineItemIdsWithLinkedAnnotations: string[], typicalHeaderId: string) => ({ deletedLineItemIdsWithLinkedAnnotations, typicalHeaderId })
);

export const deleteAnnotationGroupsByItemIdsFromTypicalError = createAction('[Annotations API] Delete Annotation Groups By Item Ids From Typical Error');

export const saveAnnotationGroupsSuccess = createAction('[Annotations API] Save Annotation Groups Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const AnnotationEvents = {
  annotationGroupLinked,
  annotationGroupDeleted,
  deleteAnnotationGroupsByItemIdsFromTypicalSuccess,
  saveAnnotationGroupsSuccess,
  deleteAnnotationGroupsByItemIdsFromTypicalError,
};
