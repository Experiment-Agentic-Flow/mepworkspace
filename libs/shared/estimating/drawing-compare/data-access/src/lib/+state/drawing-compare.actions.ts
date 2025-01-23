import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';

export const drawingCompareActivated = createAction(
  '[Drawing Compare] Activated',
  props<{ drawingCompareConfig: DrawingCompareConfig }>()
);

export const drawingCompareDeactivated = createAction(
  '[Drawing Compare] Deactivated'
);

export const manualAlignNext = createAction(
  '[Drawing Compare] Manual Align Next',
);

export const manualAlignNextComplete = createAction(
  '[Drawing Compare] Manual Align Next Complete'
);

export const realignDrawingActivated = createAction(
  '[Drawing Compare] Realign Drawing Activated',
  props<{ realignDrawingOverlay: DrawingOverlay }>()
);

export const realignDrawingDeactivated = createAction(
  '[Drawing Compare] Realign Drawing Deactivated'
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
  '[Drawing Compare] Set Drawing Compare Mode',
  props<{ isActive: boolean }>()
);
