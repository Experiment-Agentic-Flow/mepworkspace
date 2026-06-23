import { createReducer, on } from '@ngrx/store';
import { BidBreakdown, BidBreakdownDefinition, CalculationStatusState } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';

export const BID_BREAKDOWN_FEATURE_KEY = 'bidBreakdown';

export interface BidBreakdownState {
  bidBreakdownDefinitions: BidBreakdownDefinition[];
  selectedBidBreakdownDefinition: BidBreakdownDefinition | null;
  bidBreakdownDefinitionsLoaded: boolean;
  bidBreakdowns: BidBreakdown[];
  bidBreakdownsLoaded: boolean;
  calculationStatus: CalculationStatusState | null;
  isLoading: boolean;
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
  calculationStatus: null,
  isLoading: false,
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
  on(BidBreakdownActions.loadBidBreakdownsWithSagaState, (state) => ({
    ...state,
    bidBreakdownsLoaded: false,
    bidBreakdowns: [],
    isLoading: true,
  })),
  on(BidBreakdownActions.bidBreakdownsLoaded, (state, { bidBreakdowns, currentState }) => ({
    ...state,
    bidBreakdowns: bidBreakdowns,
    bidBreakdownsLoaded: true,
    calculationStatus: currentState,
    isLoading: currentState === 'PendingCalculation' || currentState === 'Waiting',
  })),
  on(BidBreakdownActions.bidBreakdownsLoadError, (state) => ({
    ...state,
    bidBreakdowns: [],
    bidBreakdownsLoaded: false,
  })),
  on(BidBreakdownActions.bidBreakdownCalculationCompleted, (state) => ({
    ...state,
    calculationStatus: 'CompletedCalculation',
    isLoading: true, //still waiting for bidBreakdownsLoaded
    bidBreakdownsLoaded: false,
  })),
  on(BidBreakdownActions.bidBreakdownCalculationFailed, (state) => ({
    ...state,
    calculationStatus: 'FailedCalculation',
    isLoading: false,
    bidBreakdownsLoaded: false,
  })),
  on(BidBreakdownActions.initBidBreakdownView, (state) => ({
    ...state,
    bidBreakdowns: [],
    bidBreakdownsLoaded: false,
    calculationStatus: null,
    isLoading: false,
  }))
);
