import { Inject, Injectable, signal } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import {  } from '../../api-services/models-orchestrator-api.service';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';

@Injectable()
export class ModelsOrchestratorEffects {
  
  constructor(
    @Inject(MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI) private modelSagaHubURI,
    private actions$: Actions,
    private authenticateApi: AuthenticateApi,
    private actionsHub$: Actions<HubAction>,
    private modelsOrchestratorApi: ModelsOrchestratorApi
  ) {}

  createHubConnection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ModelsOrchestratorActions.createHubConnection),
        map((action) => {
          this.modelsOrchestratorApi.createHubConnection(action.estimateId, this.authenticateApi.userId(), Guid.create().toString());
        })
      ),
    { dispatch: false }
  );

  disconnectTakeoffHub$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ModelsOrchestratorActions.disconnectHubConnection),
        map((action) => {
          this.modelsOrchestratorApi.disconnectHub(
            action.estimateId,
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
        return ModelsOrchestratorActions.hubConnectionDisconnected();
      })
    )
  );

  hubError$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrError),
      filter((action) => action.hubName == this.modelSagaHubURI.hubName),
      map(([status]) => {
        return ModelsOrchestratorActions.hubError({ error: status.error });
      })
    )
  );

  
}
