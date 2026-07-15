import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DRAWING_COMPARE_FEATURE_KEY, DrawingCompareState } from './drawing-compare.reducer';

export const getDrawingCompareState = createFeatureSelector<DrawingCompareState>(DRAWING_COMPARE_FEATURE_KEY);

export const getShowNewVersionOverlay = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.showNewVersionOverlay
);

export const getShowNewVersionToast = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.showNewVersionToast
);

export const getDrawingCompareMode = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.drawingCompareMode
);

export const getDrawingCompareConfig = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.drawingCompareConfig
);

export const getRealignDrawingOverlay = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.realignDrawingOverlay
);

export const getManualAlignmentInProgress = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.manualAlignmentInProgress
);

export const getDrawingCompareMatrix = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.currentDrawingCompareMatrix
);

export const getIsAutoAlignComplete = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.isAutoAlignComplete
);

export const getIsDrawingAlignError = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.isDrawingAlignError
);

export const getDrawingComparePanelVisible = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.drawingComparePanelVisible
);

export const getActiveOverlay = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.activeOverlay
);
