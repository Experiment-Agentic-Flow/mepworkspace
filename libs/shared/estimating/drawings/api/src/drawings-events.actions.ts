import { createAction, props } from '@ngrx/store';

export const drawingVersionCreated = createAction(
  '[Drawings API Events] Drawing Version Created',
  props<{ activeVersionId: string; inactiveVersionId: string }>()
);

export const drawingSelected = createAction(
  '[Drawings API Events] Drawing Selected',
  props<{ drawingId: string }>()
);

export const drawingsPageInitialized = createAction(
  '[Drawings] Drawings Page Initialized',
  props<{ estimateId: string; }>()
);

export const drawingsPageDestroyed = createAction(
  '[Drawings] Drawings Page Destroyed',
  props<{ estimateId: string; }>()
);

export const updateEstimateItemsScale = createAction(
  '[Drawings] Update Estimate Items Scale',
  props<{ drawingId: string; scaleMultiplierRatio: number }>()
);