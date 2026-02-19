import { createAction, props } from '@ngrx/store';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';

export const loadBidBreakdowns = createAction('[Bid Breakdown] Load Bid Breakdowns');

export const bidBreakdownsLoaded = createAction(
  '[Bid Breakdown] Bid Breakdowns Loaded',
  props<{ bidBreakdownDefinitions: BidBreakdownDefinition[] }>()
);

export const bidBreakdownsLoadError = createAction(
  '[Bid Breakdown] Bid Breakdowns Load Error',
  props<{ error: any }>()
);

export const selectBidBreakdownDefinition = createAction(
  '[Bid Breakdown] Select Bid Breakdown Definition',
  props<{ bidBreakdownDefinition: BidBreakdownDefinition }>()
);

export const clearSelectedBidBreakdownDefinition = createAction(
  '[Bid Breakdown] Clear Selected Bid Breakdown Definition'
);
