import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DrawingsState } from './drawings.reducer';

// Lookup the 'Drawings' feature state managed by NgRx
const getDrawingsState = createFeatureSelector<DrawingsState>('drawings');

const getLoaded = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.loaded
);

const getLoadedScales = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.scalesLoaded
);

const getLoadedUoMs = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.uomsLoaded
);

const getError = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.error
);

const getAllDrawings = createSelector(
  getDrawingsState,
  getLoaded,
  (state: DrawingsState, isLoaded) => {
    return isLoaded ? state.drawingsList : [];
  }
);
const getConvertingDrawings = createSelector(
  getDrawingsState,
  getLoaded,
  (state: DrawingsState, isLoaded) => {
    return isLoaded ? state.conversions : [];
  }
);

const getSelectedId = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.selectedId
);
const getSelectedDrawings = createSelector(
  getAllDrawings,
  getSelectedId,
  (drawings, id) => {
    const result = drawings.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getAllScales = createSelector(
  getDrawingsState,
  getLoadedScales,
  (state: DrawingsState, isLoaded) => {
    return isLoaded ? state.scales : [];
  }
);
const getSelectedScaleId = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.selectedDrawingScaleId
);
const getSelectedDrawingScale = createSelector(
  getAllScales,
  getSelectedScaleId,
  (scales, id) => {
    const result = scales.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getAllUoMs = createSelector(
  getDrawingsState,
  getLoadedUoMs,
  (state: DrawingsState, isLoaded) => {
    return isLoaded ? state.uoms : [];
  }
);
const getSelectedUoMId = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.selectedUoMId
);
const getSelectedUoM = createSelector(
  getAllScales,
  getSelectedUoMId,
  (uoms, id) => {
    const result = uoms.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

export const drawingsQuery = {
  getLoaded,
  getError,
  getAllDrawings,
  getConvertingDrawings,
  getSelectedId,
  getSelectedDrawings,
  getAllScales,
  getSelectedScaleId,
  getSelectedDrawingScale,
  getAllUoMs,
  getSelectedUoMId,
  getSelectedUoM
};
