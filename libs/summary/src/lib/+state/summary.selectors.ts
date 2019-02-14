import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';


const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

const getLoaded = createSelector(getSummaryState, (state: SummaryState) => state.loaded);
const getError = createSelector(getSummaryState, (state: SummaryState) => state.error);

const getPipingItems = createSelector(getSummaryState, getLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.pipingItems : [];
});

export const summaryQuery = {
  getLoaded,
  getError,
  getPipingItems,
};
