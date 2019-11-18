import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CANVAS_FEATURE_KEY, CanvasState } from './canvas.reducer';

// Lookup the 'Canvas' feature state managed by NgRx
const getCanvasState = createFeatureSelector<CanvasState>(CANVAS_FEATURE_KEY);

const getLoaded = createSelector(
  getCanvasState,
  (state: CanvasState) => state.loaded
);
const getError = createSelector(
  getCanvasState,
  (state: CanvasState) => state.error
);

const getAllCanvas = createSelector(
  getCanvasState,
  getLoaded,
  (state: CanvasState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(
  getCanvasState,
  (state: CanvasState) => state.selectedId
);
const getSelectedCanvas = createSelector(
  getAllCanvas,
  getSelectedId,
  (canvas, id) => {
    const result = canvas.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

export const canvasQuery = {
  getLoaded,
  getError,
  getAllCanvas,
  getSelectedCanvas
};
