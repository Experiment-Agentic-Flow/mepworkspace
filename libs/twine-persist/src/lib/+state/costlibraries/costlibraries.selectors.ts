import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTLIBRARIES_FEATURE_KEY, CostLibrariesState } from './costlibraries.reducer';

// Lookup the 'Costlibraries' feature state managed by NgRx
const getCostlibrariesState = createFeatureSelector<CostLibrariesState>(COSTLIBRARIES_FEATURE_KEY);

const getLoaded = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.loaded);
const getError = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.error);

const getAllCostlibraries = createSelector(getCostlibrariesState, getLoaded, (state: CostLibrariesState, isLoaded) => {
  return isLoaded ? state.costLibraryList : [];
});
const getAllSpreadsheets = createSelector(getCostlibrariesState, getLoaded, (state: CostLibrariesState, isLoaded) => {
  return isLoaded ? state.spreadsheetList : [];
});

const getSelectedId = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.selectedId);
const getSelectedCostlibraries = createSelector(getAllCostlibraries, getSelectedId, (costlibraries, id) => {
  const result = costlibraries.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});
const getSelectedSpreadsheet = createSelector(getAllSpreadsheets, getSelectedId, (costlibraries, id) => {
  const result = costlibraries.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getCreatedId = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.createdId);

export const costLibrariesQuery = {
  getLoaded,
  getError,
  getAllCostlibraries,
  getSelectedCostlibraries,
  getSelectedSpreadsheet,
  getCreatedId
};
