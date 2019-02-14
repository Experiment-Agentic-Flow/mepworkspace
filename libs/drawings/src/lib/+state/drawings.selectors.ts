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
  (state: DrawingsState) => {
    return state.convertingList;
  }
);

const getAllDrawingScales = createSelector(
  getDrawingsState,
  getLoaded,
  (state: DrawingsState, isLoaded) => {
    if(isLoaded){
      const drawingsWithScale = state.drawingsList.filter(drawing => drawing.scaleId);
      return drawingsWithScale.map(drawing => ({ scale: drawing.scaleId, drawingName: drawing.name + ': '+ drawing.scaleId }));

    }
    return [];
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

const getCalibratedDrawingScale = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.calibratedDrawingScale
);

const getActiveDrawingScale = createSelector(
  getSelectedDrawings,
  getAllScales,
  getSelectedScaleId,
  (drawing, scales, id) => {
    const result = scales.find(it => it['id'] === drawing.scaleId);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getSelectedDrawingScale = createSelector(
  getAllScales,
  getSelectedScaleId,
  (scales, id) => {
    const result = scales.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getSuggestedScale = createSelector(
  getAllScales,
  getCalibratedDrawingScale,
  (scales, calibratedScale) => {

    let closest = null;
    if(calibratedScale){
    closest = scales.reduce(function(prev, curr) {
      return (curr.drawingUoM.isMetric === calibratedScale.drawingUoM.isMetric && Math.abs(curr.drawingLength - calibratedScale.drawingLength) < Math.abs(prev.drawingLength - calibratedScale.drawingLength) ? curr : prev);
    });
    }
    return closest;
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
  getAllDrawingScales,
  getActiveDrawingScale,
  getSelectedScaleId,
  getSelectedDrawingScale,
  getCalibratedDrawingScale,
  getSuggestedScale,
  getAllUoMs,
  getSelectedUoMId,
  getSelectedUoM
};
