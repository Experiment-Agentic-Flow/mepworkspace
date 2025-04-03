import { createAction } from '@ngrx/store';

export const annotationClonedAndUnlinked = createAction('[Annotations API] Annotations Cloned And Unlinked');

export const annotationGroupLinked = createAction('[Annotations API] Annotation Group Linked');

export const annotationGroupDeleted = createAction('[Annotations API] Annotation Group Deleted');

export const deleteAnnotationGroupsByItemIdsFromTypicalSuccess = createAction('[Annotations API] Delete Annotation Groups By Item Ids From Typical Success',
  (deletedLineItemIdsWithLinkedAnnotations: string[]) => ({ deletedLineItemIdsWithLinkedAnnotations })
);

export const deleteAnnotationGroupsByItemIdsFromTypicalError = createAction('[Annotations API] Delete Annotation Groups By Item Ids From Typical Error');

export const AnnotationEvents = {
  annotationClonedAndUnlinked,
  annotationGroupLinked,
  annotationGroupDeleted,
  deleteAnnotationGroupsByItemIdsFromTypicalSuccess,
  deleteAnnotationGroupsByItemIdsFromTypicalError,
};
