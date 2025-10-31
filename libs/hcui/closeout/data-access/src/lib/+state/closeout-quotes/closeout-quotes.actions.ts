import { createAction, props } from "@ngrx/store";
import { CloseoutQuote } from "../../models";

export const quoteCreated = createAction(
  '[Closeout] Quote Created',
  props<{ quote: CloseoutQuote }>()
);

export const quoteCreatedSent = createAction(
  '[Closeout] Quote Created Sent',
  props<{ quote: CloseoutQuote }>()
);

export const quoteCreatedSuccess = createAction(
  '[Closeout] Quote Created Success',
  props<{ quote: CloseoutQuote }>()
);

export const quoteCreatedFailure = createAction(
  '[Closeout] Quote Created Failure',
  props<{ quoteId: string; error: any }>()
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

export const updateQuoteCostAdjustment = createAction(
  '[Closeout] Update Quote Cost Adjustment',
  props<{ estimateId: string; quoteId: string; costAdjPercent?: number; costAdjAmount?: number }>()
);

export const updateQuoteTax = createAction(
  '[Closeout] Update Quote Tax',
  props<{ estimateId: string; quoteId: string; tax: number }>()
);

export const updateQuoteMarkup = createAction(
  '[Closeout] Update Quote Markup',
  props<{ estimateId: string; quoteId: string; markup: number }>()
);

export const updateQuoteOverhead = createAction(
  '[Closeout] Update Quote Overhead',
  props<{ estimateId: string; quoteId: string; overhead: number }>()
);

export const updateQuoteCostSent = createAction(
  '[Closeout] Update Quote Cost Sent',
  props<{ quoteId: string; cost: number }>()
);

export const updateQuoteCostAdjustmentSent = createAction(
  '[Closeout] Update Quote Cost Adjustment Sent',
  props<{ quoteId: string; costAdjPercent?: number; costAdjAmount?: number }>()
);

export const updateQuoteTaxSent = createAction(
  '[Closeout] Update Quote Tax Sent',
  props<{ quoteId: string; tax: number }>()
);

export const updateQuoteMarkupSent = createAction(
  '[Closeout] Update Quote Markup Sent',
  props<{ quoteId: string; markup: number }>()
);

export const updateQuoteOverheadSent = createAction(
  '[Closeout] Update Quote Overhead Sent',
  props<{ quoteId: string; overhead: number }>()
);

export const updateQuoteCostSuccess = createAction(
  '[Closeout] Update Quote Cost Success',
  props<{ quoteId: string; cost: number; costAdjPercent?: number; costAdjAmount?: number; netCost: number; quoteTotal: number }>()
);

export const updateQuoteCostAdjustmentSuccess = createAction(
  '[Closeout] Update Quote Cost Adjustment Success',
  props<{ quoteId: string; costAdjPercent?: number; costAdjAmount?: number; netCost: number; quoteTotal: number }>()
);

export const updateQuoteTaxSuccess = createAction(
  '[Closeout] Update Quote Tax Success',
  props<{ quoteId: string; tax: number; netCost: number; quoteTotal: number }>()
);

export const updateQuoteMarkupSuccess = createAction(
  '[Closeout] Update Quote Markup Success',
  props<{ quoteId: string; markup: number; netCost: number; quoteTotal: number }>()
);

export const updateQuoteOverheadSuccess = createAction(
  '[Closeout] Update Quote Overhead Success',
  props<{ quoteId: string; overhead: number; netCost: number; quoteTotal: number }>()
);

export const updateQuoteCostFailure = createAction(
  '[Closeout] Update Quote Cost Failure',
  props<{ quoteId: string; error: any }>()
);

export const updateQuoteCostAdjustmentFailure = createAction(
  '[Closeout] Update Quote Cost Adjustment Failure',
  props<{ quoteId: string; error: any }>()
);

export const updateQuoteTaxFailure = createAction(
  '[Closeout] Update Quote Tax Failure',
  props<{ quoteId: string; error: any }>()
);

export const updateQuoteMarkupFailure = createAction(
  '[Closeout] Update Quote Markup Failure',
  props<{ quoteId: string; error: any }>()
);

export const updateQuotesDetails = createAction(
  '[Closeout] Update Quotes Details',
  props<{ quoteId: string; description: string; supplier: string }>()
);

export const updateQuotesDetailsSuccess = createAction(
  '[Closeout] Update Quotes Details Success',
  props<{ quoteId: string; description: string; supplier: string }>()
);

export const updateQuotesDetailsFailure = createAction(
  '[Closeout] Update Quotes Details Failure',
  props<{ quoteId: string; error: any }>()
);

export const quoteDeleted = createAction(
  '[Closeout] Quote Deleted',
  props<{ estimateId: string; quoteId: string }>()
);

export const quoteDeletedSent = createAction(
  '[Closeout] Quote Deleted Sent',
  props<{ quoteId: string }>()
);

export const quoteDeletedSuccess = createAction(
  '[Closeout] Quote Deleted Success',
  props<{ quoteId: string }>()
);

export const quoteDeletedFailure = createAction(
  '[Closeout] Quote Deleted Failure',
  props<{ quoteId: string; error: any }>()
);

export const updateQuoteOverheadFailure = createAction(
  '[Closeout] Update Quote Overhead Failure',
  props<{ quoteId: string; error: any }>()
);

export const disconnectQuotesSignalR = createAction(
  '[Closeout] Disconnect Quotes Signal R',
  props<{ estimateId: string }>()
);