import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { createAction, props } from '@ngrx/store';
import { GraphicalTakeoffEntity } from './graphical-takeoff.models';

export const saveAnnotations = createAction(
  '[GraphicalTakeoff] Save Annotations',
  props<{ annotationGroup: AnnotationGroup }>()
);

export const saveAnnotationsSuccess = createAction(
  '[GraphicalTakeoff] Save Annotations Success',
  //props<{ data: any }>()
);

export const saveAnnotationsFailure = createAction(
  '[GraphicalTakeoff] Save Annotations Failure',
  // props<{ error: any }>()
);
