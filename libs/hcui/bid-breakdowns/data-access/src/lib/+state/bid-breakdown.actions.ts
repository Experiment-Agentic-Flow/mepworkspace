import { createAction, props } from '@ngrx/store';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';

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

export const clearSelectedBidBreakdownDefinition = createAction(
  '[Bid Breakdown] Clear Selected Bid Breakdown Definition'
);
