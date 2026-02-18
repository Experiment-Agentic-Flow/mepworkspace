import { createReducer, on } from '@ngrx/store';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';

export const BID_BREAKDOWN_FEATURE_KEY = 'bidBreakdown';

export interface BidBreakdownState {
  bidBreakdowns: BidBreakdownItem[];
  selectedBidBreakdownItem?: BidBreakdownItem;
  loaded: boolean;
}

export interface BidBreakdownPartialState {
  readonly [BID_BREAKDOWN_FEATURE_KEY]: BidBreakdownState;
}

export const initialBidBreakdownState: BidBreakdownState = {
  bidBreakdowns: [],
  selectedBidBreakdownItem: null,
  loaded: false,
};

export const bidBreakdownReducer = createReducer(
  initialBidBreakdownState,
  on(BidBreakdownActions.loadBidBreakdowns, (state) => ({
    ...state,
    loaded: false,
  })),
  on(BidBreakdownActions.bidBreakdownsLoaded, (state, { bidBreakdowns }) => ({
    ...state,
    bidBreakdowns,
    loaded: true,
  })),
  on(BidBreakdownActions.bidBreakdownsLoadError, (state) => ({
    ...state,
    bidBreakdowns: [],
    loaded: false,
  })),
  on(BidBreakdownActions.selectedBidBreakdownItem, (state, { bidBreakdownItem }) => ({
    ...state,
    selectedBidBreakdownItem: bidBreakdownItem,
  }))
);
