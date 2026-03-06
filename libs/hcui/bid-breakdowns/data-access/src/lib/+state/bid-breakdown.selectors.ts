import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BID_BREAKDOWN_FEATURE_KEY, BidBreakdownState } from './bid-breakdown.reducer';

const getBidBreakdownState = createFeatureSelector<BidBreakdownState>(BID_BREAKDOWN_FEATURE_KEY);

const getLoaded = createSelector(getBidBreakdownState, (state: BidBreakdownState) => state.loaded);

const getBidBreakdownDefinitions = createSelector(
  getBidBreakdownState,
  getLoaded,
  (state: BidBreakdownState, isLoaded) => {
    return isLoaded ? state.bidBreakdownDefinitions : [];
  }
);

const getSelectedBidBreakdownDefinition = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.selectedBidBreakdownDefinition
);

export const bidBreakdownQuery = {
  getBidBreakdownState,
  getLoaded,
  getBidBreakdownDefinitions,
  getSelectedBidBreakdownDefinition,
};
