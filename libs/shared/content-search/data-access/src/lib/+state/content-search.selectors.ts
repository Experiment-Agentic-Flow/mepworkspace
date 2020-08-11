import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CONTENTSEARCH_FEATURE_KEY, ContentSearchState } from './content-search.reducer';

const getfeatureState = createFeatureSelector<ContentSearchState>(CONTENTSEARCH_FEATURE_KEY);

const getSearchTerm = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.searchTerm
);

const getIsSearching = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.isSearching
);

const getSearchResults = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.searchResults
);

const getPageNumber = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.pageNumber
);

const getTotalCount = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.totalCount
)

const getContentProviders = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.contentProviders
);

const getSelectedProvider = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.selectedProviderId
);

const getSelectedSearchResults = createSelector(
  getfeatureState,
  (state: ContentSearchState) => {
    if(state.selectedSearchResultsKeys.length > 0) {
     return state.searchResults.filter(x => state.selectedSearchResultsKeys.indexOf(x.id) >= 0);
    }
    return [];
  }
);

const getFilterCategories = createSelector(
  getfeatureState,
  (state: ContentSearchState) => {
    return state.filterCategories;
  }
);

export const contentSearchQuery = {
  getSearchTerm,
  getIsSearching,
  getSearchResults,
  getContentProviders,
  getSelectedProvider,
  getSelectedSearchResults,
  getTotalCount,
  getPageNumber,
  getFilterCategories
};
