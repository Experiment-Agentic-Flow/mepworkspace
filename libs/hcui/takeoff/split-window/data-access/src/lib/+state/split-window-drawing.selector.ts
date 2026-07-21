import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SPLIT_WINDOW_DRAWING_FEATURE_KEY, WindowDrawingState } from './split-window-drawing.reducer';

const getWindowDrawingState = createFeatureSelector<WindowDrawingState>(SPLIT_WINDOW_DRAWING_FEATURE_KEY);

const getIsWindowDrawingDetached = createSelector(getWindowDrawingState, (state) => state.isWindowDrawingDetached);

const getActiveTakeoff = createSelector(getWindowDrawingState, (state) => state.activeTakeoff);

const getIsTwoStageCommit = createSelector(
  getWindowDrawingState,
  (state) => state.activeTakeoff?.isTwoStageCommit ?? false
);

export const windowDrawingQuery = { getIsWindowDrawingDetached, getActiveTakeoff, getIsTwoStageCommit };
