import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';


const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

const getPricedItemsLoaded = createSelector(getSummaryState, (state: SummaryState) => state.pricedItemsLoaded);
const getError = createSelector(getSummaryState, (state: SummaryState) => state.error);

const getPricedItems = createSelector(getSummaryState, getPricedItemsLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.pricedItems : [];
});

export const summaryQuery = {
  getPricedItemsLoaded,
  getError,
  getPricedItems,
};
