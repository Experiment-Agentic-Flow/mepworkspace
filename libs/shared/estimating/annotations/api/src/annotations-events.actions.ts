import { createAction } from '@ngrx/store';

export const cloneAndUnlinkAnnotationsSuccess = createAction('[Annotations API] Clone And Unlink Annotations Success');

export const AnnotationEvents = {
  cloneAndUnlinkAnnotationsSuccess,
};
