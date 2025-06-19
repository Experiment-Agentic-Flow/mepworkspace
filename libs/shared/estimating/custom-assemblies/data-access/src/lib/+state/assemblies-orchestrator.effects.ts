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
import { ASSEMBLIES_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesService } from '../services/assemblies.service';
import { Assembly } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AssembliesHelper } from './assemblies.helper';
import { Guid } from 'guid-typescript';
import { UpdateAssemblyRequest } from '../models/update-assembly-request';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CreateAssemblyAndItemsRequest } from '../models/create-assembly-and-items-request';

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
export class AssembliesOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private authenticateApi: AuthenticateApi,
    private assembliesFacade: AssembliesFacade,
    private assembliesService: AssembliesService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    @Inject(ASSEMBLIES_SAGA_HUB_HOST_URI_BASE) private assembliesSagaHub
  ) {}

  createAssemblyHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(startUpdateAssembly, startCreateAssembly),
      withLatestFrom(this.authenticateApi.userId$),
      map(([action, userId]) => this.createSignalRHubConfig(userId, action.assemblyRequest.transactionId))
    )
  );

  onHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.assembliesSagaHub.hubName),
      withLatestFrom(this.assembliesFacade.assemblyOrchestrationRequest$),
      map(([_, assemblyRequest]) => {
        if (assemblyRequest.toCreate) {
        } else {
          return orchestrateUpdateAssembly({ assemblyRequest: assemblyRequest });
        }
      })
    )
  );

  orchestrateUpdateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateUpdateAssembly),
      withLatestFrom(this.assembliesFacade.selectedList$, this.assembliesFacade.trackingAssemblyItems$),
      switchMap(([action, selectedList, trackingAssemblyItems]) => {
        let itemRequests = AssembliesHelper.computeItemRequests(
          action.assemblyRequest.assemblyItems,
          trackingAssemblyItems
        );

        const updateAssemblyRequest: UpdateAssemblyRequest = {
          transactionId: action.assemblyRequest.transactionId,
          description: action.assemblyRequest.name,
          listId: selectedList.id,
          assemblyCategory: action.assemblyRequest.assemblyCategory,
          items: itemRequests,
          assemblyId: action.assemblyRequest.assemblyId,
          correlationId: Guid.create().toString(),
          assemblyType: action.assemblyRequest.assemblyType,
        };

        return this.assembliesService.orchestrateUpdateAssembly(updateAssemblyRequest).pipe(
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

  orchestrateCreateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCreateAssembly),
      withLatestFrom(this.assembliesFacade.selectedList$, this.assembliesFacade.trackingAssemblyItems$),
      switchMap(([action, selectedList, trackingAssemblyItems]) => {
        let itemRequests = AssembliesHelper.computeItemRequests(
          action.assemblyRequest.assemblyItems,
          trackingAssemblyItems
        );

        const createAssemblyRequest: CreateAssemblyAndItemsRequest = {
          transactionId: action.assemblyRequest.transactionId,
          description: action.assemblyRequest.name,
          listId: selectedList.id,
          assemblyCategory: action.assemblyRequest.assemblyCategory,
          items: itemRequests,
          assemblyId: action.assemblyRequest.assemblyId,
          correlationId: Guid.create().toString(),
          assemblyType: action.assemblyRequest.assemblyType,
        };

        return this.assembliesService.orchestrateCreateAssembly(createAssemblyRequest).pipe(
          map((_) => {
            return createAssemblyStarted();
          }),
          catchError((error) => {
            return of(
              createAssemblyFailed({ errorMessage: error.message, transactionId: action.assemblyRequest.transactionId })
            );
          })
        );
      })
    )
  );

  listenToAssemblyEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.assembliesSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onUpdateAssemblySuccess$ = hub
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
          }>('UpdateAssemblyAndTakeoffStateSuccess')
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
          url: `${this.assembliesSagaHub.url}?userId=${userId}&transactionId=${action.transactionId}`,
          hubName: this.assembliesSagaHub.hubName,
          automaticReconnect: true,
        };
        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
        ];
      })
    )
  );

  createAssemblySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createAssemblySuccess),
      withLatestFrom(this.authenticateApi.userId$),
      mergeMap(([action, userId]) => {
        const hub = {
          url: `${this.assembliesSagaHub.url}?userId=${userId}&transactionId=${action.transactionId}`,
          hubName: this.assembliesSagaHub.hubName,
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
          url: `${this.assembliesSagaHub.url}?userId=${userId}&transactionId=${action.transactionId}`,
          hubName: this.assembliesSagaHub.hubName,
          automaticReconnect: true,
        };

        return [ngrxSignalr.stopSignalRHub(hub)]; // this dispatches signalrDisconnected
      })
    )
  );

  createAssemblyFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createAssemblyFailed),
      withLatestFrom(this.authenticateApi.userId$),
      mergeMap(([action, userId]) => {
        this.toastService.error(`Failed to update assembly: ${action.errorMessage}`);

        const hub = {
          url: `${this.assembliesSagaHub.url}?userId=${userId}&transactionId=${action.transactionId}`,
          hubName: this.assembliesSagaHub.hubName,
          automaticReconnect: true,
        };

        return [ngrxSignalr.stopSignalRHub(hub)]; // this dispatches signalrDisconnected
      })
    )
  );

  private createSignalRHubConfig(userId: string, transactionId: string): HubAction {
    const hubName = this.assembliesSagaHub.hubName;
    const hubUrl = `${this.assembliesSagaHub.url}?userId=${userId}&transactionId=${transactionId}`;

    let hub = ngrxSignalr.findHub({
      hubName: hubName,
      url: hubUrl,
    });

    if (!hub) {
      return ngrxSignalr.createSignalRHub({
        url: `${this.assembliesSagaHub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: this.assembliesSagaHub.hubName,
        automaticReconnect: true,
      });
    } else {
      return ngrxSignalr.signalrHubUnstarted({
        hubName: hub.hubName,
        url: hub.url,
      });
    }
  }
}
