import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  AllDrawingsTextSearchState,
  TEXT_SEARCH_FEATURE_KEY,
  TextSearchFeatureState,
  TextSearchState,
} from './text-search.reducer';

const getTextSearchFeatureState = createFeatureSelector<TextSearchFeatureState>(TEXT_SEARCH_FEATURE_KEY);

const getTextSearchState = createSelector(
  getTextSearchFeatureState,
  (state): TextSearchState => state.textSearch
);
const getTextSearchMatches = createSelector(getTextSearchState, (s) => s.matches);
const getTextSearchStatus = createSelector(getTextSearchState, (s) => s.status);
const getIsTextExtractionInProgress = createSelector(
  getTextSearchState,
  (s) => s.isTextExtractionInProgress
);

const getAllDrawingsTextSearchState = createSelector(
  getTextSearchFeatureState,
  (state): AllDrawingsTextSearchState => state.allDrawingsTextSearch
);
const getAllDrawingsTextSearchCountStatus = createSelector(getAllDrawingsTextSearchState, (s) => s.countStatus);
const getAllDrawingsTextSearchCounts = createSelector(getAllDrawingsTextSearchState, (s) => s.counts);

export const textSearchQuery = {
  getTextSearchState,
  getTextSearchMatches,
  getTextSearchStatus,
  getIsTextExtractionInProgress,
  getAllDrawingsTextSearchState,
  getAllDrawingsTextSearchCountStatus,
  getAllDrawingsTextSearchCounts,
};
