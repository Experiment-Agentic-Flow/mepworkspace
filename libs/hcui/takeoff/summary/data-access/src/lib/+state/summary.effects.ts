import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import {
  ManufacturerPricingUpdateDisconnected,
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
import { PRICING_UPDATE_SIGNALR_BASE_CONFIG } from '@hcworkspace/hcui/takeoff/summary/tokens';
import {
  HubAction,
  switchMapHubToAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
} from 'ngrx-signalr-core';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
};

@Injectable()
export class SummaryEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private estimatesFacade: HcuiEstimatesFacade,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private summaryFacade: SummaryFacade,
    private store: Store<SummaryPartialState>,
    @Inject(PRICING_UPDATE_SIGNALR_BASE_CONFIG) private pricingUpdateSignalrBaseConfig: any
  ) {}

  summaryLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryLoaded),
      switchMap((action: any) => {
        const hub = {
          url: `${this.pricingUpdateSignalrBaseConfig.url}?groupId=${action.userId}`,
          hubName: this.pricingUpdateSignalrBaseConfig.hubName,
          automaticReconnect: true,
        };
        return of(ngrxSignalr.createSignalRHub(hub));
      })
    )
  );

  summaryUnloaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryUnloaded),
      switchMap((action: any) => {
        const hub = {
          url: `${this.pricingUpdateSignalrBaseConfig.url}?groupId=${action.userId}`,
          hubName: this.pricingUpdateSignalrBaseConfig.hubName,
          automaticReconnect: true,
        };
        return of(ngrxSignalr.stopSignalRHub(hub));
      })
    )
  );

  listenToPricingUpdateEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.pricingUpdateSignalrBaseConfig.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onEstimateLineItemsRetrieved$ = hub.on(EstimateLineItemsRetrieved.name).pipe(
          map(() => {
            return new EstimateLineItemsRetrieved();
          })
        );

        const onNewPricesRetrieved$ = hub.on(NewPricesRetrieved.name).pipe(
          map(() => {
            return new NewPricesRetrieved();
          })
        );

        const onComputedNewPricesForEstimateLineItems$ = hub.on(ComputedNewPricesForEstimateLineItems.name).pipe(
          map(() => {
            return new ComputedNewPricesForEstimateLineItems();
          })
        );

        const onComputedNewPricesAssemblyLineItems$ = hub.on(ComputedNewPricesAssemblyLineItems.name).pipe(
          map(() => {
            return new ComputedNewPricesAssemblyLineItems();
          })
        );

        const onPricingUpdateCompleted$ = hub.on(PricingUpdateCompleted.name).pipe(
          map(() => {
            return new PricingUpdateCompleted();
          })
        );

        const onPricingUpdateFailed$ = hub.on(PricingUpdateFailed.name).pipe(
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
      filter((action) => action.hubName === this.pricingUpdateSignalrBaseConfig.hubName),
      map(() => {
        return new ManufacturerPricingUpdateDisconnected();
      })
    )
  );

  manufacturerPricingUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.ManufacturerPricingUpdate),
      switchMap((action: any) => {
        return this.lineItemSummaryService
          .manufacturerPricingUpdate(action.groupId, action.estimateId)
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
