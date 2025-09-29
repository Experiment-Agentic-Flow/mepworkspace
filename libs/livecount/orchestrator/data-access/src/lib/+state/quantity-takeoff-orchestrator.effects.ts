import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { filter, map } from 'rxjs/operators';
import { Guid } from 'guid-typescript';

@Injectable()
export class QuantityTakeoffOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>
  ) {}

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName === this.takeoffSagaHub.hubName),
      map(() => {
        return TakeoffOrchestratorActions.takeoffOrchestratorDisconnected();
      })
    )
  );

  createHubConnection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DrawingsEvents.drawingsPageInitialized),
        map((action) => {
          this.takeoffOrchestratorApi.createHubConnection(
            action.estimateId,
            this.authenticateApi.userId(),
            Guid.create().toString()
          );
        })
      ),
    { dispatch: false }
  );

  disconnectTakeoffHub$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DrawingsEvents.drawingsPageDestroyed),
        map((action) => {
          this.takeoffOrchestratorApi.disconnectTakeoffHub(
            action.estimateId,
            this.authenticateApi.userId(),
            this.takeoffOrchestratorApi.transactionIdSignal()
          );
        })
      ),
    { dispatch: false }
  );

  hubError$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrError),
      filter((action) => action.hubName == this.hubName()),
      withLatestFrom(this.estimatesFacade.estimateToCreate$),
      map(([status, estimateToCreate]) => {
        return estimateToCreate.withTakeoff
          ? HcuiEstimateActions.copyEstimateWithTakeoffFailure({
              createEstimateInformation: { success: false, errorMessage: status.error },
            })
          : HcuiEstimateActions.createEstimateByOrchestratorFailed({
              createEstimateInformation: { success: false, errorMessage: status.error },
            });
      })
    )
  );

    private createHubConnection(estimateId: string, userId: string, transactionId: string) {
      const hub = {
        url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
        hubName: this.takeoffSagaHub.hubName,
        automaticReconnect: true,
      };
  
      this.transactionIdSignal = signal(transactionId);
  
      this.store.dispatch(createSignalRHub(hub));
    }
  
    private disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string) {
      const hub = {
        url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
        hubName: this.takeoffSagaHub.hubName,
      };
  
      this.transactionIdSignal = signal('');
  
      this.store.dispatch(stopSignalRHub(hub));
    }
}
