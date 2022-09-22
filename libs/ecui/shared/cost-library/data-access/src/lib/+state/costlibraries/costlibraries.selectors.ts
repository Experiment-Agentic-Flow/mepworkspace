import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTLIBRARIES_FEATURE_KEY, CostLibrariesState } from './costlibraries.reducer';

// Lookup the 'Costlibraries' feature state managed by NgRx
const getCostlibrariesState = createFeatureSelector<CostLibrariesState>(COSTLIBRARIES_FEATURE_KEY);

const getLoaded = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.loaded);
const getError = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.error);
const getLoadError = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.loadError);
const getDeleteError = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.deleteError);
const getUpdateError = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.updateError);
const getCreatedId = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.createdId);
const getCreated = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.created);
const getUpdated = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.updated);

const getAllCostlibraries = createSelector(getCostlibrariesState, getLoaded, (state: CostLibrariesState, isLoaded) => {
  return isLoaded ? state.costLibraryList : [];
});
const getSelectedSpreadsheet = createSelector(getCostlibrariesState, (state: CostLibrariesState) => state.spreadsheet);
const getDeletedLibrary = createSelector(getCostlibrariesState, (state: CostLibrariesState) => {
  return state.deletedLibraryId;
});
export const costLibrariesQuery = {
  getLoaded,
  getError,
  getLoadError,
  getDeleteError,
  getUpdateError,
  getAllCostlibraries,
  getSelectedSpreadsheet,
  getCreatedId,
  getCreated,
  getDeletedLibrary,
  getUpdated,
};
