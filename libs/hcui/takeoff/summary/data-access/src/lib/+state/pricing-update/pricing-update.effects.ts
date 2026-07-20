import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as PricingUpdateActions from './pricing-update.actions';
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
import { PricingUpdateStatus } from '../../models/pricing-update-status.model';
import { PricingUpdateService } from '../../services/pricing-update.service';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
};

@Injectable()
export class PricingUpdateEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private pricingUpdateService: PricingUpdateService,
    @Inject(PRICING_UPDATE_SIGNALR_BASE_CONFIG) private pricingUpdateSignalrBaseConfig: any
  ) {}

  createPricingUpdateConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PricingUpdateActions.createPricingUpdateConnection),
      switchMap((action) => {
        const hub = {
          url: `${this.pricingUpdateSignalrBaseConfig.url}?groupId=${action.pricingUpdateId}`,
          hubName: this.pricingUpdateSignalrBaseConfig.hubName,
          automaticReconnect: true,
        };
        return of(ngrxSignalr.createSignalRHub(hub));
      })
    )
  );

  disconnectPricingUpdateConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PricingUpdateActions.disconnectPricingUpdate),
      switchMap((action) => {
        const hub = {
          url: `${this.pricingUpdateSignalrBaseConfig.url}?groupId=${action.pricingUpdateId}`,
          hubName: this.pricingUpdateSignalrBaseConfig.hubName,
        };
        return of(ngrxSignalr.stopSignalRHub(hub));
      })
    )
  );

  listenForPricingUpdateEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.pricingUpdateSignalrBaseConfig.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onCheckingPrices$ = hub.on(PricingUpdateStatus.CheckingPrices).pipe(
          map((e: { pricingSource: string }) => {
            return PricingUpdateActions.checkingPrices({ pricingSource: e.pricingSource });
          })
        );
        const onApplyingPrices$ = hub.on(PricingUpdateStatus.ApplyingPrices).pipe(
          map((e: { pricingSource: string }) => {
            return PricingUpdateActions.applyingPrices({ pricingSource: e.pricingSource });
          })
        );

        const onPricingUpdateCompleted$ = hub.on(PricingUpdateStatus.PricingUpdateCompleted).pipe(
          map(() => {
            return PricingUpdateActions.pricingUpdateCompleted();
          })
        );

        const onPricingUpdateFailed$ = hub.on(PricingUpdateStatus.PricingUpdateFailed).pipe(
          map(() => {
            return PricingUpdateActions.pricingUpdateFailed();
          })
        );

        return merge(
          onCheckingPrices$,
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
        return PricingUpdateActions.pricingUpdateConnected();
      })
    )
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName === this.pricingUpdateSignalrBaseConfig.hubName),
      map(() => {
        return PricingUpdateActions.pricingUpdateDisconnected();
      })
    )
  );

  applyPricingUpdates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PricingUpdateActions.applyPricingUpdates),
      switchMap((action) => {
        return this.pricingUpdateService
          .applyPricingUpdates(action.pricingUpdateId, action.estimateId, action.overwriteEstimatePrices)
          .pipe(map(() => ({ type: 'NO_ACTION' })));
      })
    )
  );
}
