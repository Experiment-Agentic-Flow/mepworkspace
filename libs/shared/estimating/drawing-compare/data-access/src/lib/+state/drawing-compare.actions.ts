import { createAction, props } from '@ngrx/store';

export const toggleNewVersionOverlay = createAction(
  '[Drawing Compare] Toggle New Version Overlay',
  props<{ value: boolean }>()
);

export const toggleNewVersionToast = createAction(
  '[Drawing Compare] Toggle New Version Toast',
  props<{ value: boolean }>()
);

export const setDrawingCompareMode = createAction(
  '[Drawing Compare] Drawing Compare Mode',
  props<{ isActive: boolean }>()
);
