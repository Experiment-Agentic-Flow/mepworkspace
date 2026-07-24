import { createAction, props } from '@ngrx/store';
import { BidBreakdown, BidBreakdownDefinition, CalculationStatusState } from '@hcworkspace/hcui/bid-breakdowns/model';

export const loadBidBreakdownDefinitions = createAction('[Bid Breakdown] Load Bid Breakdown Definitions');

export const bidBreakdownDefinitionsLoaded = createAction(
  '[Bid Breakdown] Bid Breakdown Definitions Loaded',
  props<{ bidBreakdownDefinitions: BidBreakdownDefinition[] }>()
);

export const bidBreakdownDefinitionsLoadError = createAction(
  '[Bid Breakdown] Bid Breakdown Definitions Load Error',
  props<{ error: any }>()
);

export const selectBidBreakdownDefinition = createAction(
  '[Bid Breakdown] Select Bid Breakdown Definition',
  props<{ bidBreakdownDefinition: BidBreakdownDefinition }>()
);

export const loadBidBreakdowns = createAction(
  '[Bid Breakdown] Load Bid Breakdowns',
  props<{ bidBreakdownDefinitionId: string }>()
);

export const loadBidBreakdownsWithSagaState = createAction(
  '[Bid Breakdown] Load Bid Breakdowns With Saga State',
  props<{ bidBreakdownDefinitionId: string }>()
);

export const bidBreakdownsLoaded = createAction(
  '[Bid Breakdown] Bid Breakdowns Loaded',
  props<{ bidBreakdowns: BidBreakdown[]; calculationStatus: CalculationStatusState }>()
);

export const bidBreakdownsLoadError = createAction(
  '[Bid Breakdown] Bid Breakdowns Load Error',
  props<{ error: any }>()
);
export const forceCalculation = createAction('[Bid Breakdown] Force Calculation');

export const forceCalculationSuccess = createAction('[Bid Breakdown] Force Calculation Success');

export const forceCalculationFailed = createAction('[Bid Breakdown] Force Calculation Failed');

export const createBidBreakdownCalculationHub = createAction(
  '[Bid Breakdown] Create Bid Breakdown Calculation Hub',
  props<{ estimateId: string }>()
);

export const stopBidBreakdownCalculationHub = createAction(
  '[Bid Breakdown] Stop Bid Breakdown Calculation Hub',
  props<{ estimateId: string }>()
);

export const bidBreakdownCalculationCompleted = createAction(
  '[Bid Breakdown] Bid Breakdown Calculation Completed',
  props<{ estimateId: string; applicationId: string; customerId: string }>()
);

export const bidBreakdownCalculationFailed = createAction(
  '[Bid Breakdown] Bid Breakdown Calculation Failed',
  props<{ estimateId: string; applicationId: string; customerId: string; result: string }>()
);

export const initBidBreakdownView = createAction('[Bid Breakdown] Init Bid Breakdown View');
