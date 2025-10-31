import { createSelector } from '@ngrx/store';
import { ContentSearchState } from '../content-search.reducer';

export const searchState = (state: ContentSearchState) => state.search;

export const getSearchTerm = createSelector(searchState, (state) => state.searchTerm);

export const getPageSize = createSelector(searchState, (state) => state.pageSize);

export const getIsSearching = createSelector(searchState, (state) => state.isSearching);

export const getSearchResults = createSelector(searchState, (state) => state.searchResults);

export const getPageNumber = createSelector(searchState, (state) => state.pageNumber);

export const getSearchFailed = createSelector(searchState, (state) => state.searchFailed);

export const getSearchResultsCleared = createSelector(searchState, (state) => state.searchResultsCleared);

export const getTotalResultsCount = createSelector(searchState, (state) => state.totalResultsCount);

export const getSelectedSearchResults = createSelector(searchState, (state) => state.selectedSearchResultsKeys ?? []);

export const getResultDetails = createSelector(searchState, (state) => state.resultDetailsList);
