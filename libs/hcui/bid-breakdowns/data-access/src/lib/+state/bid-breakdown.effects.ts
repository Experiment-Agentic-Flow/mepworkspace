import { inject, Injectable } from '@angular/core';
import { CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/closeout/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  createSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { merge, of } from 'rxjs';
import { catchError, filter, map, switchMap, tap } from 'rxjs/operators';
import { BidBreakdownService } from '../services/bid-breakdown.service';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownFacade } from './bid-breakdown.facade';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
};

@Injectable()
export class BidBreakdownEffects {
  private readonly actions$ = inject(Actions);
  private readonly actionsHub$ = inject(Actions<HubAction>);
  private readonly bidBreakdownService = inject(BidBreakdownService);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly toastService = inject(ToastService);
  private readonly translocoService = inject(TranslocoService);
  private readonly bidBreakdownCalculationHub = inject(CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE);

  loadBidBreakdownDefinitions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.loadBidBreakdownDefinitions),
      switchMap(() =>
        this.bidBreakdownService.getBidBreakdownDefinitions().pipe(
          map((bidBreakdownDefinitions) =>
            BidBreakdownActions.bidBreakdownDefinitionsLoaded({ bidBreakdownDefinitions })
          ),
          catchError((error) => {
            return of(BidBreakdownActions.bidBreakdownDefinitionsLoadError({ error }));
          })
        )
      )
    )
  );

  loadBidBreakdownsWithSagaState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.loadBidBreakdownsWithSagaState),
      switchMap((action) =>
        this.bidBreakdownService.getBidBreakdownsWithSagaState(action.bidBreakdownDefinitionId).pipe(
          map((bidBreakdowns) =>
            BidBreakdownActions.bidBreakdownsLoaded({
              bidBreakdowns: bidBreakdowns.items,
              calculationStatus: bidBreakdowns.currentState,
            })
          ),
          catchError((error) => {
            return of(BidBreakdownActions.bidBreakdownsLoadError({ error }));
          })
        )
      )
    )
  );

  triggerForceCalculationOnWaiting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.bidBreakdownsLoaded),
      filter(({ calculationStatus }) => calculationStatus === 'Waiting'),
      switchMap(() =>
        this.bidBreakdownService.forceCalculation().pipe(
          map(() => BidBreakdownActions.forceCalculationSuccess()),
          catchError(() => of(BidBreakdownActions.forceCalculationFailed()))
        )
      )
    )
  );

  initBidBreakdownView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.initBidBreakdownView),
      map(() => BidBreakdownActions.createBidBreakdownCalculationHub())
    )
  );

  createBidBreakdownCalculationHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.createBidBreakdownCalculationHub),
      map(() => {
        const hub = {
          url: `${this.bidBreakdownCalculationHub.url}?estimateId=${this.estimatesApi.selectedEstimateId()}`,
          hubName: this.bidBreakdownCalculationHub.hubName,
          automaticReconnect: true,
        };

        return ngrxSignalr.createSignalRHub(hub);
      })
    )
  );

  loadDataAfterHubStarts$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected), // specific action from ngrx-signalr-core
      filter((action: any) => action.hubName === this.bidBreakdownCalculationHub.hubName),
      map(() => this.bidBreakdownFacade.selectedBidBreakdownDefinition()),
      filter((definition) => definition !== null),
      map((definition) =>
        BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId: definition.id })
      )
    )
  );

  listenToBidBreakdownCalculationEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter(/* istanbul ignore next */ (action) => action.hubName === this.bidBreakdownCalculationHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onCompleted$ = hub
          .on<{ estimateId: string; applicationId: string; customerId: string }>('BidBreakdownCalculationCompleted')
          .pipe(map((payload) => BidBreakdownActions.bidBreakdownCalculationCompleted(payload)));

        const onFailed$ = hub
          .on<{
            estimateId: string;
            applicationId: string;
            customerId: string;
            result: string;
          }>('BidBreakdownCalculationFailed')
          .pipe(map((payload) => BidBreakdownActions.bidBreakdownCalculationFailed(payload)));

        return merge(onCompleted$, onFailed$, of(ngrxSignalr.startSignalRHub(hub)));
      })
    )
  );

  stopHubOnCompletion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.bidBreakdownCalculationCompleted, BidBreakdownActions.bidBreakdownCalculationFailed),
      map(() => BidBreakdownActions.stopBidBreakdownCalculationHub())
    )
  );

  // Disconnect the hub immediately if the data lands in a terminal state
  stopHubOnTerminalState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.bidBreakdownsLoaded),
      filter(
        ({ calculationStatus }) =>
          calculationStatus === 'NotFound' || calculationStatus === 'CompletedCalculation' || calculationStatus  === 'FailedCalculation'
      ),
      map(() => BidBreakdownActions.stopBidBreakdownCalculationHub())
    )
  );

  stopBidBreakdownCalculationHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.stopBidBreakdownCalculationHub),
      map(() => {
        const hub = {
          url: `${this.bidBreakdownCalculationHub.url}?estimateId=${this.estimatesApi.selectedEstimateId()}`,
          hubName: this.bidBreakdownCalculationHub.hubName,
        };

        return ngrxSignalr.stopSignalRHub(hub);
      })
    )
  );

  reloadBidBreakdownsOnCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.bidBreakdownCalculationCompleted),
      map(() => this.bidBreakdownFacade.selectedBidBreakdownDefinition()),
      filter((bidBreakdownDefinition) => bidBreakdownDefinition !== null),
      map((bidBreakdownDefinition) =>
        BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId: bidBreakdownDefinition.id })
      )
    )
  );

  loadBidBreakdowns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.loadBidBreakdowns),
      switchMap((action) =>
        this.bidBreakdownService.getBidBreakdowns(action.bidBreakdownDefinitionId).pipe(
          map((bidBreakdowns) =>
            BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns, calculationStatus: 'NotFound' })
          ),
          catchError((error) => {
            return of(BidBreakdownActions.bidBreakdownsLoadError({ error }));
          })
        )
      )
    )
  );

  toastOnCalculationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BidBreakdownActions.bidBreakdownCalculationFailed),
        tap(() => {
          this.toastService.error(this.translocoService.translate('bidBreakdownFeature.calculationFailed'));
        })
      ),
    { dispatch: false }
  );
}
