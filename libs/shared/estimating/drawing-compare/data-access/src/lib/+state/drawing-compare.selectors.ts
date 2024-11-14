import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DRAWING_COMPARE_FEATURE_KEY, DrawingCompareState } from './drawing-compare.reducer';

export const getDrawingCompareState = createFeatureSelector<DrawingCompareState>(DRAWING_COMPARE_FEATURE_KEY);

export const getShowNewVersionOverlay = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.showNewVersionOverlay
);

export const getDrawingCompareMode = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.drawingCompareMode
);
