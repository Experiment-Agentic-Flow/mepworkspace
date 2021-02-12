import { createAction, union } from '@ngrx/store';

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
  loadAnnotationsTemplate,
  loadAnnotationsTemplateSuccess: loadAnnotationsTemplateSuccess,
  loadAnnotationsTemplateError
});

export type AnnotationActionsUnion = typeof allAnnotationActions;