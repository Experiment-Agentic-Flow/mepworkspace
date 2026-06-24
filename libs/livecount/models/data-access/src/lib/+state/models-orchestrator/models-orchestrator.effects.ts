import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  createSignalRHub,
  HubAction,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { filter, ignoreElements, map, tap } from 'rxjs/operators';
import { merge, of } from 'rxjs';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';
import {
  ModelConversionProgress,
  ModelConversionResponse,
  STAGE_PROGRESS_MAP as MODEL_CONVERSION_PROGRESS_MAP,
} from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '../../+state/models.facade';
import { ModelsService } from '../../services/models.service';

const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrError,
};

@Injectable()
export class ModelsOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private modelsService: ModelsService,
    private modelsFacade: ModelsFacade
  ) {}

  private getHub() {
    return this.modelsService.getAddModelsHub();
  }

  createHubConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsOrchestratorActions.createHubConnection),
      map(() =>
        ngrxSignalr.createSignalRHub({
          ...this.getHub(),
          automaticReconnect: true,
          options: {
            timeout: 300000,
          },
        })
      )
    )
  );

  disconnectHubConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsOrchestratorActions.disconnectHubConnection),
      map(() => ngrxSignalr.stopSignalRHub(this.getHub()))
    )
  );

  listenToAddModelEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.getHub().hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onModelConversionSuccess$ = hub.on<ModelConversionResponse>('ModelConversionCompleted').pipe(
          tap((message: ModelConversionResponse) => this.modelsFacade.handleModelConversionSuccess(message.jobModelId)),
          ignoreElements()
        );

        const onModelConversionFailure$ = hub.on<any>('ModelConversionFailed').pipe(
          tap((message: any) => this.modelsFacade.handleModelConversionFailure(message.jobModelId)),
          ignoreElements()
        );

        const modelConversionInProgressStream$ = hub.on<ModelConversionProgress>('ModelConversionProgressUpdated').pipe(
          tap((progress: ModelConversionProgress) => {
            const progressPercentage = MODEL_CONVERSION_PROGRESS_MAP[progress.currentStage] || 0;
            this.modelsFacade.updateModelConversionInProgress(progressPercentage);
          }),
          ignoreElements()
        );

        return merge(
          onModelConversionSuccess$,
          onModelConversionFailure$,
          modelConversionInProgressStream$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  hubError$ = createEffect(
    () =>
      this.actionsHub$.pipe(
        ofType(ngrxSignalr.signalrError),
        filter((action) => action.hubName === this.getHub().hubName),
        tap((status) => {
          console.error('SignalR Hub Error:', status.error);
        })
      ),
    { dispatch: false }
  );
}
