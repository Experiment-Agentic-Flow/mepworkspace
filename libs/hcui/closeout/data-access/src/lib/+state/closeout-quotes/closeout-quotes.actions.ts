import { createAction, props } from "@ngrx/store";
import { CloseoutQuote } from "../../models";

export const quoteCreated = createAction(
  '[Closeout] Quote Created',
  props<{ quote: CloseoutQuote }>()
);

export const quoteCreatedSuccess = createAction(
  '[Closeout] Quote Created Success',
  props<{ quote: CloseoutQuote }>()
);

export const quoteCreatedFailure = createAction(
  '[Closeout] Quote Created Failure',
  props<{ quote: CloseoutQuote }>()
);

export const loadQuotes = createAction(
  '[Closeout] Load Quotes',
  props<{ estimateId: string }>()
);

export const loadQuotesSuccess = createAction(
  '[Closeout] Load Quotes Success',
  props<{ quotes: CloseoutQuote[] }>()
);

export const loadQuotesFailure = createAction(
  '[Closeout] Load Quotes Failure',
  props<{ error: any }>()
);

export const createQuotesSignalR = createAction(
  '[Closeout] Create Quotes SignalR',
  props<{ estimateId: string }>()
);

export const updateQuoteCost = createAction(
  '[Closeout] Update Quote Cost',
  props<{ estimateId: string; quoteId: string; cost: number }>()
);

export const updateQuoteCostSent = createAction(
  '[Closeout] Update Quote Cost Sent',
  props<{ quoteId: string; cost: number }>()
);

export const updateQuoteCostSuccess = createAction(
  '[Closeout] Update Quote Cost Success',
  props<{ quoteId: string; cost: number; netCost: number; quoteTotal: number }>()
);

export const updateQuoteCostFailure = createAction(
  '[Closeout] Update Quote Cost Failure',
  props<{ quoteId: string; error: any }>()
);

export const updateEstimateQuoteTotal = createAction(
  '[Closeout Quotes] Update Estimate Quote Total',
  props<{ estimateTotal: number }>()
);