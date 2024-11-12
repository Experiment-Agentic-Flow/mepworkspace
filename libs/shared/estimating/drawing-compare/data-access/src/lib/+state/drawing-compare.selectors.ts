import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DRAWING_COMPARE_FEATURE_KEY, DrawingCompareState } from './drawing-compare.reducer';

export const getDrawingCompareState = createFeatureSelector<DrawingCompareState>(DRAWING_COMPARE_FEATURE_KEY);

export const getShowDrawingComparePanel = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.showDrawingComparePanel
);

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
