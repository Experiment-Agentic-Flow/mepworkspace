import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';

// Lookup the 'Summary' feature state managed by NgRx
const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

const getLoaded = createSelector(getSummaryState, (state: SummaryState) => state.loaded);
const getError = createSelector(getSummaryState, (state: SummaryState) => state.error);

const getAllSummary = createSelector(getSummaryState, getLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.list : [];
});
const getSelectedId = createSelector(getSummaryState, (state: SummaryState) => state.selectedId);
const getSelectedSummary = createSelector(getAllSummary, getSelectedId, (summary, id) => {
  const result = summary.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const summaryQuery = {
  getLoaded,
  getError,
  getAllSummary,
  getSelectedSummary
};
