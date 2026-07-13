import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';


export const drawingCompareActivated = createAction(
  '[Drawing Compare] Activated',
  props<{ drawingCompareConfig: DrawingCompareConfig }>()
);

export const drawingCompareDeactivated = createAction(
  '[Drawing Compare] Deactivated'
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

export const manuallyAlignDrawings = createAction(
  '[Drawing Compare] Manual Align Drawings',
   props<{ drawingPoints: Array<{ key: string; value: number }> }>()
);

export const manuallyAlignDrawingsSuccess = createAction(
  '[Drawing Compare] Manual Align Drawings Success',
  props<{ matrix: Array<number> }>()
);

export const manuallyAlignDrawingsError = createAction('[Drawing Compare] Manual Align Drawings Error');

export const automaticallyAlignDrawings = createAction(
  '[Drawing Compare] Automatic Align Drawings',
  props<{
    image1Url: string,
    image2Url: string,
    features: number,
    percent: number,
    baseMatrix: string,
    rotation: number
  }>()
);

export const automaticallyAlignDrawingsSuccess = createAction(
  '[Drawing Compare] Automatic Align Drawings Success',
  props<{matrix: Array<number>}>()
);

export const automaticallyAlignDrawingsError = createAction('[Drawing Compare] Automatic Align Drawings Error');

export const resetDrawingCompareMatrix = createAction('[Drawing Compare] Reset Drawing Compare Matrix');

export const manualAlignComplete = createAction(
  '[Drawing Compare] Manual Align Complete',
  props<{matrix: TransformMatrix}>()
);

export const setDrawingComparePanelVisible = createAction(
  '[Drawing Compare] Set Panel Visible',
  props<{ visible: boolean }>()
);

export const setActiveOverlay = createAction(
  '[Drawing Compare] Set Active Overlay',
  props<{ overlay: DrawingOverlay }>()
);
