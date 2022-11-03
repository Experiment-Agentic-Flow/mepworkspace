import { SearchState, searchReducer } from './search/search.reducer';
import { searchFilterReducer, SearchFilterState } from './filters/search-filter.reducer';
import { resultsFilterReducer, ResultsFilterState } from './results-filter/results-filter.reducer';
import { searchProviderReducer, SearchProviderState } from './providers/search-provider.reducer';
import { combineReducers, createFeatureSelector } from '@ngrx/store';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';
export interface ContentSearchState {
  filters: SearchFilterState;
  providers: SearchProviderState;
  search: SearchState;
  resultsFilter: ResultsFilterState;
}
export interface ContentSearchScopedState {
  [scopeKey: string]: ContentSearchState;
}

export const getFeatureState = createFeatureSelector<ContentSearchScopedState>(CONTENTSEARCH_FEATURE_KEY);

export const contentSearchReducers = combineReducers<ContentSearchState>({
  filters: searchFilterReducer,
  providers: searchProviderReducer,
  search: searchReducer,
  resultsFilter: resultsFilterReducer,
});
