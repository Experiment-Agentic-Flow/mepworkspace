import { createReducer, on } from '@ngrx/store';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';

export const BID_BREAKDOWN_FEATURE_KEY = 'bidBreakdown';

export interface BidBreakdownState {
  bidBreakdowns: BidBreakdownItem[];
  selectedBidBreakdownItem?: BidBreakdownItem;
  loaded: boolean;
  error?: any;
  isBusy: boolean;
}

export interface BidBreakdownPartialState {
  readonly [BID_BREAKDOWN_FEATURE_KEY]: BidBreakdownState;
}

export const initialBidBreakdownState: BidBreakdownState = {
  bidBreakdowns: [],
  selectedBidBreakdownItem: null,
  loaded: false,
  error: null,
  isBusy: false,
};

export const bidBreakdownReducer = createReducer(
  initialBidBreakdownState,
  on(BidBreakdownActions.loadBidBreakdowns, (state) => ({
    ...state,
    loaded: false,
    error: null,
    isBusy: true,
  })),
  on(BidBreakdownActions.bidBreakdownsLoaded, (state, { bidBreakdowns }) => ({
    ...state,
    bidBreakdowns,
    loaded: true,
    error: null,
    isBusy: false,
  })),
  on(BidBreakdownActions.bidBreakdownsLoadError, (state, { error }) => ({
    ...state,
    bidBreakdowns: [],
    loaded: false,
    error,
    isBusy: false,
  })),
  on(BidBreakdownActions.selectedBidBreakdownItem, (state, { bidBreakdownItem }) => ({
    ...state,
    selectedBidBreakdownItem: bidBreakdownItem,
  }))
);
