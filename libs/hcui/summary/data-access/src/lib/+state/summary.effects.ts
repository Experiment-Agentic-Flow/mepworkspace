import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import {
  SummaryActionTypes,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  LoadSummaryNotification,
  ApplyPricingUpdateforEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItemsSuccess,
  ApplyPricingUpdateforEstimateLineItemsError,
  AlternateItemSelected,
  GetReplacedItemDetailSuccess,
  GetReplacedItemDetailError,
} from './summary.actions';
import { map, take, mergeMap, switchMap, catchError, withLatestFrom, delay } from 'rxjs/operators';
import { combineLatest, of } from 'rxjs';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryFacade } from './summary.facade';
import { summaryQuery } from './summary.selectors';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from './summary.reducer';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';

@Injectable()
export class SummaryEffects {
  constructor(
    private actions$: Actions,
    private estimatesFacade: HcuiEstimatesFacade,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private summaryFacade: SummaryFacade,
    private store: Store<SummaryPartialState>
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

  applyPricingUpdateforEstimateLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.ApplyPricingUpdateforEstimateLineItems),
      fetch({
        run: () => {
          return combineLatest([
            this.estimatesFacade.selectedEstimateId$,
            this.summaryFacade.priceUpdateEstimateLineItems$,
          ]).pipe(
            take(1),
            switchMap(([estimateId, updates]) => {
              return this.lineItemSummaryService
                .applyEstimateLineItemsForPriceUpdate(estimateId, updates)
                .pipe(
                  mergeMap(() => [
                    new ApplyPricingUpdateforEstimateLineItemsSuccess(estimateId),
                    new LoadSummaryNotification(),
                  ])
                );
            })
          );
        },
        onError: (action: ApplyPricingUpdateforEstimateLineItems, error) => {
          return new ApplyPricingUpdateforEstimateLineItemsError(error);
        },
      })
    )
  );

  getReplacedItemDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.AlternateItemSelected),
      withLatestFrom(this.store.select(summaryQuery.getReplacedItemDetails)),
      switchMap(([action, replacedItemDetails]: [AlternateItemSelected, ReplacedItemDetail[]]) => {
        const replacedItemDetail = replacedItemDetails.find((item) => item.id === action.replacedId);

        if (replacedItemDetail) {
          return of(new GetReplacedItemDetailSuccess(replacedItemDetail)).pipe(delay(100));
        }

        return this.lineItemSummaryService.getReplacedItemDetail(action.replacedId).pipe(
          map((data) => new GetReplacedItemDetailSuccess(data, true)),
          catchError(() => {
            return of(new GetReplacedItemDetailError());
          })
        );
      })
    )
  );
}
