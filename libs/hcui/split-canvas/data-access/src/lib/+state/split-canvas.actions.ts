import { createAction, props } from '@ngrx/store';

export const isCanvasDetached = createAction(
  '[Split Canvas] Canvas Detached',
  props<{ isDetached: boolean }>()
);
