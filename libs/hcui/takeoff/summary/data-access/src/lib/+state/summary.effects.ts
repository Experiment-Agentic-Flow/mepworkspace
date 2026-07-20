import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import {
  SummaryActionTypes,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  LoadSummaryNotification,
  AlternateItemSelected,
  GetReplacedItemDetailSuccess,
  GetReplacedItemDetailError,
  CreateAndSendQuote,
  CreateAndSendQuoteSuccess,
  CreateAndSendQuoteError,
} from './summary.actions';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { map, take, mergeMap, switchMap, catchError, withLatestFrom } from 'rxjs/operators';
import { combineLatest, of } from 'rxjs';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { summaryQuery } from './summary.selectors';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from './summary.reducer';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';

@Injectable()
export class SummaryEffects {
  private customer$ = toObservable(this.customerApi.customer);

  constructor(
    private actions$: Actions,
    private estimatesFacade: HcuiEstimatesFacade,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private store: Store<SummaryPartialState>,
    private customerApi: CustomerApi,
    private estimatesApi: EstimatesApi
  ) {}

  loadSummaryNotifications$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadSummaryNotification),
      fetch({
        run: () => {
          return this.estimatesFacade.selectedEstimate$.pipe(
            take(1),
            switchMap((estimate) => {
              return this.lineItemSummaryService.getNotifications(estimate.id);
            }),
            map((data) => new SummaryNotificationLoaded(data))
          );
        },
        onError: (action: LoadSummaryNotification, error) => {
          return new SummaryNotificationError(error);
        },
      })
    )
  );

  getReplacedItemDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.AlternateItemSelected),
      withLatestFrom(this.store.select(summaryQuery.getReplacedItemDetails), this.estimatesApi.selectedEstimate$),
      switchMap(
        ([action, replacedItemDetails, selectedEstimate]: [AlternateItemSelected, ReplacedItemDetail[], any]) => {
          const replacedItemDetail = replacedItemDetails.find((item) => item.id === action.replacedId);

          if (replacedItemDetail) {
            return of(new GetReplacedItemDetailSuccess(replacedItemDetail));
          }

          return this.lineItemSummaryService.getReplacedItemDetail(selectedEstimate.id, action.replacedId).pipe(
            map((data) => new GetReplacedItemDetailSuccess(data, true)),
            catchError(() => {
              return of(new GetReplacedItemDetailError());
            })
          );
        }
      )
    )
  );

  createAndSendQuote$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.CreateAndSendQuote),
      switchMap((action: CreateAndSendQuote) =>
        combineLatest([this.customer$, this.estimatesApi.selectedEstimate$]).pipe(
          take(1),
          map(
            ([customer, estimate]) =>
              ({
                attachments: action.payload.sendQuoteModel.attachments,
                customerName: customer.accountName,
                isSplitPriceLabourUnitEnabled: true,
                estimateId: estimate.id,
                estimateLineItemIds: action.payload.itemIds,
                estimateName: estimate.name,
                estimateNumber: estimate.estimateid,
                fromAddress: action.payload.sendQuoteModel.fromAddress,
                fromName: action.payload.sendQuoteModel.fromName,
                htmlContent: action.payload.sendQuoteModel.htmlContent,
                quoteName: action.payload.sendQuoteModel.subject,
                suppliers: action.payload.sendQuoteModel.vendors.map((vendor) => ({
                  supplierName: vendor.vendorName,
                  supplierEmail: vendor.vendorEmail,
                })),
              }) as QuoteCreateRequestModel
          ),
          mergeMap((quoteCreateRequest) =>
            this.lineItemSummaryService.createAndSendQuote(quoteCreateRequest).pipe(
              map((quoteId) => new CreateAndSendQuoteSuccess(quoteId)),
              catchError((error) => of(new CreateAndSendQuoteError(error)))
            )
          )
        )
      )
    )
  );
}
