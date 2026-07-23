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
  findHub,
} from 'ngrx-signalr-core';
import { merge, of } from 'rxjs';
import { catchError, filter, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { BidBreakdownService } from '../services/bid-breakdown.service';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownFacade } from './bid-breakdown.facade';
import { BID_BREAKDOWN_HUB_EVENTS } from '@hcworkspace/hcui/bid-breakdowns/model';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  findHub,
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

  // Captures the estimateId used when the hub was created/started so the stop effect targets
  // the exact same hub even if the user switches estimates before the hub is stopped.
  private activeHubEstimateId: string | null = null;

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
      switchMap(() => {
        this.activeHubEstimateId = this.estimatesApi.selectedEstimateId();

        const hubConfig = {
          url: `${this.bidBreakdownCalculationHub.url}?estimateId=${this.activeHubEstimateId}`,
          hubName: this.bidBreakdownCalculationHub.hubName,
          automaticReconnect: true,
        };

        const existingHub = ngrxSignalr.findHub(hubConfig);
        return of(
          existingHub
            ? ngrxSignalr.startSignalRHub({ url: hubConfig.url, hubName: hubConfig.hubName })
            : ngrxSignalr.createSignalRHub(hubConfig)
        );
      })
    )
  );

  loadDataAfterHubStarts$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName === this.bidBreakdownCalculationHub.hubName),
      map(() => this.bidBreakdownFacade.selectedBidBreakdownDefinition()),
      filter((definition) => definition !== null),
      map((definition) =>
        BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId: definition.id })
      )
    )
  );

  startHubAfterCreation$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.bidBreakdownCalculationHub.hubName),
      map((action) => ngrxSignalr.startSignalRHub({ hubName: action.hubName, url: action.url }))
    )
  );

  listenToBidBreakdownCalculationEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName === this.bidBreakdownCalculationHub.hubName),
      switchMap((action) => {
        const hub = ngrxSignalr.findHub(action);
        if (!hub) {
          return of<never>();
        }

        const onCompleted$ = hub
          .on<{ estimateId: string; applicationId: string; customerId: string }>(BID_BREAKDOWN_HUB_EVENTS.completed)
          .pipe(map((payload) => BidBreakdownActions.bidBreakdownCalculationCompleted(payload)));

        const onFailed$ = hub
          .on<{
            estimateId: string;
            applicationId: string;
            customerId: string;
            result: string;
          }>(BID_BREAKDOWN_HUB_EVENTS.failed)
          .pipe(map((payload) => BidBreakdownActions.bidBreakdownCalculationFailed(payload)));

        // Tear down the hub event listeners as soon as this hub is stopped, instead of relying
        // on the next `signalrConnected` action (via switchMap) to implicitly cancel them.
        return merge(onCompleted$, onFailed$).pipe(
          takeUntil(
            this.actionsHub$.pipe(
              ofType(stopSignalRHub),
              filter((stopAction) => stopAction.hubName === this.bidBreakdownCalculationHub.hubName)
            )
          )
        );
      })
    )
  );

  // Disconnect the hub when:
  // - data lands in a terminal state (initial saga load or post-completion reload covers the completed path)
  // - a SignalR failed event is received directly (no reload is triggered for failures)
  // - the bid breakdowns fail to load (initial saga load or post-completion reload), so the
  //   connection isn't left open indefinitely with no way to recover
  stopHubOnTerminalState$ = createEffect(() =>
    merge(
      this.actions$.pipe(
        ofType(BidBreakdownActions.bidBreakdownsLoaded),
        filter(
          ({ calculationStatus }) =>
            calculationStatus === 'NotFound' ||
            calculationStatus === 'CompletedCalculation' ||
            calculationStatus === 'FailedCalculation'
        )
      ),
      this.actions$.pipe(ofType(BidBreakdownActions.bidBreakdownCalculationFailed)),
      this.actions$.pipe(ofType(BidBreakdownActions.bidBreakdownsLoadError))
    ).pipe(map(() => BidBreakdownActions.stopBidBreakdownCalculationHub()))
  );

  stopBidBreakdownCalculationHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BidBreakdownActions.stopBidBreakdownCalculationHub),
      map(() => {
        const estimateId = this.activeHubEstimateId ?? this.estimatesApi.selectedEstimateId();
        const hub = {
          url: `${this.bidBreakdownCalculationHub.url}?estimateId=${estimateId}`,
          hubName: this.bidBreakdownCalculationHub.hubName,
        };

        this.activeHubEstimateId = null;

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
            BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns, calculationStatus: 'CompletedCalculation' })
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
          this.toastService.error(this.translocoService.translate('bidBreakdownDataAccess.calculationFailed'));
        })
      ),
    { dispatch: false }
  );

  toastOnLoadError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BidBreakdownActions.bidBreakdownsLoadError),
        tap(() => {
          this.toastService.error(this.translocoService.translate('bidBreakdownDataAccess.loadError'));
        })
      ),
    { dispatch: false }
  );
}
