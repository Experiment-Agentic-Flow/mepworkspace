import { createAction, props } from '@ngrx/store';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';

export const loadBidBreakdowns = createAction('[Bid Breakdown] Load Bid Breakdowns');

export const bidBreakdownsLoaded = createAction(
  '[Bid Breakdown] Bid Breakdowns Loaded',
  props<{ bidBreakdowns: BidBreakdownItem[] }>()
);

export const bidBreakdownsLoadError = createAction(
  '[Bid Breakdown] Bid Breakdowns Load Error',
  props<{ error: any }>()
);

export const selectedBidBreakdownItem = createAction(
  '[Bid Breakdown] Selected Bid Breakdown Item',
  props<{ bidBreakdownItem: BidBreakdownItem }>()
);

