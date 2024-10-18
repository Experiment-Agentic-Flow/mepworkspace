import { createAction, props } from '@ngrx/store';

export const drawingVersionCreated = createAction(
  '[Drawings API Events] Drawing Version Created',
  props<{ activeVersionId: string; inactiveVersionId: string }>()
);

export const drawingSelected = createAction(
  '[Drawings Selection Events] Drawing Selected',
  props<{ drawingId: string }>()
);
