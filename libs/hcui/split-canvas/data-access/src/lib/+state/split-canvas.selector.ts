import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SPLIT_CANVAS_FEATURE_KEY, SplitCanvasState } from './split-canvas.reducer';

const getSplitCanvasState = createFeatureSelector<SplitCanvasState>(SPLIT_CANVAS_FEATURE_KEY);

const getIsCanvasDetached = createSelector(getSplitCanvasState, (state) => state.isDetached);

export const splitCanvasQuery = { getIsCanvasDetached };
