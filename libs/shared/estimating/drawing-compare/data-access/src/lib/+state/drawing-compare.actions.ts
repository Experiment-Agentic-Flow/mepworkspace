import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';


export const closeContext = createAction(
  '[Drawing Compare] Close Context'
);

export const drawingCompareActivated = createAction(
  '[Drawing Compare] Activated',
  props<{ drawingCompareConfig: DrawingCompareConfig }>()
);

export const drawingCompareDeactivated = createAction(
  '[Drawing Compare] Deactivated'
);

export const manualAlignStep1 = createAction(
  '[Drawing Compare] Manual Align Step 1'
);

export const manualAlignStep2 = createAction(
  '[Drawing Compare] Manual Align Step 2'
);

export const startManualAlignment = createAction(
  '[Drawing Compare] Start Manual Alignment'
);

export const cancelManualAlignment = createAction(
  '[Drawing Compare] Cancel Manual Alignment'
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


