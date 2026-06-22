import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BID_BREAKDOWN_FEATURE_KEY, BidBreakdownState } from './bid-breakdown.reducer';

const getBidBreakdownState = createFeatureSelector<BidBreakdownState>(BID_BREAKDOWN_FEATURE_KEY);

const getBidBreakdownDefinitionsLoaded = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.bidBreakdownDefinitionsLoaded
);

const getBidBreakdownDefinitions = createSelector(
  getBidBreakdownState,
  getBidBreakdownDefinitionsLoaded,
  (state: BidBreakdownState, isLoaded) => {
    return isLoaded ? state.bidBreakdownDefinitions : [];
  }
);

const getSelectedBidBreakdownDefinition = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.selectedBidBreakdownDefinition
);

const getBidBreakdownsLoaded = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.bidBreakdownsLoaded
);


const getBidBreakdowns = createSelector(
  getBidBreakdownState,
  getBidBreakdownsLoaded,
  (state: BidBreakdownState, isLoaded) => {
    return isLoaded ? state.bidBreakdowns : [];
  }
);

const getCalculationStatus = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.calculationStatus
);

const getIsLoading = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.isLoading
);


export const bidBreakdownQuery = {
  getBidBreakdownState,
  getBidBreakdownDefinitionsLoaded,
  getBidBreakdownDefinitions,
  getSelectedBidBreakdownDefinition,
  getBidBreakdownsLoaded,
  getBidBreakdowns,
  getCalculationStatus,
  getIsLoading
};
