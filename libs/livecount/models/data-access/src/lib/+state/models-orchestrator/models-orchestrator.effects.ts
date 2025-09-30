import { Inject, Injectable, signal } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { filter, map } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import {} from '../../api-services/models-orchestrator-api.service';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';
import { of, merge } from 'rxjs';
import { ModelsFacade } from '../models.facade';
import { ModelConversionResponse } from '@hcworkspace/livecount/models/model';

const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  signalrConnected,
  signalrHubUnstarted,
};

@Injectable()
export class ModelsOrchestratorEffects {
  constructor(
    @Inject(MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI) private modelSagaHubURI,
    private actions$: Actions,
    private authenticateApi: AuthenticateApi,
    private actionsHub$: Actions<HubAction>,
    private modelsOrchestratorApi: ModelsOrchestratorApi,
    private modelsFacade: ModelsFacade
  ) {}

  createHubConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsOrchestratorActions.createHubConnection),
      map(() => {
        return this.modelsOrchestratorApi.createHubConnection(this.authenticateApi.userId(), Guid.create().toString());
      })
    )
  );

  onHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.modelSagaHubURI.hubName),
      map(() => {
        return ModelsOrchestratorActions.hubConnectionCreated();
      })
    )
  );

  listenToAddModelEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName == this.modelSagaHubURI.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        // const onModelConversionStart$ = hub.on<{ status: string; progress: string }>('ModelConversionStatus').pipe(
        //   map((message) => {
        //     console.log('Received message for ModelConversionStatus: ', message);
        //     if (message.status === 'Started') {
        //       return ModelsOrchestratorActions.modelConversionStarted({ message });
        //     }
        //   })
        // );
        const onModelConversionSuccess$ = hub
          .on<ModelConversionResponse>('ModelConversionCompleted')
          .pipe(
            map((message) => {
              console.log('ModelConversionCompleted: ', message);
              this.modelsFacade.updateJobModelFileDownloadUrl(message.jobModelId, message.modelFileDownloadUrl);
              return ModelsOrchestratorActions.modelConversionCompleted({ message });
            })
          );
        const onModelConversionFailure$ = hub.on<any>('ModelConversionFailed').pipe(
          map((message) => {
            console.log('ModelConversionFailed: ', message);
            return ModelsOrchestratorActions.modelConversionFailed({ message });
          })
        );
        return merge(
          //onModelConversionStart$,
          onModelConversionSuccess$,
          onModelConversionFailure$,
          of(ngrxSignalr.startSignalRHub(hub))
        ); // this dispatches signalrConnected
      })
    )
  );

  disconnectTakeoffHub$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ModelsOrchestratorActions.disconnectHubConnection),
        map(() => {
          return this.modelsOrchestratorApi.disconnectHub(
            this.authenticateApi.userId(),
            this.modelsOrchestratorApi.transactionIdSignal()
          );
        })
      ),
    { dispatch: false }
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName === this.modelSagaHubURI.hubName),
      map(() => {
        return ModelsOrchestratorActions.hubDisconnected();
      })
    )
  );

  hubError$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrError),
      filter((action) => action.hubName == this.modelSagaHubURI.hubName),
      map((status) => {
        return ModelsOrchestratorActions.hubError({ error: status.error });
      })
    )
  );
}