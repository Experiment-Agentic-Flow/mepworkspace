import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DRAWING_COMPARE_FEATURE_KEY, DrawingCompareState } from './drawing-compare.reducer';

export const getDrawingCompareState = createFeatureSelector<DrawingCompareState>(DRAWING_COMPARE_FEATURE_KEY);

export const getNewVersionOverlayToggle = createSelector(
  getDrawingCompareState,
  (state: DrawingCompareState) => state.newVersionOverlayToggle
);
