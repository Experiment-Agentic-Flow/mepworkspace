import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARIES_FEATURE_KEY, SummariesState } from './summaries.reducer';

// Lookup the 'Summaries' feature state managed by NgRx
const getSummariesState = createFeatureSelector<SummariesState>(SUMMARIES_FEATURE_KEY);

const getLoaded = createSelector(getSummariesState, (state: SummariesState) => state.loaded);
const getError = createSelector(getSummariesState, (state: SummariesState) => state.error);

const getAllSummaries = createSelector(getSummariesState, getLoaded, (state: SummariesState, isLoaded) => {
  return isLoaded ? state.list : [];
});
const getSelectedId = createSelector(getSummariesState, (state: SummariesState) => state.selectedId);
const getSelectedSummaries = createSelector(getAllSummaries, getSelectedId, (summaries, id) => {
  const result = summaries.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const summariesQuery = {
  getLoaded,
  getError,
  getAllSummaries,
  getSelectedSummaries
};
