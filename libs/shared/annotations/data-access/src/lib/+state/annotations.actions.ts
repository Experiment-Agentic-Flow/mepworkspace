import { createAction, union } from '@ngrx/store';
import { Annotation } from '../models/annotation.model';

export const loadAnnotationsTemplate = createAction(
  '[Annotations] Load Annotation Templates'
);
export const loadAnnotationsTemplateSuccess = createAction(
  '[Annotations] Load Annotation Templates Success',
  (payload: Annotation) => ({payload})
);

export const loadAnnotationsTemplateError = createAction(
  '[Annotations] Load Annotation Templates Error',
  (payload: any) => ({payload})
);

const allAnnotationActions = union({  
  loadAnnotationsTemplate,
  loadAnnotationsTemplateSuccess,
  loadAnnotationsTemplateError
});

export type AnnotationActionsUnion = typeof allAnnotationActions;