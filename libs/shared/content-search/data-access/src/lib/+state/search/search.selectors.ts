import { createSelector } from '@ngrx/store';
import { getfeatureState } from '../content-search.reducer';
import { __core_private_testing_placeholder__ } from '@angular/core/testing';

const searchState = createSelector(getfeatureState, (state) => state.search);

export const getSearchTerm = createSelector(searchState, (state) => state.searchTerm);

export const getPageSize = createSelector(searchState, (state) => state.pageSize);

export const getIsSearching = createSelector(searchState, (state) => state.isSearching);

export const getSearchResults = createSelector(searchState, (state) => state.searchResults);

export const getPageNumber = createSelector(searchState, (state) => state.pageNumber);

export const getTotalResultsCount = createSelector(searchState, (state) => state.totalResultsCount);

export const getSelectedSearchResults = createSelector(searchState, (state) => {
  if (state.selectedSearchResultsKeys.length > 0) {
    return state.searchResults.filter((filter) => state.selectedSearchResultsKeys.indexOf(filter.id) >= 0);
  }
  return [];
});
