import { createReducer, on } from '@ngrx/store';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';

export const BID_BREAKDOWN_FEATURE_KEY = 'bidBreakdown';

export interface BidBreakdownState {
  bidBreakdownDefinitions: BidBreakdownDefinition[];
  selectedBidBreakdownDefinition: BidBreakdownDefinition | null;
  bidBreakdownDefinitionsLoaded: boolean;
}

export interface BidBreakdownPartialState {
  readonly [BID_BREAKDOWN_FEATURE_KEY]: BidBreakdownState;
}

export const initialBidBreakdownState: BidBreakdownState = {
  bidBreakdownDefinitions: [],
  selectedBidBreakdownDefinition: null,
  bidBreakdownDefinitionsLoaded: false,
};

export const bidBreakdownReducer = createReducer(
  initialBidBreakdownState,
  on(BidBreakdownActions.loadBidBreakdownDefinitions, (state) => ({
    ...state,
    bidBreakdownDefinitionsLoaded: false,
    bidBreakdownDefinitions: [],
    selectedBidBreakdownDefinition: null,
  })),
  on(BidBreakdownActions.bidBreakdownDefinitionsLoaded, (state, { bidBreakdownDefinitions }) => ({
    ...state,
    bidBreakdownDefinitions,
    bidBreakdownDefinitionsLoaded: true,
  })),
  on(BidBreakdownActions.bidBreakdownDefinitionsLoadError, (state) => ({
    ...state,
    bidBreakdownDefinitions: [],
    bidBreakdownDefinitionsLoaded: false,
  })),
  on(BidBreakdownActions.selectBidBreakdownDefinition, (state, { bidBreakdownDefinition }) => ({
    ...state,
    selectedBidBreakdownDefinition: bidBreakdownDefinition,
  })),
  on(BidBreakdownActions.clearSelectedBidBreakdownDefinition, (state) => ({
    ...state,
    selectedBidBreakdownDefinition: null,
  }))
);
