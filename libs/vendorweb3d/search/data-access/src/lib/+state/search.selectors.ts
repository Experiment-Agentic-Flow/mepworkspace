import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';

// Lookup the 'Search' feature state managed by NgRx
export const getSearchState = createFeatureSelector<Vendorweb3dSearchState>(SEARCH_FEATURE_KEY);
const getSearchBreadcrumbs = createSelector(
  getSearchState,
  (state: Vendorweb3dSearchState) => state.searchBreadcrumbs
);

export const searchQuery = {
  getSearchBreadcrumbs,
};
