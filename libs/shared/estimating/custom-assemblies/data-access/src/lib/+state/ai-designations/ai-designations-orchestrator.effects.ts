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
import {
  updateAssemblyFailed,
  updateAssemblyStarted,
  updateAssemblySuccess,
  orchestrateUpdateAssembly,
  startUpdateAssembly,
  startCreateAssembly,
  orchestrateCreateAssembly,
  createAssemblyFailed,
  createAssemblyStarted,
  createAssemblySuccess,
} from './assemblies-orchestrator.actions';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesService } from '../services/assemblies.service';
import { Assembly } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AssembliesHelper } from './assemblies.helper';
import { Guid } from 'guid-typescript';
import { UpdateAssemblyRequest } from '../models/update-assembly-request';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CreateAssemblyAndItemsRequest } from '../models/create-assembly-and-items-request';
import { getAIDesignations, orchestrateGetAIDesignations, startGetAIDesignations } from './ai-designations.actions';
import { AiDesignationsFacade } from './ai-designations.facade';
import { AiDesignationsRequest } from '../../models/ai-designations-request';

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
    private assembliesService: AssembliesService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    @Inject(AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE) private aiDesignationsSagaHub
  ) {}

  createAiDesignationsHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(startGetAIDesignations),
      withLatestFrom(this.authenticateApi.userId$),
      map(([action, userId]) => this.createSignalRHubConfig(userId, action.aiDesignationsOrchestrationRequest.transactionId))
    )
  );

  onHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.aiDesignationsSagaHub.hubName),
      withLatestFrom(this.aiDesignationsFacade.aiDesignationsOrchestrationRequest$),
      map(([_, aiDesignationsOrchestrationRequest]) => {
        return orchestrateGetAIDesignations({ aiDesignationsOrchestrationRequest: aiDesignationsOrchestrationRequest });
      })
    )
  );

  orchestrateGetAiDesignations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateGetAIDesignations),
      switchMap((action) => {
        const aiDesignationsRequest: AiDesignationsRequest = {
          transactionId: action.aiDesignationsOrchestrationRequest.transactionId,
          correlationId: Guid.create().toString(),
          snapshotImageUrl: action.aiDesignationsOrchestrationRequest.drawingSnapshotUrl,
          drawingId: action.aiDesignationsOrchestrationRequest.drawingId,
        };

        return this.assembliesService.orchestrateUpdateAssembly(aiDesignationsRequest).pipe(
          map((_) => {
            return updateAssemblyStarted();
          }),
          catchError((error) => {
            return of(
              updateAssemblyFailed({ errorMessage: error.message, transactionId: action.assemblyRequest.transactionId })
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
            correlationId;
            drawingId;
            designations;
          }>('GetAIDesignationsSuccess')
          .pipe(
            map((result) => {
              result.assemblyCategory === 'Designation'
                ? this.toastService.success(
                    this.translocoService.translate('assemblies.assembliesGrid.successSaveDesignation')
                  )
                : this.toastService.success(
                    this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                  );
              const assembly: Assembly = {
                id: result.assemblyId,
                description: result.description,
                assemblyType: result.assemblyType,
                category: result.assemblyCategory,
                created: result.createdDate,
                modified: result.modifiedDate,
              };

              return updateAssemblySuccess({
                assembly,
                itemsResponse: result.itemsResponse,
                transactionId: result.transactionId,
              });
            })
          );

        const onCreateAssemblySuccess$ = hub
          .on<{
            correlationId;
            assemblyId;
            description;
            assemblyCategory;
            assemblyType;
            createdDate;
            modifiedDate;
            itemsResponse;
            transactionId;
          }>('CreateAssemblyAndItemsStateSuccess')
          .pipe(
            map((result) => {
              result.assemblyCategory === 'Designation'
                ? this.toastService.success(
                    this.translocoService.translate('assemblies.assembliesGrid.successSaveDesignation')
                  )
                : this.toastService.success(
                    this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                  );
              const assembly: Assembly = {
                id: result.assemblyId,
                description: result.description,
                assemblyType: result.assemblyType,
                category: result.assemblyCategory,
                created: result.createdDate,
                modified: result.modifiedDate,
              };

              return createAssemblySuccess({
                assembly,
                itemsResponse: result.itemsResponse,
                transactionId: result.transactionId,
              });
            })
          );
        const onUpdateAssemblyError$ = hub
          .on<{ assembly?: Assembly; errorMessage?: string; transactionId: string }>('UpdateAssemblyAndTakeoffError')
          .pipe(
            map((result) => {
              return updateAssemblyFailed({ errorMessage: result.errorMessage, transactionId: result.transactionId });
            })
          );

        const onCreateAssemblyError$ = hub
          .on<{ assembly?: Assembly; errorMessage?: string; transactionId: string }>('CreateAssemblyAndItemsError')
          .pipe(
            map((result) => {
              return createAssemblyFailed({ errorMessage: result.errorMessage, transactionId: result.transactionId });
            })
          );

        return merge(
          onUpdateAssemblySuccess$,
          onUpdateAssemblyError$,
          onCreateAssemblySuccess$,
          onCreateAssemblyError$,
          of(ngrxSignalr.startSignalRHub(hub)) // this dispatches signalrConnected
        );
      })
    )
  );

  updateAssemblySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateAssemblySuccess),
      withLatestFrom(this.authenticateApi.userId$),
      mergeMap(([action, userId]) => {
        const hub = {
          url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&transactionId=${action.transactionId}`,
          hubName: this.aiDesignationsSagaHub.hubName,
          automaticReconnect: true,
        };
        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
        ];
      })
    )
  );

  

  updateAssemblyFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateAssemblyFailed),
      withLatestFrom(this.authenticateApi.userId$),
      mergeMap(([action, userId]) => {
        this.toastService.error(`Failed to update assembly: ${action.errorMessage}`);

        const hub = {
          url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&transactionId=${action.transactionId}`,
          hubName: this.aiDesignationsSagaHub.hubName,
          automaticReconnect: true,
        };

        return [ngrxSignalr.stopSignalRHub(hub)]; // this dispatches signalrDisconnected
      })
    )
  );

  private createSignalRHubConfig(userId: string, transactionId: string): HubAction {
    return ngrxSignalr.createSignalRHub({
      url: `${this.aiDesignationsSagaHub.url}?userId=${userId}&transactionId=${transactionId}`,
      hubName: this.aiDesignationsSagaHub.hubName,
      automaticReconnect: true,
    });
  }
  
}
