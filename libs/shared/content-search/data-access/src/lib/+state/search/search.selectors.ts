import { createSelector } from '@ngrx/store';
import { ContentSearchState } from '../content-search.reducer';

export const searchState = (state: ContentSearchState) => state.search;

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