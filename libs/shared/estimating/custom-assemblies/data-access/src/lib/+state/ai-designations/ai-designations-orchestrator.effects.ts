import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  createSignalRHub,
  findHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { catchError, filter, map, merge, mergeMap, of, switchMap, withLatestFrom } from 'rxjs';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { Guid } from 'guid-typescript';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as AiDesignationsActions from './ai-designations.actions';
import { AiDesignationsFacade } from './ai-designations.facade';
import { AiDesignationsRequest } from '../../models/ai-designations-request';
import { AiDesignationsService } from '../../services/ai-designations.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
};

@Injectable()
export class AiDesignationsOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private authenticateApi: AuthenticateApi,
    private aiDesignationsFacade: AiDesignationsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private aiDesignationsService: AiDesignationsService,
    private estimatesApi: EstimatesApi,
    @Inject(AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE) private aiDesignationsSagaHub
  ) {}

  createAiDesignationsHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiDesignationsActions.startGetAIDesignations),
      withLatestFrom(this.authenticateApi.userId$),
      map(([action, userId]) => this.createSignalRHubConfig(userId, action.aiDesignationsRequest.estimateId))
    )
  );

  onHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.aiDesignationsSagaHub.hubName),
      withLatestFrom(this.aiDesignationsFacade.aiDesignationsOrchestrationRequest$),
      map(([_, aiDesignationsOrchestrationRequest]) => {
        return AiDesignationsActions.orchestrateGetAIDesignations({ aiDesignationsRequest: aiDesignationsOrchestrationRequest });
      })
    )
  );

  orchestrateGetAiDesignations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiDesignationsActions.orchestrateGetAIDesignations),
      switchMap((action) => {
        const aiDesignationsRequest: AiDesignationsRequest = {
          correlationId: Guid.create().toString(),
          snapshotImageUrl: action.aiDesignationsRequest.drawingSnapshotUrl,
          drawingId: action.aiDesignationsRequest.drawingId,
          estimateId: action.aiDesignationsRequest.estimateId,
        };

        return this.aiDesignationsService.orchestrateGetAiDesignations(aiDesignationsRequest).pipe(
          map((_) => {
            return AiDesignationsActions.getAIDesignationsStarted();
          }),
          catchError((error) => {
            return of(
             AiDesignationsActions.getAIDesignationsFailed({ errorMessage: error.message})
            );
          })
        );
      })
    )
  );

 

  listenToAiDesignationsEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.aiDesignationsSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onGetAiDesignationsSuccess$ = hub
          .on<{
            schedules;
          }>('GetAIDesignationsSuccess')
          .pipe(
              map((result) => {
                return AiDesignationsActions.getAIDesignationsSuccess({
                  aiSchedules: result.schedules
              })
          }));
        return merge(
          onGetAiDesignationsSuccess$,
          of(ngrxSignalr.startSignalRHub(hub)) // this dispatches signalrConnected
        );
      })
    )
  );

  getAIDesignationsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiDesignationsActions.getAIDesignationsSuccess),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesApi.selectedEstimateId$),
      mergeMap(([_, userId, estimateId]) => {
        const hub = {
          url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
          hubName: this.aiDesignationsSagaHub.hubName,
          automaticReconnect: true,
        };
        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
        ];
      })
    )
  );

  getAiDesignationsFailes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiDesignationsActions.getAIDesignationsFailed),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesApi.selectedEstimateId$),
      mergeMap(([action, userId, estimateId]) => {
        this.toastService.error(`Failed to update assembly: ${action.errorMessage}`);

        const hub = {
          url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
          hubName: this.aiDesignationsSagaHub.hubName,
          automaticReconnect: true,
        };

        return [ngrxSignalr.stopSignalRHub(hub)]; // this dispatches signalrDisconnected
      })
    )
  );

  private createSignalRHubConfig(userId: string, estimateId: string): HubAction {

    let hub = ngrxSignalr.findHub({
      hubName: this.aiDesignationsSagaHub.hubName,
      url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
    });

    if (!hub){
      return ngrxSignalr.createSignalRHub({
        url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
        hubName: this.aiDesignationsSagaHub.hubName,
        automaticReconnect: true,
      });
    }else{
      return signalrConnected({
        hubName: this.aiDesignationsSagaHub.hubName,
        url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
        connectionId: hub.connectionId,
      });
    }

   
  }
  
}
