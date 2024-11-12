import { createAction, props } from '@ngrx/store';

export const toggleDrawingCompareSidePanel = createAction(
  '[Drawing Compare] Toggle Drawing Compare Side Panel',
  props<{ value: boolean }>()
);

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
