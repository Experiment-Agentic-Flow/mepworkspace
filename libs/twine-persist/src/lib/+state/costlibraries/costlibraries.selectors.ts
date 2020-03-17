import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTLIBRARIES_FEATURE_KEY, CostLibrariesState } from './costlibraries.reducer';

// Lookup the 'Costlibraries' feature state managed by NgRx
const getCostlibrariesState = createFeatureSelector<CostLibrariesState>(COSTLIBRARIES_FEATURE_KEY);

const getLoaded = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.loaded);
const getError = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.error);
const getCreatedId = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.createdId);

const getAllCostlibraries = createSelector(getCostlibrariesState, getLoaded, (state: CostLibrariesState, isLoaded) => {
  return isLoaded ? state.costLibraryList : [];
});
const getSelectedSpreadsheet = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.spreadsheet);
const costlibrariesWithCostCenters = createSelector(getCostlibrariesState, getLoaded, (state: CostLibrariesState, isLoaded) => {
  return isLoaded ? state.costLibraryList : [];
});

export const costLibrariesQuery = {
  getLoaded,
  getError,
  getAllCostlibraries,
  getSelectedSpreadsheet,
  getCreatedId,
  costlibrariesWithCostCenters
};
