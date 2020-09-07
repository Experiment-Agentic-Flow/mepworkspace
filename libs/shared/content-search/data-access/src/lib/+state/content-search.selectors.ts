import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CONTENTSEARCH_FEATURE_KEY, ContentSearchState } from './content-search.reducer';
import { SearchFilterCategory } from '../models/search-filter-category';
import { __core_private_testing_placeholder__ } from '@angular/core/testing';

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

const getTotalResultsCount = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.totalResultsCount
);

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
    if (state.selectedSearchResultsKeys.length > 0) {
      return state.searchResults.filter(filter => state.selectedSearchResultsKeys.indexOf(filter.id) >= 0);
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

const findFilter = (filterId: string, filters: SearchFilterCategory[]) => {
  const stack: Array<SearchFilterCategory> = [...filters];
  while (stack.length > 0) {
    const filter = stack.pop();
    if (filter.id === filterId) {
      return filter;
    }
    if (filter.children) {
      stack.push(...filter.children);
    }
  }
};

const getSelectedFilterCategories = createSelector(
  getfeatureState,
  (state: ContentSearchState) => {
    if (state.selectedFilterKeys.length > 0) {
      return state.selectedFilterKeys.map(key => findFilter(key, state.filterCategories));
    }
    return [];
  }
);

const getIsLoadingFilters = createSelector(
  getfeatureState,
  (state: ContentSearchState) => state.isLoadingFilters
);

const getFilterBreadcrumbList = createSelector(
  getfeatureState,
  (state: ContentSearchState) => {
    const breadcrumbs = [];
    state.selectedFilterKeys.forEach(key => {
      const filterCategory = findFilter(key, state.filterCategories);
      if (filterCategory) {
        breadcrumbs.push({ name: filterCategory.filterHeading });
      }
    });
    return breadcrumbs;
  }
);

export const contentSearchQuery = {
  getSearchTerm,
  getIsSearching,
  getSearchResults,
  getContentProviders,
  getSelectedProvider,
  getSelectedSearchResults,
  getTotalResultsCount,
  getPageNumber,
  getFilterCategories,
  getSelectedFilterCategories,
  getIsLoadingFilters,
  getFilterBreadcrumbList
};
