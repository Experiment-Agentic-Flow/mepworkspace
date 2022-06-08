import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TakeoffState, TAKEOFF_FEATURE_KEY } from './takeoff.reducer';

// Lookup the 'Takeoff' feature state managed by NgRx
const getTakeoffState = createFeatureSelector<TakeoffState>(TAKEOFF_FEATURE_KEY);

const getLoaded = createSelector(
  getTakeoffState,
  (state: TakeoffState) => state.loaded
);
const getError = createSelector(
  getTakeoffState,
  (state: TakeoffState) => state.error
);

const getAllTakeoff = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);

const getLuckinsTakeoffItems = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.uniqueLuckinsTakeoffItems : [];
  }
);

const getCanvasMetrics = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.canvasMetrics : [];
  }
);

const getAuditTrail = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.auditTrail : [];
  }
);

const getTakeoffSaving = createSelector(
  getTakeoffState,
  (state: TakeoffState) => {
    return state.takeoffSaving;
  }
);

const getCustomSizeCreated = createSelector(
  getTakeoffState,
  (state: TakeoffState) => {
    return state.customSize;
  }
);

const getTakeoffDeleting = createSelector(
  getTakeoffState,
  (state: TakeoffState) => {
    return state.takeoffDeleting;
  }
);

const getSelectedId = createSelector(
  getTakeoffState,
  (state: TakeoffState) => state.selectedId
);

const getSelectedTakeoff = createSelector(
  getAllTakeoff,
  getSelectedId,
  (takeoff, id) => {
    const result = takeoff.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getTakeoffCanvasCommands = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.canvasCommands : [];
  }
);

const getActiveCanvasCommand = createSelector(
  getTakeoffState,  
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.activeCommand : null;
  }
);

const getActiveCanvasCommandNewGraphical = createSelector(
  getTakeoffState,
  (state: TakeoffState) => {
    return state.activeCommand;
  }
);

const getFooterPriceTotal = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? (state.footerPriceTotal ? state.footerPriceTotal : 0) : 0;
  }
);

const getFooterLaborTotal = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? (state.footerLaborTotal ? state.footerLaborTotal : 0) : 0;
  }
);

const getRunActive = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.runActive : false;
  }
);

const getRunValid = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.runValid : false;
  }
);

const getNewRun = createSelector(
  getTakeoffState,
  getLoaded,
  (state: TakeoffState, isLoaded) => {
    return isLoaded ? state.newRun : null;
  }
);

const getIsTicksheetCollapsed = createSelector(
  getTakeoffState,
  (state: TakeoffState) => state.isTicksheetCollapsed
);

export const takeoffQuery = {
  getLoaded,
  getError,
  getAllTakeoff,
  getSelectedTakeoff,
  getTakeoffCanvasCommands,
  getActiveCanvasCommand,
  getActiveCanvasCommandNewGraphical,
  getFooterPriceTotal,
  getFooterLaborTotal,
  getCanvasMetrics,
  getAuditTrail,
  getTakeoffSaving,
  getTakeoffDeleting,
  getCustomSizeCreated,
  getRunActive,
  getRunValid,
  getNewRun,
  getIsTicksheetCollapsed,
  getLuckinsTakeoffItems
};
