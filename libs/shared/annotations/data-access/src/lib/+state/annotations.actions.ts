import { createAction, union } from '@ngrx/store';
import { Annotation } from '../models/annotation.model';

export const createAnnotationGroup = createAction(
  '[Annotations] Create AnnotationGroup',
  (payload: any) => ({payload})
);

export const updateCurrentAnnotationGroup = createAction(
    '[Annotations] Update Current AnnotationGroup',
    (payload: any) => ({payload})
);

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

export const cancelTakeoff = createAction(
    '[Annotations] Cancel Takeoff'
)

export const resetCurrentTakeoff = createAction(
     '[Annotations] Reset Current Takeoff'
)

const allAnnotationActions = union({
  // loadAnnotations,
  // loadAnnotationsSuccess,
  // loadAnnotationsError,
  createAnnotationGroup,
  updateCurrentAnnotationGroup,
  loadAnnotationsTemplate,
  loadAnnotationsTemplateSuccess,
  loadAnnotationsTemplateError,
  cancelTakeoff,
  resetCurrentTakeoff
});

export type AnnotationActionsUnion = typeof allAnnotationActions;