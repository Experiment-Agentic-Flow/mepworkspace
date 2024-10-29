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
const getFiltersState = createSelector(getSearchState, (state) => state.filtersState);
const getFiltersData = createSelector(getSearchState, (state) => state.filtersData);
const getHideRouteFolderPopup = createSelector(getSearchState, (state) => state.hideRouteFolderPopup);
const getDownloadHistoryList = createSelector(getSearchState, (state) => state.downloadHistory);
const getDownloadFiles = createSelector(getSearchState, (state) => state.downloadFiles);

export const searchQuery = {
  getTreeData,
  getToggleTreeView,
  getSelectSchedule,
  getAllProducts,
  getGridColumnCount,
  getDownloadsList,
  getFiltersState,
  getFiltersData,
  getHideRouteFolderPopup,
  getDownloadHistoryList,
  getDownloadFiles
};
