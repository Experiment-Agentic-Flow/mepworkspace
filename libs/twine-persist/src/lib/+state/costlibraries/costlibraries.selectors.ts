import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTLIBRARIES_FEATURE_KEY, CostlibrariesState } from './costlibraries.reducer';

// Lookup the 'Costlibraries' feature state managed by NgRx
const getCostlibrariesState = createFeatureSelector<CostlibrariesState>(COSTLIBRARIES_FEATURE_KEY);

const getLoaded = createSelector(getCostlibrariesState, (state: CostlibrariesState) => state.loaded);
const getError = createSelector(getCostlibrariesState, (state: CostlibrariesState) => state.error);

const getAllCostlibraries = createSelector(getCostlibrariesState, getLoaded, (state: CostlibrariesState, isLoaded) => {
  return isLoaded ? state.costLibraryList : [];
});
const getSelectedId = createSelector(getCostlibrariesState, (state: CostlibrariesState) => state.selectedId);
const getSelectedCostlibraries = createSelector(getAllCostlibraries, getSelectedId, (costlibraries, id) => {
  const result = costlibraries.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const costlibrariesQuery = {
  getLoaded,
  getError,
  getAllCostlibraries,
  getSelectedCostlibraries
};
