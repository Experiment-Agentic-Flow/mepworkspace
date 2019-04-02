import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';


const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

const getSummaryLoaded = createSelector(getSummaryState, (state: SummaryState) => state.summaryLoaded);

const getError = createSelector(getSummaryState, (state: SummaryState) => state.error);

const getPricedItems = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.pricedItems : [];
});

const getSelectedPricedItemIds = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.selectedPricedItemIds : []
});

const getQuotedItems = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.quotedItems : [];
});

export const summaryQuery = {
  getSummaryLoaded,
  getError,
  getPricedItems,
  getQuotedItems,
  getSelectedPricedItemIds
};
