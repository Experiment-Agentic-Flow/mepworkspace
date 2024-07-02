import { createAction } from '@ngrx/store';

export const annotationClonedAndUnlinked = createAction('[Annotations API] Annotations Cloned And Unlinked');

export const annotationGroupLinked = createAction('[Annotations API] Annotation Group Linked');

export const annotationGroupDeleted = createAction(
  '[Annotations API] Annotation Group Deleted'
);


export const AnnotationEvents = {
  annotationClonedAndUnlinked,
  annotationGroupLinked,
  annotationGroupDeleted
};
