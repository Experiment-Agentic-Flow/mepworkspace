import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ManufacturerPriceUpdateActions from './manufacturer-price-update.actions';
import { map, switchMap, filter } from 'rxjs/operators';
import { merge, of } from 'rxjs';
import { PRICING_UPDATE_SIGNALR_BASE_CONFIG } from '@hcworkspace/hcui/takeoff/summary/tokens';
import {
  HubAction,
  switchMapHubToAction,
  signalrDisconnected,
  signalrConnected,
  signalrHubUnstarted,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
} from 'ngrx-signalr-core';
import { ManufacturerPriceUpdateStatus } from '../../models/manufacturer-price-update-status.model';
import { ManufacturerPriceUpdateService } from '../../services/manufacturer-price-update.service';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
};

@Injectable()
export class ManufacturerPriceUpdateEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private manufacturerPriceUpdateService: ManufacturerPriceUpdateService,
    @Inject(PRICING_UPDATE_SIGNALR_BASE_CONFIG) private pricingUpdateSignalrBaseConfig: any
  ) {}

  createManufacturerPriceUpdateConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManufacturerPriceUpdateActions.createManufacturerPriceUpdateConnection),
      switchMap((action) => {
        const hub = {
          url: `${this.pricingUpdateSignalrBaseConfig.url}?groupId=${action.manufacturerPriceUpdateId}`,
          hubName: this.pricingUpdateSignalrBaseConfig.hubName,
          automaticReconnect: true,
        };
        return of(ngrxSignalr.createSignalRHub(hub));
      })
    )
  );

  disconnectManufacturerPriceUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManufacturerPriceUpdateActions.disconnectManufacturerPriceUpdate),
      switchMap((action) => {
        const hub = {
          url: `${this.pricingUpdateSignalrBaseConfig.url}?groupId=${action.manufacturerPriceUpdateId}`,
          hubName: this.pricingUpdateSignalrBaseConfig.hubName,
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
        const onCheckingPrices$ = hub.on(ManufacturerPriceUpdateStatus.CheckingPrices).pipe(
          map(() => {
            return ManufacturerPriceUpdateActions.checkingPrices();
          })
        );

        const onRetrievingEstimateLineItems$ = hub.on(ManufacturerPriceUpdateStatus.RetrievingEstimateLineItems).pipe(
          map(() => {
            return ManufacturerPriceUpdateActions.checkingPrices();
          })
        );

        const onApplyingPrices$ = hub.on(ManufacturerPriceUpdateStatus.ApplyingPrices).pipe(
          map(() => {
            return ManufacturerPriceUpdateActions.applyingPrices();
          })
        );

        const onPricingUpdateCompleted$ = hub.on(ManufacturerPriceUpdateStatus.PricingUpdateCompleted).pipe(
          map(() => {
            return ManufacturerPriceUpdateActions.pricingUpdateCompleted();
          })
        );

        const onPricingUpdateFailed$ = hub.on(ManufacturerPriceUpdateStatus.PricingUpdateFailed).pipe(
          map(() => {
            return ManufacturerPriceUpdateActions.pricingUpdateFailed();
          })
        );

        return merge(
          onCheckingPrices$,
          onRetrievingEstimateLineItems$,
          onApplyingPrices$,
          onPricingUpdateCompleted$,
          onPricingUpdateFailed$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  hubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName === this.pricingUpdateSignalrBaseConfig.hubName),
      map(() => {
        return ManufacturerPriceUpdateActions.manufacturerPricingUpdateConnected();
      })
    )
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName === this.pricingUpdateSignalrBaseConfig.hubName),
      map(() => {
        return ManufacturerPriceUpdateActions.manufacturerPricingUpdateDisconnected();
      })
    )
  );

  manufacturerPricingUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManufacturerPriceUpdateActions.manufacturerPricingUpdate),
      switchMap((action: any) => {
        return this.manufacturerPriceUpdateService
          .manufacturerPricingUpdate(action.groupId, action.estimateId, action.acceptMockPriceUpdates)
          .pipe(map(() => ({ type: 'NO_ACTION' })));
      })
    )
  );

  applyManufacturerPriceUpdates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManufacturerPriceUpdateActions.applyManufacturerPriceUpdates),
      switchMap((action) => {
        return this.manufacturerPriceUpdateService
          .applyManufacturerPriceUpdates(action.groupId, action.estimateId, action.requestId)
          .pipe(map(() => ({ type: 'NO_ACTION' })));
      })
    )
  );
}
