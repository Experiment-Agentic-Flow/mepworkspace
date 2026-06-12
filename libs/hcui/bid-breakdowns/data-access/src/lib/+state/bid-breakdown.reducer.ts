import { createReducer, on } from '@ngrx/store';
import { BidBreakdown, BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';

export const BID_BREAKDOWN_FEATURE_KEY = 'bidBreakdown';

export interface BidBreakdownState {
  bidBreakdownDefinitions: BidBreakdownDefinition[];
  selectedBidBreakdownDefinition: BidBreakdownDefinition | null;
  bidBreakdownDefinitionsLoaded: boolean;
  bidBreakdowns: BidBreakdown[];
  bidBreakdownsLoaded: boolean;
  calculationStatus: string;
}

export interface BidBreakdownPartialState {
  readonly [BID_BREAKDOWN_FEATURE_KEY]: BidBreakdownState;
}

export const initialBidBreakdownState: BidBreakdownState = {
  bidBreakdownDefinitions: [],
  selectedBidBreakdownDefinition: null,
  bidBreakdownDefinitionsLoaded: false,
  bidBreakdowns: [],
  bidBreakdownsLoaded: false,
  calculationStatus: ''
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
  on(BidBreakdownActions.loadBidBreakdowns, (state) => ({
    ...state,
    bidBreakdownsLoaded: false,
    bidBreakdowns: [],
  })),
  on(BidBreakdownActions.bidBreakdownsLoaded, (state, { bidBreakdowns }) => ({
    ...state,
    bidBreakdowns: bidBreakdowns,
    bidBreakdownsLoaded: true,
  })),
  on(BidBreakdownActions.bidBreakdownsLoadError, (state) => ({
    ...state,
    bidBreakdowns: [],
    bidBreakdownsLoaded: false,
  })),

 on(BidBreakdownActions.getCalculationStatus, (state) => ({
    ...state,
    calculationStatus: '',
  })),
  on(BidBreakdownActions.getCalculationStatusSuccess, (state, { status }) => ({
    ...state,
    calculationStatus: status.currentState,
  })),
  on(BidBreakdownActions.getCalculationStatusFailed, (state) => ({
    ...state,
    calculationStatus: '',
  })),
);
