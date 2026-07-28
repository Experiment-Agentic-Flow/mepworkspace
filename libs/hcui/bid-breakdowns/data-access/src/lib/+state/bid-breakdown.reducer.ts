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
  // The estimateId the currently active calculation hub was created for. Tracked in state
  // (rather than a mutable field on the effects class) so it stays consistent even if the
  // user switches estimates between hub creation and hub teardown.
  activeHubEstimateId: string | null;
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
  loadBidBreakdownState: 'Init',
  activeHubEstimateId: null,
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
    loadBidBreakdownState: 'Init',
  })),
  on(BidBreakdownActions.loadBidBreakdownsWithSagaState, (state) => ({
    ...state,
    bidBreakdowns: [],
    loadBidBreakdownState: 'Loading',
  })),
  on(BidBreakdownActions.bidBreakdownsLoaded, (state, { bidBreakdowns, calculationStatus: currentState }) => ({
    ...state,
    bidBreakdowns: bidBreakdowns,
    calculationSagaState: currentState,
    loadBidBreakdownState:
      currentState === 'PendingCalculation' || currentState === 'Waiting' ? 'Calculating' : 'Success',
  })),
  on(BidBreakdownActions.bidBreakdownsLoadError, (state) => ({
    ...state,
    bidBreakdowns: [],
    calculationSagaState: null,
    loadBidBreakdownState: 'Error',
  })),
  on(BidBreakdownActions.bidBreakdownCalculationCompleted, (state) => ({
    ...state,
    calculationSagaState: 'CompletedCalculation',
    // It goes back to loading because effect reloads the breakdowns
    loadBidBreakdownState: 'Loading',
  })),
  on(BidBreakdownActions.bidBreakdownCalculationFailed, (state) => ({
    ...state,
    calculationSagaState: 'FailedCalculation',
    loadBidBreakdownState: 'Error',
  })),
  on(BidBreakdownActions.createBidBreakdownCalculationHub, (state, { estimateId }) => ({
    ...state,
    activeHubEstimateId: estimateId,
  })),
  on(BidBreakdownActions.stopBidBreakdownCalculationHub, (state) => ({
    ...state,
    activeHubEstimateId: null,
  }))
);
