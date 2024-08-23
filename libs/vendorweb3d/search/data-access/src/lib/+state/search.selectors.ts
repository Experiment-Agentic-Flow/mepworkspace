import { createFeatureSelector } from '@ngrx/store';
import { SEARCH_FEATURE_KEY, SearchState } from './search.reducer';

// Lookup the 'Search' feature state managed by NgRx
export const getSearchState = createFeatureSelector<SearchState>(SEARCH_FEATURE_KEY);

export const searchQuery = {};
