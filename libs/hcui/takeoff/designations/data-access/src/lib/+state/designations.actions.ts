import { createAction, props } from '@ngrx/store';

export const designationsActivated = createAction(
  '[Designations] Activated',
  props<{ categoryId: string }>()
);

export const designationsDeactivated = createAction(
  '[Designations] Deactivated'
);
