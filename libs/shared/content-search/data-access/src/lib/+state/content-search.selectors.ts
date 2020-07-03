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

const getContentProviders = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.contentProviders
);

const getSelectedProvider = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.selectedProviderId
);

export const contentSearchQuery = {
  getSearchTerm,
  getIsSearching,
  getSearchResults,
  getContentProviders,
  getSelectedProvider,
};
