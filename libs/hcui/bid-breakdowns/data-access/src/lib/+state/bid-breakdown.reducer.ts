import { createReducer, on } from '@ngrx/store';
import {
  BidBreakdown,
  BidBreakdownDefinition,
  CalculationStatusState,
  LoadBidBreakdownState,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';

export const BID_BREAKDOWN_FEATURE_KEY = 'bidBreakdown';

export interface BidBreakdownState {
  bidBreakdownDefinitions: BidBreakdownDefinition[];
  selectedBidBreakdownDefinition: BidBreakdownDefinition | null;
  bidBreakdownDefinitionsLoaded: boolean;
  bidBreakdowns: BidBreakdown[];
  calculationSagaState: CalculationStatusState | null;
  loadBidBreakdownState: LoadBidBreakdownState;
}

export interface BidBreakdownPartialState {
  readonly [BID_BREAKDOWN_FEATURE_KEY]: BidBreakdownState;
}

export const initialBidBreakdownState: BidBreakdownState = {
  bidBreakdownDefinitions: [],
  selectedBidBreakdownDefinition: null,
  bidBreakdownDefinitionsLoaded: false,
  bidBreakdowns: [],
  calculationSagaState: null,
  loadBidBreakdownState: 'init',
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
  on(BidBreakdownActions.initBidBreakdownView, (state) => ({
    ...state,
    bidBreakdowns: [],
    calculationSagaState: null,
    loadBidBreakdownState: 'init',
  })),
  on(BidBreakdownActions.loadBidBreakdownsWithSagaState, (state) => ({
    ...state,    
    bidBreakdowns: [],
    loadBidBreakdownState: 'loading',
  })),
  on(BidBreakdownActions.bidBreakdownsLoaded, (state, { bidBreakdowns, calculationStatus: currentState }) => ({
    ...state,
    bidBreakdowns: bidBreakdowns,
    calculationSagaState: currentState,
    loadBidBreakdownState:
      currentState === 'PendingCalculation' || currentState === 'Waiting' ? 'calculating' : 'success',
  })),
  on(BidBreakdownActions.bidBreakdownsLoadError, (state) => ({
    ...state,
    bidBreakdowns: [],
    calculationSagaState: null,
    loadBidBreakdownState: 'error',
  })),
  on(BidBreakdownActions.bidBreakdownCalculationCompleted, (state) => ({
    ...state,
    calculationSagaState: 'CompletedCalculation',
    // It goes back to loading because effect reloads the breakdowns
    loadBidBreakdownState: 'loading',
  })),
  on(BidBreakdownActions.bidBreakdownCalculationFailed, (state) => ({
    ...state,
    calculationSagaState: 'FailedCalculation',
    loadBidBreakdownState: 'error',
  }))
);
