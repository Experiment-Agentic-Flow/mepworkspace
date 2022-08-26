import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { createAction, props } from '@ngrx/store';

export const saveAnnotations = createAction(
  '[GraphicalTakeoff] Save Annotations',
  props<{ annotationGroup: AnnotationGroup }>()
);

export const saveAnnotationsSuccess = createAction('[GraphicalTakeoff] Save Annotations Success');

export const saveAnnotationsFailure = createAction('[GraphicalTakeoff] Save Annotations Failure');
