import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BID_BREAKDOWN_FEATURE_KEY, BidBreakdownState } from './bid-breakdown.reducer';

const getBidBreakdownState = createFeatureSelector<BidBreakdownState>(BID_BREAKDOWN_FEATURE_KEY);

const getLoaded = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.loaded
);

const getBidBreakdowns = createSelector(
  getBidBreakdownState,
  getLoaded,
  (state: BidBreakdownState, isLoaded) => {
    return isLoaded ? state.bidBreakdowns : [];
  }
);

const getError = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.error
);

const getStatus = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.isBusy
);

const getSelectedBidBreakdownItem = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.selectedBidBreakdownItem
);

export const bidBreakdownQuery = {
  getBidBreakdownState,
  getLoaded,
  getBidBreakdowns,
  getError,
  getStatus,
  getSelectedBidBreakdownItem,
};
