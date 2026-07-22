import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import * as CloseoutQuotesActions from './closeout-quotes.actions';
import { map } from 'rxjs';
import { CloseoutPartialState } from '../closeout.reducer';
import { Store } from '@ngrx/store';
import { CloseoutQuote } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class CloseoutQuotesFacade {
  constructor(
    private actions$: Actions,
    private store: Store<CloseoutPartialState>
  ) {}

  // Quote related selectors for UI
  quoteCreatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.quoteCreatedSuccess),
    map((action) => action.quote)
  );

  quoteCreatedFailure$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.quoteCreatedFailure),
    map((action) => ({ quoteId: action.quoteId }))
  );

  quoteLoadedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.loadQuotesSuccess),
    map((action) => action.quotes)
  );

  quoteLoadedFailure$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.loadQuotesFailure),
    map((action) => action.error)
  );
  quoteDeletedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.quoteDeletedSuccess),
    map((action) => ({ quoteId: action.quoteId }))
  );

  quoteDeletedFailure$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.quoteDeletedFailure),
    map((action) => ({ quoteId: action.quoteId }))
  );

  quoteDetailsUpdatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.updateQuotesDetailsSuccess),
    map((action) => ({ quoteId: action.quoteId, description: action.description, supplier: action.supplier }))
  );

  quoteDetailsUpdatedFailure$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.updateQuotesDetailsFailure),
    map((action) => ({ quoteId: action.quoteId }))
  );

  quoteCostUpdatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.updateQuoteCostSuccess), // Add other update successes here once added to trigger update on the UI
    map((action) => {
      return {
        quoteId: action.quoteId,
        cost: action.cost,
        netCost: action.netCost,
        quoteTotal: action.quoteTotal,
      };
    })
  );

  quoteCostAdjustmentUpdatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.updateQuoteCostAdjustmentSuccess), // Add other update successes here once added to trigger update on the UI
    map((action) => {
      return {
        quoteId: action.quoteId,
        costAdjPercent: action.costAdjPercent,
        costAdjAmount: action.costAdjAmount,
        netCost: action.netCost,
        quoteTotal: action.quoteTotal,
      };
    })
  );

  quoteTaxUpdatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.updateQuoteTaxSuccess),
    map((action) => {
      return {
        quoteId: action.quoteId,
        tax: action.tax,
        netCost: action.netCost,
        quoteTotal: action.quoteTotal,
      };
    })
  );

  quoteMarkupUpdatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.updateQuoteMarkupSuccess),
    map((action) => {
      return {
        quoteId: action.quoteId,
        markup: action.markup,
        netCost: action.netCost,
        quoteTotal: action.quoteTotal,
      };
    })
  );

  quoteOverheadUpdatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutQuotesActions.updateQuoteOverheadSuccess), // Add other update successes here once added to trigger update on the UI
    map((action) => {
      return {
        quoteId: action.quoteId,
        overhead: action.overhead,
        netCost: action.netCost,
        quoteTotal: action.quoteTotal,
      };
    })
  );

  quoteUpdatedFailure$ = this.actions$.pipe(
    ofType(
      CloseoutQuotesActions.updateQuotesDetailsFailure,
      CloseoutQuotesActions.updateQuoteCostFailure,
      CloseoutQuotesActions.updateQuoteCostAdjustmentFailure,
      CloseoutQuotesActions.updateQuoteTaxFailure,
      CloseoutQuotesActions.updateQuoteOverheadFailure,
      CloseoutQuotesActions.updateQuoteMarkupFailure
    ),
    map((action) => ({ quoteId: action.quoteId }))
  );

  startQuotesSignalR(estimateId: string) {
    this.store.dispatch(CloseoutQuotesActions.createQuotesSignalR({ estimateId }));
  }

  loadQuotes(estimateId: string) {
    this.store.dispatch(CloseoutQuotesActions.loadQuotes({ estimateId: estimateId }));
  }

  quoteCreated(quote: CloseoutQuote) {
    this.store.dispatch(CloseoutQuotesActions.quoteCreated({ quote: quote }));
  }

  updateQuoteCost(estimateId: string, quoteId: string, cost: number) {
    this.store.dispatch(CloseoutQuotesActions.updateQuoteCost({ estimateId, quoteId, cost }));
  }

  updateQuoteCostAdjustment(estimateId: string, quoteId: string, costAdjPercent?: number, costAdjAmount?: number) {
    this.store.dispatch(
      CloseoutQuotesActions.updateQuoteCostAdjustment({ estimateId, quoteId, costAdjPercent, costAdjAmount })
    );
  }

  updateQuoteTax(estimateId: string, quoteId: string, tax: number) {
    this.store.dispatch(CloseoutQuotesActions.updateQuoteTax({ estimateId, quoteId, tax }));
  }

  updateQuoteMarkup(estimateId: string, quoteId: string, markup: number) {
    this.store.dispatch(CloseoutQuotesActions.updateQuoteMarkup({ estimateId, quoteId, markup }));
  }

  quoteDeleted(estimateId: string, quoteId: string) {
    this.store.dispatch(CloseoutQuotesActions.quoteDeleted({ estimateId, quoteId }));
  }

  updateQuoteOverhead(estimateId: string, quoteId: string, overhead: number) {
    this.store.dispatch(CloseoutQuotesActions.updateQuoteOverhead({ estimateId, quoteId, overhead }));
  }

  updateQuotesDetails(quoteId: string, description: string, supplier: string) {
    this.store.dispatch(CloseoutQuotesActions.updateQuotesDetails({ quoteId, description, supplier }));
  }

  disconnectQuotesSignalR(estimateId: string) {
    this.store.dispatch(CloseoutQuotesActions.disconnectQuotesSignalR({ estimateId }));
  }
}
