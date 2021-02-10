import { createAction, union } from '@ngrx/store';
import { AnnotationGroup } from '../models/annotation-group.model';


// export const loadAnnotations = createAction(
//   '[Annotations] Load Annotations',
//   (estimateId?: string, drawingId?: string) => ({estimateId,drawingId}),
// );
// export const loadAnnotationsSuccess = createAction(
//   '[Annotations] Load Annotations Success',
//   (payload: AnnotationGroup[]) => ({payload})
// );

// export const loadAnnotationsError = createAction(
//   '[Annotations] Load Annotations Error',
//   (payload: any) => ({payload})
// );

export const loadAnnotationsTemplate = createAction(
  '[Annotations] Load Annotation Templates'
);
export const loadAnnotationsTemplateSuccess = createAction(
  '[Annotations] Load Annotation Temnplates Success',
  (payload: any) => ({payload})
);

export const loadAnnotationsTemplateError = createAction(
  '[Annotations] Load Annotation Templates Error',
  (payload: any) => ({payload})
);

const allAnnotationActions = union({
  // loadAnnotations,
  // loadAnnotationsSuccess,
  // loadAnnotationsError,
  loadAnnotationsTemplate,
  loadAnnotationsTemplateSuccess: loadAnnotationsTemplateSuccess,
  loadAnnotationsTemplateError
});

export type AnnotationActionsUnion = typeof allAnnotationActions;