import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTLIBRARYITEMS_FEATURE_KEY, CostLibraryItemsState } from './cost-library-items.reducer';

// Lookup the 'CostLibraryItems' feature state managed by NgRx
const getCostLibraryItemsState = createFeatureSelector<CostLibraryItemsState>(COSTLIBRARYITEMS_FEATURE_KEY);

const getLoaded = createSelector(getCostLibraryItemsState, (state: CostLibraryItemsState) => state.loaded);
const getError = createSelector(getCostLibraryItemsState, (state: CostLibraryItemsState) => state.error);
const getCreatedId = createSelector(getCostLibraryItemsState, (state: CostLibraryItemsState) => state.createdId);

const getAllCostLibraryItems = createSelector(
  getCostLibraryItemsState,
  getLoaded,
  (state: CostLibraryItemsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(getCostLibraryItemsState, (state: CostLibraryItemsState) => state.selectedId);
const getSelectedCostLibraryItems = createSelector(getAllCostLibraryItems, getSelectedId, (costLibraryItems, id) => {
  const result = costLibraryItems.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const costLibraryItemsQuery = {
  getLoaded,
  getError,
  getAllCostLibraryItems,
  getSelectedCostLibraryItems,
  getSelectedId,
  getCreatedId,
};
