import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';

export const toggleNewVersionOverlay = createAction(
  '[Drawing Compare] Toggle New Version Overlay',
  props<{ value: boolean }>()
);

export const toggleNewVersionToast = createAction(
  '[Drawing Compare] Toggle New Version Toast',
  props<{ value: boolean }>()
);

export const setDrawingCompareAlignmentMode = createAction(
  '[Drawing Compare] Set Drawing Compare Alignment Mode',
  props<{ drawingCompareContextType: DrawingCompareContextType }>()
);

export const setDrawingCompareMode = createAction(
  '[Drawing Compare] Set Drawing Compare Mode',
  props<{ isActive: boolean }>()
);

export const setDrawingCompareConfig = createAction(
  '[Drawing Compare] Set Drawing Compare Config',
  props<{ drawingCompareConfig: DrawingCompareConfig }>()
);

export const setRealignDrawingOverlay = createAction(
  '[Drawing Compare] Set Realign Drawing Overlay',
  props<{ realignDrawingOverlay: DrawingOverlay }>()
);
