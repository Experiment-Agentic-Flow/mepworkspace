import { createAction } from '@ngrx/store';
import { AnnotationGroupSaveObject } from '../../model/src';

export const saveAnnotationGroupsSuccess = createAction(
  '[Annotations API] Save Annotation Groups Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const AnnotationEvents = {
  saveAnnotationGroupsSuccess,
};
