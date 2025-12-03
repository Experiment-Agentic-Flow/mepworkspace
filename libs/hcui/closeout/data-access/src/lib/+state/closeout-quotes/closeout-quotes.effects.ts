import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { CLOSEOUT_HUB_HOST_URI_BASE } from "@hcworkspace/hcui/closeout/tokens";
import { merge, of } from "rxjs";
import { catchError, filter, map, switchMap } from "rxjs/operators";
import { CloseoutQuote } from "../../models";
import * as CloseoutActions from './closeout-quotes.actions';
import {
  createSignalRHub,
  startSignalRHub,
  signalrHubUnstarted,
  switchMapHubToAction,
  HubAction,
  stopSignalRHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
} from 'ngrx-signalr-core';
import { CloseoutQuotesService } from "../../services/closeout-quotes.service";

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
};

@Injectable()
export class CloseoutQuotesEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private closeoutQuotesService: CloseoutQuotesService,
    @Inject(CLOSEOUT_HUB_HOST_URI_BASE) private closeoutHub
  ) {}

  loadQuotes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.loadQuotes),
      switchMap((action) => {
        return this.closeoutQuotesService.getQuotes(action.estimateId).pipe(
          map((quotes) => {
            const quoteData: CloseoutQuote[] = quotes.map(quote => ({
              id: quote.id,
              estimateId: quote.estimateId,
              description: quote.description,
              supplier: quote.supplier,
              supplierId: quote.supplierId,
              cost: quote.cost,
              costAdjPercent: quote.costAdjPercent,
              costAdjAmount: quote.costAdjAmount,
              netCost: quote.netCost,
              tax: quote.tax,
              overhead: quote.overhead,
              markup: quote.markup,
              total: quote.total,
              createdDate: quote.createdDate
            }));
            return CloseoutActions.loadQuotesSuccess({ quotes: quoteData });
          }),
          catchError((error) => {
            return of(CloseoutActions.loadQuotesFailure(error));
          })
        );
      })
    )
  );

  quoteCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.quoteCreated),
      switchMap((action) =>
        this.closeoutQuotesService.createQuote(action.quote).pipe(
          map((quote) => {
            const quoteData: CloseoutQuote = {
              id: quote.id,
              estimateId: quote.estimateId,
              description: quote.description,
              supplier: quote.supplier,
              supplierId: quote.supplierId,
              cost: quote.cost,
              costAdjPercent: quote.costAdjPercent,
              costAdjAmount: quote.costAdjAmount,
              netCost: quote.netCost,
              tax: quote.tax,
              overhead: quote.overhead,
              markup: quote.markup,
              total: quote.total,
              createdDate: quote.createdDate
            };
            return CloseoutActions.quoteCreatedSent({ quote: quoteData });
          }),
          catchError((error) => {
            return of(CloseoutActions.quoteCreatedFailure({ quoteId: action.quote.id, error }));
          })
        )
      )
    )
  );

  createCloseoutQuotesHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.createQuotesSignalR),
      map((action) => {
        var estimateId = action.estimateId;
        var quotesHub = {
          url: `${this.closeoutHub.url}?estimateId=${estimateId}`,
          hubName: this.closeoutHub.hubName,
          automaticReconnect: true
        };
        return createSignalRHub(quotesHub);
      })
    )
  );

  updateQuoteCost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuoteCost),
      switchMap(({ estimateId, quoteId, cost }) =>
        this.closeoutQuotesService.updateQuoteCost(estimateId, quoteId, cost).pipe(
          map(() =>
            CloseoutActions.updateQuoteCostSent({ quoteId, cost })
          ),
          catchError((error) =>
            of(CloseoutActions.updateQuoteCostFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  updateQuoteCostAdjustment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuoteCostAdjustment),
      switchMap(({ estimateId, quoteId, costAdjPercent, costAdjAmount }) =>
        this.closeoutQuotesService.updateQuoteCostAdjustment(estimateId, quoteId, costAdjPercent, costAdjAmount).pipe(
          map(() =>
            CloseoutActions.updateQuoteCostAdjustmentSent({ quoteId, costAdjPercent, costAdjAmount })
          ),
          catchError((error) =>
            of(CloseoutActions.updateQuoteCostAdjustmentFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  updateQuoteTax$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuoteTax),
      switchMap(({ estimateId, quoteId, tax }) =>
        this.closeoutQuotesService.updateQuoteTax(estimateId, quoteId, tax).pipe(
          map(() =>
            CloseoutActions.updateQuoteTaxSent({ quoteId, tax })
          ),
          catchError((error) =>
            of(CloseoutActions.updateQuoteTaxFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  updateQuoteOverhead$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuoteOverhead),
      switchMap(({ estimateId, quoteId, overhead }) =>
        this.closeoutQuotesService.updateQuoteOverhead(estimateId, quoteId, overhead).pipe(
          map(() =>
            CloseoutActions.updateQuoteOverheadSent({ quoteId, overhead })
          ),
          catchError((error) =>
            of(CloseoutActions.updateQuoteOverheadFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  updateQuoteMarkup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuoteMarkup),
      switchMap(({ estimateId, quoteId, markup }) =>
        this.closeoutQuotesService.updateQuoteMarkup(estimateId, quoteId, markup).pipe(
          map(() =>
            CloseoutActions.updateQuoteMarkupSent({ quoteId, markup })
          ),
          catchError((error) =>
            of(CloseoutActions.updateQuoteMarkupFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  quoteDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.quoteDeleted),
      switchMap(({ estimateId, quoteId }) =>
        this.closeoutQuotesService.deleteQuote(estimateId, quoteId).pipe(
          map(() => 
            CloseoutActions.quoteDeletedSent({ quoteId })
          ),
          catchError((error) => 
            of(CloseoutActions.quoteDeletedFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  updateQuotesDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuotesDetails),
      switchMap(({ quoteId, description, supplier }) =>
        this.closeoutQuotesService.updateQuoteDetails(quoteId, description, supplier).pipe(
          map((quote) =>
            CloseoutActions.updateQuotesDetailsSuccess({ 
              quoteId: quote.id, 
              description: quote.description, 
              supplier: quote.supplier 
            })
          ),
          catchError((error) =>
            of(CloseoutActions.updateQuotesDetailsFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  // --- SIGNALR HUB FOR QUOTE COST UPDATES ---
  listenToQuoteUpdates$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.closeoutHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        // Listen for the QuoteCostUpdated event from the server
        const onQuoteCostUpdated$ = hub
          .on<{ 
            quoteId: string; 
            cost: number; 
            costAdjPercent?: number; 
            costAdjAmount?: number; 
            netCost: number; 
            quoteTotal: number;
          }>('QuoteCostUpdated')
          .pipe(
            map((payload) => 
              CloseoutActions.updateQuoteCostSuccess({
                quoteId: payload.quoteId,
                cost: payload.cost,
                costAdjPercent: payload.costAdjPercent,
                costAdjAmount: payload.costAdjAmount,
                netCost: payload.netCost,
                quoteTotal: payload.quoteTotal,
              })
            )
          );

        const onQuoteCostAdjustmentUpdated$ = hub
          .on<{ 
            quoteId: string;
            costAdjPercent?: number;
            costAdjAmount?: number;
            netCost: number;
            quoteTotal: number;
          }>('QuoteCostAdjustmentUpdated')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteCostAdjustmentSuccess({
                quoteId: payload.quoteId,
                costAdjPercent: payload.costAdjPercent,
                costAdjAmount: payload.costAdjAmount,
                netCost: payload.netCost,
                quoteTotal: payload.quoteTotal,
              }),
            )
          );

        const onQuoteTaxUpdated$ = hub
          .on<{ quoteId: string; tax: number; netCost: number; quoteTotal: number }>('QuoteTaxUpdated')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteTaxSuccess({
                quoteId: payload.quoteId,
                tax: payload.tax,
                netCost: payload.netCost,
                quoteTotal: payload.quoteTotal,
              })
            )
          );
          
        const onQuoteMarkupUpdated$ = hub
          .on<{ quoteId: string; markup: number; netCost: number; quoteTotal: number }>('QuoteMarkupUpdated')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteMarkupSuccess({
                quoteId: payload.quoteId,
                markup: payload.markup,
                netCost: payload.netCost,
                quoteTotal: payload.quoteTotal,
              })
            )
          );

        const onQuoteOverheadUpdated$ = hub
          .on<{ quoteId: string; overhead: number; netCost: number; quoteTotal: number }>('QuoteOverheadUpdated')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteOverheadSuccess({
                quoteId: payload.quoteId,
                overhead: payload.overhead,
                netCost: payload.netCost,
                quoteTotal: payload.quoteTotal,
              })
            )
          );
          
        const onQuoteDeleted$ = hub
          .on<{ 
            quoteId: string;
          }>('QuoteDeleted')
          .pipe(
            map((payload) =>
              CloseoutActions.quoteDeletedSuccess({
                quoteId: payload.quoteId
              }),
            )
          );
          
        const onQuoteCreated$ = hub
          .on<{ 
            quote: CloseoutQuote;
          }>('QuoteCreated')
          .pipe(
            map((payload) =>
              CloseoutActions.quoteCreatedSuccess({
                quote: payload.quote
              }),
            )
          );

        // Listen for errors
        const onQuoteCostUpdateError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteCostUpdateError')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteCostFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );

        const onQuoteCostAdjustmentUpdateError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteCostAdjustmentUpdateError')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteCostAdjustmentFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );
          
        const onQuoteTaxUpdateError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteTaxUpdateError')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteTaxFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );

        const onQuoteOverheadUpdateError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteOverheadUpdateError')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteOverheadFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );

        const onQuoteMarkupUpdateError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteMarkupUpdateError')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteMarkupFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );

        const onQuoteDeleteError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteDeleteError')
          .pipe(
            map((payload) =>
              CloseoutActions.quoteDeletedFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );

        const onQuoteCreateError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteCreateError')
          .pipe(
            map((payload) =>
              CloseoutActions.quoteCreatedFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );

        return merge(
          onQuoteCostUpdated$,
          onQuoteCostAdjustmentUpdated$,
          onQuoteTaxUpdated$,
          onQuoteOverheadUpdated$,
          onQuoteMarkupUpdated$,
          onQuoteDeleted$,
          onQuoteCreated$,
          onQuoteCostUpdateError$,
          onQuoteCostAdjustmentUpdateError$,
          onQuoteTaxUpdateError$,
          onQuoteOverheadUpdateError$,
          onQuoteMarkupUpdateError$,
          onQuoteDeleteError$,
          onQuoteCreateError$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  disconnectQuotesSignalR$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.disconnectQuotesSignalR),
      switchMap((action) => {
        const hub = {
          url: `${this.closeoutHub.url}?estimateId=${action.estimateId}`,
          hubName: this.closeoutHub.hubName,
        };
        return of(ngrxSignalr.stopSignalRHub(hub));
      })
    )
  );
  
}