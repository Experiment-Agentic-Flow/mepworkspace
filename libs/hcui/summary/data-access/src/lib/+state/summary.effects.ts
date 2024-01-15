import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import {
  PricingUpdateDisconnected,
  PricingUpdateCompleted,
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
  EstimateLineItemsRetrieved,
  NewPricesRetrieved,
  ComputedNewPricesForEstimateLineItems,
  ComputedNewPricesAssemblyLineItems,
  PricingUpdateFailed,
} from './summary.actions';
import { map, take, mergeMap, switchMap, catchError, withLatestFrom, filter } from 'rxjs/operators';
import { combineLatest, merge, of } from 'rxjs';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryFacade } from './summary.facade';
import { summaryQuery } from './summary.selectors';
import { Store } from '@ngrx/store';
import { SummaryPartialState } from './summary.reducer';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import {
  HubAction,
  switchMapHubToAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
} from 'ngrx-signalr-core';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { TranslocoService } from '@ngneat/transloco';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class SummaryEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private estimatesFacade: HcuiEstimatesFacade,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private summaryFacade: SummaryFacade,
    private translocoService: TranslocoService,
    private store: Store<SummaryPartialState>,
    @Inject(SummaryDataAccessConfig) private summaryDataAccessConfig: SummaryDataAccessConfig
  ) {}

  listenToPricingUpdateEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.summaryDataAccessConfig.pricingUpdateHubConfig.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onEstimateLineItemsRetrieved$ = hub.on('EstimateLineItemsRetrieved').pipe(
          map(() => {
            return new EstimateLineItemsRetrieved(
              this.translocoService.translate('summaryFeature.estimateLineItemsRetrieved')
            );
          })
        );

        const onNewPricesRetrieved$ = hub.on('NewPricesRetrieved').pipe(
          map(() => {
            return new NewPricesRetrieved(this.translocoService.translate('summaryFeature.newPricesRetrieved'));
          })
        );

        const onComputedNewPricesForEstimateLineItems$ = hub.on('ComputedNewPricesForEstimateLineItems').pipe(
          map(() => {
            return new ComputedNewPricesForEstimateLineItems(
              this.translocoService.translate('summaryFeature.computedNewPricesForEstimateLineItems')
            );
          })
        );

        const onComputedNewPricesAssemblyLineItems$ = hub.on('ComputedNewPricesAssemblyLineItems').pipe(
          map(() => {
            return new ComputedNewPricesAssemblyLineItems(
              this.translocoService.translate('summaryFeature.computedNewPricesAssemblyLineItems')
            );
          })
        );

        const onPricingUpdateCompleted$ = hub.on('PricingUpdateCompleted').pipe(
          map(() => {
            return new PricingUpdateCompleted(this.translocoService.translate('summaryFeature.pricingUpdateCompleted'));
          })
        );

        const onPricingUpdateFailed$ = hub.on('PricingUpdateFailed').pipe(
          map(() => {
            return new PricingUpdateFailed();
          })
        );

        return merge(
          onEstimateLineItemsRetrieved$,
          onNewPricesRetrieved$,
          onComputedNewPricesForEstimateLineItems$,
          onComputedNewPricesAssemblyLineItems$,
          onPricingUpdateCompleted$,
          onPricingUpdateFailed$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName === this.summaryDataAccessConfig.pricingUpdateHubConfig.hubName),
      map(() => {
        return new PricingUpdateDisconnected();
      })
    )
  );

  startUpdatePricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.StartPricingUpdate),
      switchMap((action: any) => {
        return this.lineItemSummaryService
          .startPricingUpdate(action.manufacturerUpdateModel)
          .pipe(map(() => ({ type: 'NO_ACTION' })));
      })
    )
  );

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
          return of(new GetReplacedItemDetailSuccess(replacedItemDetail));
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
