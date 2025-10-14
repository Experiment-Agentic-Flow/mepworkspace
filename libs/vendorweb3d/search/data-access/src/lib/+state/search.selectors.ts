import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';

// Lookup the 'Search' feature state managed by NgRx
export const getSearchState = createFeatureSelector<Vendorweb3dSearchState>(SEARCH_FEATURE_KEY);

const getTreeData = createSelector(getSearchState, (state) => state.treeData);
const getIsBasicTreeViewStructure = createSelector(getSearchState, (state) => state.isBasicTreeStructure);
const getToggleTreeView = createSelector(getSearchState, (state) => state.toggleTreeView);
const getSelectSchedule = createSelector(getSearchState, (state) => state.selectedSchedule);
const getAllProducts = createSelector(getSearchState, (state) => state.products);
const getFiltersState = createSelector(getSearchState, (state) => state.filtersState);
const getFiltersData = createSelector(getSearchState, (state) => state.filtersData);
const getSelectProductsWithFiles = createSelector(getSearchState, (state) => state.selectedProductsWithFiles);
const getProductViewType = createSelector(getSearchState, (state) => state.productsViewType);
const getProductSuggestions = createSelector(getSearchState, (state) => state.productSuggestions);

export const searchQuery = {
  getTreeData,
  getIsBasicTreeViewStructure,
  getToggleTreeView,
  getSelectSchedule,
  getAllProducts,
  getFiltersState,
  getFiltersData,
  getSelectProductsWithFiles,
  getProductViewType,
  getProductSuggestions,
};
