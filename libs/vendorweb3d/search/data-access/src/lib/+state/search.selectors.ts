import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';

// Lookup the 'Search' feature state managed by NgRx
export const getSearchState = createFeatureSelector<Vendorweb3dSearchState>(SEARCH_FEATURE_KEY);

const getTreeData = createSelector(getSearchState, (state) => state.treeData);
const getToggleTreeView = createSelector(getSearchState, (state) => state.toggleTreeView);
const getSelectSchedule = createSelector(getSearchState, (state) => state.selectedSchedule);
const getAllProducts = createSelector(getSearchState, (state) => state.products);
const getGridColumnCount = createSelector(getSearchState, (state) => state.gridColumnCount);
const getDownloadsList = createSelector(getSearchState, (state) => state.downloadsList);
const getFilters = createSelector(getSearchState, (state) => state.filters);
const getHideRouteFolderPopup = createSelector(getSearchState, (state) => state.hideRouteFolderPopup);

export const searchQuery = {
  getTreeData,
  getToggleTreeView,
  getSelectSchedule,
  getAllProducts,
  getGridColumnCount,
  getDownloadsList,
  getFilters,
  getHideRouteFolderPopup,
};
