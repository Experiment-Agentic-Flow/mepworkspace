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

const getLoadBidBreakdownState = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.loadBidBreakdownState
);

const getBidBreakdowns = createSelector(
  getBidBreakdownState,
  getLoadBidBreakdownState,
  (state: BidBreakdownState, loadState) => {
    return loadState === 'Success' ? state.bidBreakdowns : [];
  }
);

const getCalculationStatus = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.calculationSagaState
);

const getActiveHubEstimateId = createSelector(
  getBidBreakdownState,
  (state: BidBreakdownState) => state.activeHubEstimateId
);

export const bidBreakdownQuery = {
  getBidBreakdownState,
  getBidBreakdownDefinitionsLoaded,
  getBidBreakdownDefinitions,
  getSelectedBidBreakdownDefinition,
  getBidBreakdowns,
  getCalculationStatus,
  getLoadBidBreakdownState,
  getActiveHubEstimateId,
};
