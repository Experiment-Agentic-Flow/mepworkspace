import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';

// Lookup the 'Search' feature state managed by NgRx
export const getSearchState = createFeatureSelector<Vendorweb3dSearchState>(SEARCH_FEATURE_KEY);

const getTreeData = createSelector(getSearchState, (state) => state.treeData);
const getToggleTreeView = createSelector(getSearchState, (state) => state.toggleTreeView);
const getSelectSchedule = createSelector(getSearchState, (state) => state.selectedSchedule);
const getSearchBreadcrumbs = createSelector(getSearchState, (state: Vendorweb3dSearchState) => state.searchBreadcrumbs);
const getAllProducts = createSelector(getSearchState, (state) => state.products);
const getGridColumnCount = createSelector(getSearchState, (state) => state.gridColumnCount);

export const searchQuery = {
  getSearchBreadcrumbs,
  getTreeData,
  getToggleTreeView,
  getSelectSchedule,
  getAllProducts,
  getGridColumnCount,
};
