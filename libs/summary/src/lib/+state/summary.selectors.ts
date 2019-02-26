import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';


const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

const getPipingItemsLoaded = createSelector(getSummaryState, (state: SummaryState) => state.pipingItemsLoaded);
const getError = createSelector(getSummaryState, (state: SummaryState) => state.error);

const getPipingItems = createSelector(getSummaryState, getPipingItemsLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.pipingItems : [];
});

export const summaryQuery = {
  getPipingItemsLoaded,
  getError,
  getPipingItems,
};
