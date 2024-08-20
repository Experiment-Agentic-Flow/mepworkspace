import { createAction, props } from '@ngrx/store';

export const toggleNewVersionOverlay = createAction(
  '[Drawing Compare] Toggle New Version Overlay',
  props<{ value: boolean }>()
);
