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
  '[Annotations] Load Annotation Temnplates Success',
  (payload: any) => ({payload})
);

export const loadAnnotationsTemplateError = createAction(
  '[Annotations] Load Annotation Templates Error',
  (payload: any) => ({payload})
);

export const cancelTakeoff = createAction(
    '[Annotations] Cancel Takeoff'
)

const allAnnotationActions = union({
  // loadAnnotations,
  // loadAnnotationsSuccess,
  // loadAnnotationsError,
  createAnnotationGroup,
  updateCurrentAnnotationGroup,
  loadAnnotationsTemplate,
  loadAnnotationsTemplateSuccess: loadAnnotationsTemplateSuccess,
  loadAnnotationsTemplateError,
  cancelTakeoff
});

export type AnnotationActionsUnion = typeof allAnnotationActions;